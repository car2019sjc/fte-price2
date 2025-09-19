// MSP-FTE Professional Application Main Component

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Toaster } from '@/components/ui/toaster';
import { useToast } from '../hooks/use-toast';
import { 
  AppState, 
  ModalState, 
  Empresa, 
  Perfil, 
  PlanilhaInterna, 
  VariaveisGlobais,
  CustoCalculado 
} from '../types';
import { 
  getInitialState, 
  saveToStorage,
  resetToInitialState 
} from '../data/initialData';
import { calcularCustoPerfil } from '../utils/calculations';
import { Navigation, TabType } from './Navigation';
import { PlanilhasTab } from './PlanilhasTab';
import { PerfisTab } from './PerfisTab';
import { VariaveisTab } from './VariaveisTab';
import { ResumoTab } from './ResumoTab';
import { ConsolidadoTab } from './ConsolidadoTab';
import { PlanilhaModal } from './PlanilhaModal';
import { EncargosModal } from './EncargosModal';

export const MSPApp: React.FC = () => {
  const { toast } = useToast();
  
  // Estado principal da aplicação
  const [appState, setAppState] = useState<AppState>(getInitialState());
  const [activeTab, setActiveTab] = useState<TabType>('planilhas');
  
  // Estado dos modais
  const [modals, setModals] = useState<ModalState>({
    planilha: { aberto: false },
    encargos: { aberto: false },
    tributos: { aberto: false },
    insumos: { aberto: false },
    perfil: { aberto: false, modo: 'criar' },
    consolidado: { aberto: false },
    gerencial: { aberto: false }
  });

  // Empresa atual
  const empresaAtual = appState.empresas.find(e => e.id === appState.empresaAtualId);

  console.log(`🔄 MSP-FTE App: Estado carregado - ${empresaAtual?.nome || 'NENHUMA'} com ${empresaAtual?.perfis?.length || 0} perfis`);
  
  // Log de debug para empresa atual não encontrada
  if (!empresaAtual && appState.empresaAtualId) {
    console.log(`❌ Empresa atual não encontrada: ${appState.empresaAtualId}`);
  }

  // Normalização: se empresaAtualId inválido (ex.: artefato '::create') ou empresa removida, selecionar a primeira disponível
  useEffect(() => {
    const idValido = appState.empresas.some(e => e.id === appState.empresaAtualId);
    const ehCodigoAcao = appState.empresaAtualId?.startsWith('::');
    
    // Se não há empresas, resetar para estado inicial
    if (appState.empresas.length === 0) {
      console.log('🔄 MSP-FTE App: Nenhuma empresa encontrada, resetando para estado inicial...');
      const estadoInicial = getInitialState();
      setAppState(estadoInicial);
      // Salvar imediatamente para evitar loop
      saveToStorage(estadoInicial);
      return;
    }
    
    // Se empresaAtualId não é válido (empresa foi removida) ou é código de ação
    if (!idValido || ehCodigoAcao) {
      console.log(`🔄 MSP-FTE App: Empresa atual inválida (${appState.empresaAtualId}), selecionando primeira disponível...`);
      setAppState(prev => ({
        ...prev,
        empresaAtualId: appState.empresas[0].id,
        versaoCalculos: prev.versaoCalculos + 1
      }));
    }
  }, [appState.empresaAtualId, appState.empresas]);

  // Verificação adicional: se empresaAtual ainda é null após normalização, forçar reset
  useEffect(() => {
    if (!empresaAtual && appState.empresas.length > 0) {
      console.log('🔄 MSP-FTE App: Empresa atual ainda não encontrada após normalização, forçando reset...');
      setAppState(prev => ({
        ...prev,
        empresaAtualId: appState.empresas[0].id,
        versaoCalculos: prev.versaoCalculos + 1
      }));
    }
  }, [empresaAtual, appState.empresas]);

  // Normalização: garantir INSS = 0% por padrão quando indefinido
  useEffect(() => {
    setAppState(prev => {
      const inssAtual = prev.variaveisGlobais?.tributos?.inss;
      if (inssAtual === undefined || inssAtual === null) {
        return {
          ...prev,
          variaveisGlobais: {
            ...prev.variaveisGlobais,
            tributos: {
              ...(prev.variaveisGlobais.tributos || {} as any),
              inss: 0
            }
          }
        };
      }
      return prev;
    });
  }, []);

  // Recalcular custos quando necessário - OTIMIZADO PARA TEMPO REAL
  const custosCalculados = useMemo(() => {
    if (!empresaAtual) return {};
    
    console.log(`🚀 MSP-FTE: Iniciando cálculos em tempo real (versão ${appState.versaoCalculos})`);
    const tempoInicio = performance.now();
    
    const custos: Record<string, CustoCalculado> = {};
    let perfisCalculados = 0;
    
    empresaAtual.perfis.forEach(perfil => {
      if (perfil.ativo) {
        try {
          custos[perfil.id] = calcularCustoPerfil(
            perfil,
            empresaAtual.planilhasInternas,
            appState.variaveisGlobais
          );
          perfisCalculados++;
        } catch (error) {
          console.error(`❌ Erro ao calcular perfil ${perfil.perfil}:`, error);
        }
      }
    });
    
    const tempoFinal = performance.now();
    console.log(`✅ Cálculos concluídos: ${perfisCalculados} perfis em ${(tempoFinal - tempoInicio).toFixed(2)}ms`);
    
    return custos;
  }, [empresaAtual, appState.variaveisGlobais, appState.versaoCalculos]);

  // Removido o write-back de custos para evitar sobrescrita do estado em ações rápidas

  // Persistir no localStorage quando o estado muda
  useEffect(() => {
    saveToStorage(appState);
  }, [appState]);

  // === HANDLERS DE PLANILHAS ===
  const handleSalvarPlanilha = useCallback((key: string, planilhaAtualizada: PlanilhaInterna) => {
    if (!empresaAtual) return;

    console.log(`💾 MSP-FTE App: Salvando planilha ${key} - Recálculo automático ativado`);
    
    // Verificar se a localização padrão foi alterada
    const planilhaAnterior = empresaAtual.planilhasInternas[key];
    const localizacaoAnterior = planilhaAnterior?.localidadePadrao || '';
    const localizacaoNova = planilhaAtualizada.localidadePadrao || '';
    const localizacaoAlterada = localizacaoAnterior !== localizacaoNova && localizacaoNova !== '';
    
    
    setAppState(prev => ({
      ...prev,
      empresas: prev.empresas.map(empresa => 
        empresa.id === prev.empresaAtualId ? {
          ...empresa,
          planilhasInternas: {
            ...empresa.planilhasInternas,
            [key]: {
              ...planilhaAtualizada,
              ultimaAtualizacao: new Date().toISOString()
            }
          },
          // Atualizar localização dos perfis se a localização padrão foi alterada
          perfis: localizacaoAlterada && planilhaAtualizada.localidadePadrao ? 
            empresa.perfis.map(perfil => 
              perfil.planilhaInterna === key ? 
                { ...perfil, localidade: planilhaAtualizada.localidadePadrao! } : 
                perfil
            ) : 
            empresa.perfis
        } : empresa
      ),
      versaoCalculos: prev.versaoCalculos + 1
    }));

    // Contar perfis afetados
    const perfisAfetados = empresaAtual.perfis.filter(p => p.planilhaInterna === key);
    
    const mensagem = localizacaoAlterada ? 
      `${planilhaAtualizada.nome} salva. ${perfisAfetados.length} perfis recalculados e localização atualizada automaticamente.` :
      `${planilhaAtualizada.nome} salva. ${perfisAfetados.length} perfis recalculados automaticamente.`;
    
    toast({
      title: "✅ Planilha atualizada com sucesso",
      description: mensagem,
    });
  }, [empresaAtual, toast]);

  // === FUNÇÃO DE RECÁLCULO FORÇADO ===
  const handleForcarRecalculo = useCallback(() => {
    console.log('🔄 MSP-FTE App: Forçando recálculo de todos os dados...');
    
    setAppState(prev => {
      const novoEstado = {
        ...prev,
        versaoCalculos: prev.versaoCalculos + 1
      };

      // Salvar no storage para garantir persistência
      saveToStorage(novoEstado);
      
      return novoEstado;
    });

    toast({
      title: "🔄 Recálculo executado",
      description: "Todos os cálculos foram atualizados com sucesso!",
    });
  }, [toast]);

  // === FUNÇÃO DE RESET PARA DADOS INICIAIS ===
  const handleResetarDados = useCallback(() => {
    const confirmar = window.confirm(
      '⚠️ ATENÇÃO: Esta ação irá resetar TODOS os dados para o estado inicial.\n\n' +
      'Você perderá:\n' +
      '• Todas as empresas criadas\n' +
      '• Todas as planilhas personalizadas\n' +
      '• Todos os perfis configurados\n' +
      '• Todas as configurações\n\n' +
      'Deseja continuar?'
    );
    
    if (!confirmar) return;

    console.log('🔄 MSP-FTE App: Resetando para dados iniciais...');
    
    const estadoInicial = getInitialState();
    setAppState(estadoInicial);
    saveToStorage(estadoInicial);

    toast({
      title: "🔄 Dados resetados",
      description: "Sistema restaurado para o estado inicial com dados de demonstração.",
    });
  }, [toast]);

  const handleEditarPlanilha = useCallback((key: string, planilha: PlanilhaInterna) => {
    console.log(`🔧 MSP-FTE App: Abrindo modal para planilha ${key}`);
    setModals(prev => ({
      ...prev,
      planilha: {
        aberto: true,
        planilhaKey: key,
        planilha: { ...planilha }
      }
    }));
  }, []);

  const handleExcluirPlanilha = useCallback((planilhaKey: string) => {
    if (!empresaAtual) return;
    const confirmar = window.confirm('Excluir esta planilha e os perfis vinculados? Esta ação não pode ser desfeita.');
    if (!confirmar) return;

    setAppState(prev => ({
      ...prev,
      empresas: prev.empresas.map(empresa => 
        empresa.id === prev.empresaAtualId ? {
          ...empresa,
          planilhasInternas: Object.fromEntries(
            Object.entries(empresa.planilhasInternas).filter(([k]) => k !== planilhaKey)
          ),
          perfis: empresa.perfis.filter(p => p.planilhaInterna !== planilhaKey)
        } : empresa
      ),
      versaoCalculos: prev.versaoCalculos + 1
    }));

    toast({
      title: 'Planilha excluída',
      description: 'Planilha e perfis vinculados foram removidos.'
    });
  }, [empresaAtual, toast]);

  const handleAlternarPerfisDaPlanilha = useCallback((planilhaKey: string, ativo: boolean) => {
    if (!empresaAtual) return;
    setAppState(prev => ({
      ...prev,
      empresas: prev.empresas.map(empresa => 
        empresa.id === prev.empresaAtualId ? {
          ...empresa,
          perfis: empresa.perfis.map(p => p.planilhaInterna === planilhaKey ? { ...p, ativo } : p)
        } : empresa
      ),
      versaoCalculos: prev.versaoCalculos + 1
    }));
  }, [empresaAtual]);

  const handleNovaPlanilha = useCallback(() => {
    console.log(`➕ MSP-FTE App: Criando nova planilha`);
    const novaPlanilha: PlanilhaInterna = {
      nome: 'Nova Planilha',
      titulo: '',
      salarioBase: 0,
      ultimaAtualizacao: new Date().toISOString()
    };
    
    const novaKey = `planilha-${Date.now()}`;
    
    setModals(prev => ({
      ...prev,
      planilha: {
        aberto: true,
        planilhaKey: novaKey,
        planilha: novaPlanilha
      }
    }));
  }, []);

  const handleClonarPlanilha = useCallback((origKey: string) => {
    if (!empresaAtual) return;
    const original = empresaAtual.planilhasInternas[origKey];
    if (!original) return;
    const novaKey = `${origKey}-copia-${Date.now()}`;
    const clone: PlanilhaInterna = {
      ...original,
      nome: `Cópia de ${original.nome}`,
      ultimaAtualizacao: new Date().toISOString()
    };

    setAppState(prev => ({
      ...prev,
      empresas: prev.empresas.map(empresa => 
        empresa.id === prev.empresaAtualId ? {
          ...empresa,
          planilhasInternas: {
            ...empresa.planilhasInternas,
            [novaKey]: clone
          }
        } : empresa
      ),
      versaoCalculos: prev.versaoCalculos + 1
    }));

    setActiveTab('planilhas');

    toast({
      title: 'Planilha clonada',
      description: `Criada "${clone.nome}" a partir de "${original.nome}".`
    });
  }, [empresaAtual, toast]);

  const handleCriarPerfilParaPlanilha = useCallback((planilhaKey: string) => {
    if (!empresaAtual) return;
    const plan = empresaAtual.planilhasInternas[planilhaKey];
    if (!plan) return;
    const novoPerfil: Perfil = {
      id: `perfil-${Date.now()}`,
      localidade: plan.localidadePadrao || 'São Paulo - SP',
      perfil: plan.nome,
      planilhaInterna: planilhaKey,
      ftes: 1.0,
      ativo: true
    };

    setAppState(prev => ({
      ...prev,
      empresas: prev.empresas.map(empresa => 
        empresa.id === prev.empresaAtualId ? {
          ...empresa,
          perfis: [...empresa.perfis, novoPerfil]
        } : empresa
      ),
      versaoCalculos: prev.versaoCalculos + 1
    }));

    toast({
      title: 'Perfil criado e ativado',
      description: `Perfil "${novoPerfil.perfil}" vinculado à planilha e ativo com 1,0 FTE.`
    });
  }, [empresaAtual, toast]);

  // === HANDLERS DE ENCARGOS ===
  const handleAbrirEncargos = useCallback((planilhaKey: string) => {
    console.log(`💼 MSP-FTE App: Abrindo modal de encargos para planilha ${planilhaKey}`);
    setModals(prev => ({
      ...prev,
      encargos: {
        aberto: true,
        planilhaKey
      }
    }));
    
    // Forçar atualização do estado para garantir que o modal receba a planilha mais recente
    setAppState(prev => ({
      ...prev,
      versaoCalculos: prev.versaoCalculos + 1
    }));
  }, []);

  // === HANDLERS DE PERFIS ===
  const handleEditarPerfil = (perfil: Perfil) => {
    setModals(prev => ({
      ...prev,
      perfil: {
        aberto: true,
        perfil: { ...perfil },
        modo: 'editar'
      }
    }));
  };

  const handleVerDetalhes = (perfil: Perfil) => {
    setModals(prev => ({
      ...prev,
      perfil: {
        aberto: true,
        perfil: { ...perfil },
        modo: 'detalhes'
      }
    }));
  };

  const handleEditarPlanilhaDoPerfil = (perfil: Perfil) => {
    if (!empresaAtual) return;
    
    const planilha = empresaAtual.planilhasInternas[perfil.planilhaInterna];
    if (planilha) {
      handleEditarPlanilha(perfil.planilhaInterna, planilha);
    }
  };

  const handleNovoPerfil = () => {
    setModals(prev => ({
      ...prev,
      perfil: {
        aberto: true,
        modo: 'criar'
      }
    }));
  };

  const handleAlternarAtivo = useCallback((perfilId: string, ativo: boolean) => {
    if (!empresaAtual) return;
    setAppState(prev => ({
      ...prev,
      empresas: prev.empresas.map(empresa => 
        empresa.id === prev.empresaAtualId ? {
          ...empresa,
          perfis: empresa.perfis.map(p => p.id === perfilId ? { ...p, ativo } : p)
        } : empresa
      ),
      versaoCalculos: prev.versaoCalculos + 1
    }));
  }, [empresaAtual]);

  const handleSalvarPerfil = (perfilAtualizado: Perfil) => {
    if (!empresaAtual) return;

    console.log(`👤 MSP-FTE App: Salvando perfil ${perfilAtualizado.id}`);
    
    setAppState(prev => ({
      ...prev,
      empresas: prev.empresas.map(empresa => 
        empresa.id === prev.empresaAtualId ? {
          ...empresa,
          perfis: empresa.perfis.some(p => p.id === perfilAtualizado.id)
            ? empresa.perfis.map(p => p.id === perfilAtualizado.id ? perfilAtualizado : p)
            : [...empresa.perfis, perfilAtualizado]
        } : empresa
      ),
      versaoCalculos: prev.versaoCalculos + 1
    }));

    toast({
      title: "Perfil salvo com sucesso",
      description: `O perfil "${perfilAtualizado.perfil}" foi atualizado.`,
    });
  };

  const handleAtualizarFTE = useCallback((perfilId: string, novoFTE: number) => {
    if (!empresaAtual) return;

    console.log(`🔢 MSP-FTE App: Atualizando FTE do perfil ${perfilId} para ${novoFTE}`);
    
    setAppState(prev => ({
      ...prev,
      empresas: prev.empresas.map(empresa => 
        empresa.id === prev.empresaAtualId ? {
          ...empresa,
          perfis: empresa.perfis.map(p => 
            p.id === perfilId ? { ...p, ftes: novoFTE } : p
          )
        } : empresa
      ),
      versaoCalculos: prev.versaoCalculos + 1
    }));

    const perfil = empresaAtual.perfis.find(p => p.id === perfilId);
    if (perfil) {
      toast({
        title: "✅ FTE atualizado com sucesso",
        description: `Perfil "${perfil.perfil}" agora tem ${novoFTE} FTE(s). Custo total recalculado automaticamente.`,
      });
    }
  }, [empresaAtual, toast]);

  // === HANDLERS DE VARIÁVEIS GLOBAIS ===
  const handleSalvarVariaveis = (variaveisAtualizadas: VariaveisGlobais) => {
    console.log(`⚙️ MSP-FTE App: Salvando variáveis globais - Recálculo global iniciado`);
    
    setAppState(prev => ({
      ...prev,
      variaveisGlobais: variaveisAtualizadas,
      versaoCalculos: prev.versaoCalculos + 1
    }));

    toast({
      title: "✅ Variáveis globais atualizadas",
      description: "Todos os cálculos foram atualizados automaticamente em tempo real.",
    });
  };

  // === FECHAR MODAIS ===
  const handleFecharModal = (tipo: keyof ModalState) => {
    setModals(prev => ({
      ...prev,
      [tipo]: { aberto: false }
    }));
  };

  // === HANDLERS DE EMPRESAS ===
  // Removidos temporariamente - funcionalidade de múltiplas empresas

  // Verificar se empresa existe antes de renderizar
  if (!empresaAtual) {
    console.error('❌ Empresa atual não encontrada:', appState.empresaAtualId);
    
    // Tentar corrigir automaticamente antes de mostrar erro
    const handleAutoFix = () => {
      console.log('🔧 Tentando correção automática...');
      if (appState.empresas.length > 0) {
        setAppState(prev => ({
          ...prev,
          empresaAtualId: appState.empresas[0].id,
          versaoCalculos: prev.versaoCalculos + 1
        }));
      } else {
        // Reset completo para estado inicial
        const estadoInicial = resetToInitialState();
        setAppState(estadoInicial);
      }
    };

    const handleResetData = () => {
      console.log('🔄 Resetando todos os dados...');
      const estadoInicial = resetToInitialState();
      setAppState(estadoInicial);
    };

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-subtle">
        <div className="text-center max-w-md mx-auto p-6">
          <h1 className="text-2xl font-bold text-destructive mb-4">Erro: Empresa não encontrada</h1>
          <p className="text-muted-foreground mb-4">
            ID da empresa: {appState.empresaAtualId}
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            Isso pode acontecer quando os dados locais estão corrompidos ou incompatíveis.
          </p>
          <div className="space-y-3">
            <button 
              onClick={handleAutoFix}
              className="w-full px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
            >
              Tentar Correção Automática
            </button>
            <button 
              onClick={handleResetData}
              className="w-full px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700"
            >
              Resetar Dados (Perderá dados salvos)
            </button>
            <button 
              onClick={() => window.location.reload()} 
              className="w-full px-4 py-2 bg-secondary text-secondary-foreground rounded hover:bg-secondary/90"
            >
              Recarregar Aplicação
            </button>
          </div>
        </div>
      </div>
    );
  }

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'planilhas':
        return (
          <PlanilhasTab
            planilhas={empresaAtual.planilhasInternas}
            variaveisGlobais={appState.variaveisGlobais}
            perfis={empresaAtual.perfis}
            onEditarPlanilha={handleEditarPlanilha}
            onNovaPlanilha={handleNovaPlanilha}
            onAlternarPerfisDaPlanilha={handleAlternarPerfisDaPlanilha}
            onExcluirPlanilha={handleExcluirPlanilha}
            onClonarPlanilha={handleClonarPlanilha}
            onCriarPerfilAtivo={handleCriarPerfilParaPlanilha}
          />
        );
        
      case 'perfis':
        return (
          <PerfisTab
            perfis={empresaAtual.perfis}
            custosCalculados={custosCalculados}
            planilhas={empresaAtual.planilhasInternas}
            onEditarPerfil={handleEditarPerfil}
            onVerDetalhes={handleVerDetalhes}
            onEditarPlanilha={handleEditarPlanilhaDoPerfil}
            onNovoPerfil={handleNovoPerfil}
            onAtualizarFTE={handleAtualizarFTE}
            onAlternarAtivo={handleAlternarAtivo}
          />
        );
        
      case 'variaveis':
        return (
          <VariaveisTab
            variaveisGlobais={appState.variaveisGlobais}
            onSalvarVariaveis={handleSalvarVariaveis}
          />
        );
        
      case 'resumo':
        return (
          <ResumoTab
            perfis={empresaAtual.perfis}
            custosCalculados={custosCalculados}
            planilhas={empresaAtual.planilhasInternas}
            variaveisGlobais={appState.variaveisGlobais}
            onSalvarVariaveis={handleSalvarVariaveis}
          />
        );
        
      case 'consolidado':
        return (
          <ConsolidadoTab
            perfis={empresaAtual.perfis}
            custosCalculados={custosCalculados}
            empresaNome={empresaAtual.nome}
            planilhas={empresaAtual.planilhasInternas}
          />
        );
      case 'global':
        // Consolidado Global: soma todas as empresas
        const todasEmpresas = appState.empresas;
        const totalPorEmpresa = todasEmpresas.map(emp => {
          const custos: number = (emp.perfis || []).reduce((acc, p) => {
            const calc = calcularCustoPerfil(p, emp.planilhasInternas || {}, appState.variaveisGlobais);
            return acc + (calc?.custoTotal || 0);
          }, 0);
          const ftes = (emp.perfis || []).reduce((a, p) => a + (p.ativo ? p.ftes : 0), 0);
          return { id: emp.id, nome: emp.nome, total: custos, ftes };
        });
        return (
          <div className="space-y-6">
            <h2 className="heading-lg">Consolidado Global</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {totalPorEmpresa.map(e => (
                <div key={e.id} className="p-4 rounded border border-border">
                  <div className="font-semibold">{e.nome}</div>
                  <div className="text-sm text-muted-foreground">FTEs: {e.ftes.toFixed(1)}</div>
                  <div className="text-lg font-bold">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(e.total)}</div>
                </div>
              ))}
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Navigation */}
      <Navigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
        empresas={appState.empresas as any}
        empresaAtualId={appState.empresaAtualId}
        onEmpresaChange={(empresaId) => {
          if (empresaId === '::create') {
            const novaEmpresa: Empresa = {
              id: `empresa-${Date.now()}`,
              nome: 'Nova Empresa',
              planilhasInternas: {},
              perfis: []
            } as any;
            setAppState(prev => ({
              ...prev,
              empresas: [...prev.empresas, novaEmpresa],
              empresaAtualId: novaEmpresa.id,
              versaoCalculos: prev.versaoCalculos + 1
            }));
            toast({ title: 'Empresa criada', description: 'Nova empresa adicionada.' });
            return;
          }
          if (empresaId === '::clone') {
            const atual = appState.empresas.find(e => e.id === appState.empresaAtualId);
            if (!atual) return;
            const clone: Empresa = {
              id: `empresa-${Date.now()}`,
              nome: `${atual.nome} (Cópia)`,
              planilhasInternas: JSON.parse(JSON.stringify(atual.planilhasInternas || {})),
              perfis: (atual.perfis || []).map(p => ({ ...p, id: `${p.id}-copia-${Date.now()}` }))
            } as any;
            setAppState(prev => ({
              ...prev,
              empresas: [...prev.empresas, clone],
              empresaAtualId: clone.id,
              versaoCalculos: prev.versaoCalculos + 1
            }));
            toast({ title: 'Empresa clonada', description: `Cópia de "${atual.nome}" criada.` });
            return;
          }
          if (empresaId === '::rename') {
            const atual = appState.empresas.find(e => e.id === appState.empresaAtualId);
            if (!atual) return;
            const novoNome = window.prompt('Novo nome da empresa:', atual.nome) || atual.nome;
            setAppState(prev => ({
              ...prev,
              empresas: prev.empresas.map(e => e.id === prev.empresaAtualId ? { ...e, nome: novoNome } : e),
              versaoCalculos: prev.versaoCalculos + 1
            }));
            toast({ title: 'Empresa atualizada', description: 'Nome alterado com sucesso.' });
            return;
          }
          if (empresaId === '::delete') {
            const confirmar = window.confirm('Excluir empresa atual e todos os dados?');
            if (!confirmar) return;
            setAppState(prev => {
              const restantes = prev.empresas.filter(e => e.id !== prev.empresaAtualId);
              const novaAtual = restantes[0]?.id || prev.empresaAtualId;
              return { ...prev, empresas: restantes, empresaAtualId: novaAtual, versaoCalculos: prev.versaoCalculos + 1 };
            });
            toast({ title: 'Empresa excluída' });
            return;
          }
          // Seleção normal
          setAppState(prev => ({ ...prev, empresaAtualId: empresaId, versaoCalculos: prev.versaoCalculos + 1 }));
        }}
        onBackupEmpresa={() => {
          const emp = appState.empresas.find(e => e.id === appState.empresaAtualId);
          if (!emp) return;
          const payload = {
            schemaVersion: 1,
            empresa: emp,
            variaveisGlobais: appState.variaveisGlobais
          };
          const blob = new Blob([JSON.stringify(payload)], { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `backup-${emp.nome}.json`;
          a.click();
          URL.revokeObjectURL(url);
        }}
        onRestoreEmpresa={() => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = 'application/json';
          input.onchange = async () => {
            const file = input.files?.[0];
            if (!file) return;
            const text = await file.text();
            try {
              const parsed = JSON.parse(text);
              if (!parsed?.empresa) throw new Error('Formato inválido');
              setAppState(prev => ({
                ...prev,
                empresas: prev.empresas.some(e => e.id === parsed.empresa.id)
                  ? prev.empresas.map(e => e.id === parsed.empresa.id ? parsed.empresa : e)
                  : [...prev.empresas, parsed.empresa],
                empresaAtualId: parsed.empresa.id,
                variaveisGlobais: parsed.variaveisGlobais || prev.variaveisGlobais,
                versaoCalculos: prev.versaoCalculos + 1
              }));
              toast({ title: 'Backup restaurado', description: 'Empresa importada com sucesso.' });
            } catch {
              toast({ title: 'Backup inválido', description: 'JSON não reconhecido.', variant: 'destructive' });
            }
          };
          input.click();
        }}
        onBackupGlobal={() => {
          const payload = {
            schemaVersion: 1,
            appState: appState
          };
          const blob = new Blob([JSON.stringify(payload)], { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `backup-global.json`;
          a.click();
          URL.revokeObjectURL(url);
        }}
        onRestoreGlobal={() => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = 'application/json';
          input.onchange = async () => {
            const file = input.files?.[0];
            if (!file) return;
            const text = await file.text();
            try {
              const parsed = JSON.parse(text);
              if (!parsed?.appState) throw new Error('Formato inválido');
              setAppState(parsed.appState as any);
              toast({ title: 'Backup global restaurado', description: 'Todas as empresas foram carregadas.' });
            } catch {
              toast({ title: 'Backup inválido', description: 'JSON não reconhecido.', variant: 'destructive' });
            }
          };
          input.click();
        }}
        onResetarDados={handleResetarDados}
        planilhas={empresaAtual?.planilhasInternas}
        variaveisGlobais={appState.variaveisGlobais}
      />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {renderActiveTab()}
      </main>

      {/* Modals */}
      <PlanilhaModal
        open={modals.planilha.aberto}
        onClose={() => handleFecharModal('planilha')}
        planilha={modals.planilha.planilha}
        planilhaKey={modals.planilha.planilhaKey}
        variaveisGlobais={appState.variaveisGlobais}
        onSalvar={handleSalvarPlanilha}
        onAbrirEncargos={handleAbrirEncargos}
        onForcarRecalculo={handleForcarRecalculo}
      />

      <EncargosModal
        key={`encargos-${modals.encargos.planilhaKey}-${appState.versaoCalculos}`}
        open={modals.encargos.aberto}
        onClose={() => handleFecharModal('encargos')}
        planilha={modals.encargos.planilhaKey ? empresaAtual?.planilhasInternas[modals.encargos.planilhaKey] : undefined}
        planilhaKey={modals.encargos.planilhaKey}
        onSalvar={handleSalvarPlanilha}
      />
      
      <Toaster />
    </div>
  );
};