// Hook para notificações inteligentes - MSP-FTE Professional
// Sistema de alertas e lembretes contextuais

import { useEffect, useCallback, useRef } from 'react';
import { useToast } from './use-toast';
import { AppState, Perfil, PlanilhaInterna } from '../types';

interface NotificationRule {
  id: string;
  condition: (state: AppState) => boolean;
  message: {
    title: string;
    description: string;
    variant?: 'default' | 'destructive' | 'warning';
  };
  frequency: 'once' | 'daily' | 'always';
  priority: number;
}

export function useSmartNotifications(appState: AppState) {
  const { toast } = useToast();
  const notifiedRef = useRef<Set<string>>(new Set());
  const lastCheckRef = useRef<number>(0);

  // Definir regras de notificação
  const rules: NotificationRule[] = [
    // Alertas críticos (prioridade alta)
    {
      id: 'no-active-profiles',
      condition: (state) => {
        const empresa = state.empresas.find(e => e.id === state.empresaAtualId);
        return !empresa?.perfis.some(p => p.ativo);
      },
      message: {
        title: '⚠️ Nenhum perfil ativo',
        description: 'Você não possui perfis ativos. Ative perfis para calcular custos.',
        variant: 'destructive'
      },
      frequency: 'once',
      priority: 100
    },
    {
      id: 'no-planilhas',
      condition: (state) => {
        const empresa = state.empresas.find(e => e.id === state.empresaAtualId);
        return !empresa?.planilhasInternas || Object.keys(empresa.planilhasInternas).length === 0;
      },
      message: {
        title: '📋 Comece criando uma planilha',
        description: 'Crie sua primeira planilha para configurar custos e benefícios.',
        variant: 'default'
      },
      frequency: 'once',
      priority: 95
    },
    
    // Alertas de validação (prioridade média)
    {
      id: 'salario-muito-baixo',
      condition: (state) => {
        const empresa = state.empresas.find(e => e.id === state.empresaAtualId);
        if (!empresa) return false;
        
        return Object.values(empresa.planilhasInternas || {}).some(
          p => p.salarioBase > 0 && p.salarioBase < 1000
        );
      },
      message: {
        title: '💰 Salário base muito baixo',
        description: 'Algumas planilhas possuem salário base inferior a R$ 1.000,00. Verifique os valores.',
        variant: 'default'
      },
      frequency: 'daily',
      priority: 60
    },
    {
      id: 'comissoes-altas',
      condition: (state) => {
        const empresa = state.empresas.find(e => e.id === state.empresaAtualId);
        if (!empresa) return false;
        
        return Object.values(empresa.planilhasInternas || {}).some(
          p => ((p.gerentePercentual || 0) + (p.accountPercentual || 0)) > 50
        );
      },
      message: {
        title: '📊 Comissões elevadas detectadas',
        description: 'Algumas planilhas possuem comissões acima de 50%. Revise os percentuais.',
        variant: 'default'
      },
      frequency: 'daily',
      priority: 50
    },
    {
      id: 'lucro-zero',
      condition: (state) => {
        const empresa = state.empresas.find(e => e.id === state.empresaAtualId);
        if (!empresa) return false;
        
        return Object.values(empresa.planilhasInternas || {}).some(
          p => p.salarioBase > 0 && (!p.lucroPercentual && !p.lucroValor)
        );
      },
      message: {
        title: '💡 Margem de lucro não definida',
        description: 'Algumas planilhas não possuem lucro configurado. Considere adicionar uma margem.',
        variant: 'default'
      },
      frequency: 'daily',
      priority: 40
    },
    
    // Alertas informativos (prioridade baixa)
    {
      id: 'backup-recomendado',
      condition: (state) => {
        const empresa = state.empresas.find(e => e.id === state.empresaAtualId);
        if (!empresa) return false;
        
        // Recomendar backup se houver mais de 5 planilhas ou 10 perfis
        const temDadosImportantes = 
          Object.keys(empresa.planilhasInternas || {}).length >= 5 ||
          (empresa.perfis || []).length >= 10;
        
        return temDadosImportantes;
      },
      message: {
        title: '💾 Faça backup dos seus dados',
        description: 'Você possui muitos dados cadastrados. Recomendamos fazer um backup (Ctrl+B).',
        variant: 'default'
      },
      frequency: 'daily',
      priority: 20
    },
    {
      id: 'ftes-decimais-imprecisos',
      condition: (state) => {
        const empresa = state.empresas.find(e => e.id === state.empresaAtualId);
        if (!empresa) return false;
        
        return (empresa.perfis || []).some(
          p => p.ftes > 0 && p.ftes % 0.25 !== 0
        );
      },
      message: {
        title: '🔢 FTEs com precisão não padrão',
        description: 'Alguns perfis possuem FTEs que não são múltiplos de 0,25. Considere ajustar para valores padrão.',
        variant: 'default'
      },
      frequency: 'daily',
      priority: 15
    },
    {
      id: 'valor-contrato-nao-informado',
      condition: (state) => {
        return !state.variaveisGlobais.valorContrato || state.variaveisGlobais.valorContrato === 0;
      },
      message: {
        title: '📋 Valor do contrato não informado',
        description: 'Defina o valor do contrato na aba Resumo para análises de margem mais precisas.',
        variant: 'default'
      },
      frequency: 'daily',
      priority: 30
    },
    {
      id: 'periodo-projeto-nao-definido',
      condition: (state) => {
        const empresa = state.empresas.find(e => e.id === state.empresaAtualId);
        if (!empresa) return false;
        
        return Object.values(empresa.planilhasInternas || {}).some(
          p => !p.projetoDuracaoMeses || !p.projetoInicioMes
        );
      },
      message: {
        title: '📅 Período do projeto incompleto',
        description: 'Algumas planilhas não possuem duração ou início definidos. Complete para cálculos corretos.',
        variant: 'default'
      },
      frequency: 'once',
      priority: 70
    }
  ];

  // Verificar e exibir notificações
  const checkNotifications = useCallback(() => {
    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;

    // Evitar verificações muito frequentes (máximo a cada 30 segundos)
    if (now - lastCheckRef.current < 30000) {
      return;
    }

    lastCheckRef.current = now;

    // Ordenar regras por prioridade
    const sortedRules = [...rules].sort((a, b) => b.priority - a.priority);

    // Verificar cada regra
    for (const rule of sortedRules) {
      // Verificar se já foi notificado
      const lastNotification = localStorage.getItem(`notification-${rule.id}`);
      const lastNotificationTime = lastNotification ? parseInt(lastNotification) : 0;

      // Verificar frequência
      if (rule.frequency === 'once' && notifiedRef.current.has(rule.id)) {
        continue;
      }

      if (rule.frequency === 'daily' && (now - lastNotificationTime) < oneDayMs) {
        continue;
      }

      // Verificar condição
      if (rule.condition(appState)) {
        // Exibir notificação
        toast({
          title: rule.message.title,
          description: rule.message.description,
          variant: rule.message.variant || 'default',
          duration: 5000
        });

        // Marcar como notificado
        notifiedRef.current.add(rule.id);
        localStorage.setItem(`notification-${rule.id}`, now.toString());

        // Mostrar apenas uma notificação por verificação
        break;
      }
    }
  }, [appState, toast, rules]);

  // Verificar notificações quando o estado muda
  useEffect(() => {
    // Esperar 2 segundos após montagem/mudança de estado
    const timer = setTimeout(() => {
      checkNotifications();
    }, 2000);

    return () => clearTimeout(timer);
  }, [checkNotifications, appState.versaoCalculos]);

  // Função para limpar histórico de notificações
  const clearNotificationHistory = useCallback(() => {
    notifiedRef.current.clear();
    
    rules.forEach(rule => {
      localStorage.removeItem(`notification-${rule.id}`);
    });

    toast({
      title: '🗑️ Histórico limpo',
      description: 'Todas as notificações serão exibidas novamente quando relevantes.',
      duration: 3000
    });
  }, [rules, toast]);

  // Função para desativar uma notificação específica
  const disableNotification = useCallback((ruleId: string) => {
    localStorage.setItem(`notification-${ruleId}`, (Date.now() + 365 * 24 * 60 * 60 * 1000).toString());
    
    toast({
      title: 'Notificação desativada',
      description: 'Esta notificação não será mais exibida.',
      duration: 3000
    });
  }, [toast]);

  return {
    checkNotifications,
    clearNotificationHistory,
    disableNotification,
    availableRules: rules
  };
}

// Hook para notificações específicas de validação
export function useValidationNotifications(
  errors: string[],
  warnings: string[]
) {
  const { toast } = useToast();
  const lastErrorsRef = useRef<string>('');

  useEffect(() => {
    const currentErrors = JSON.stringify(errors);
    
    // Evitar notificações duplicadas
    if (currentErrors === lastErrorsRef.current) {
      return;
    }

    lastErrorsRef.current = currentErrors;

    // Notificar erros
    if (errors.length > 0) {
      toast({
        title: '❌ Erros de validação',
        description: errors[0] + (errors.length > 1 ? ` (+${errors.length - 1} erros)` : ''),
        variant: 'destructive',
        duration: 5000
      });
    }
    
    // Notificar avisos (apenas se não houver erros)
    else if (warnings.length > 0) {
      toast({
        title: '⚠️ Avisos',
        description: warnings[0] + (warnings.length > 1 ? ` (+${warnings.length - 1} avisos)` : ''),
        variant: 'default',
        duration: 4000
      });
    }
  }, [errors, warnings, toast]);
}

