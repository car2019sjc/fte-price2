// MSP-FTE Professional Application Main Component

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Toaster } from '@/components/ui/toaster';
import { useToast } from '../hooks/use-toast';
// Utilitário para limpar dados residuais (desenvolvimento)
import '../utils/cleanupFaturamento';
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
  resetToInitialState,
  migrateBackupData 
} from '../data/initialData';
import { calcularCustoPerfil } from '../utils/calculations';
import { Navigation, TabType } from './Navigation';
import { PlanilhasTab } from './PlanilhasTab';
import { PerfisTab } from './PerfisTab';
import { VariaveisTab } from './VariaveisTab';
import { ResumoTab } from './ResumoTab';
// import { ConsolidadoTab } from './ConsolidadoTab';
import { GlobalTab } from './GlobalTab';
import FaturamentoModal from './FaturamentoModal';
import { PlanilhaModal } from './PlanilhaModal';
import { EncargosModal } from './EncargosModal';
import { TimelineModal } from './TimelineModal';
import OutrasDespesasModal from './OutrasDespesasModal';
import { BackupModal } from './BackupModal';

// ✨ NOVAS IMPORTAÇÕES - Melhorias v2.2.0
import { HelpModal } from './HelpModal';
import { GlobalSearchModal } from './GlobalSearchModal';
import { AuditTrailModal } from './AuditTrailModal';
import { useGlobalShortcuts } from '../hooks/use-keyboard-shortcuts';
import { useSmartNotifications } from '../hooks/use-smart-notifications';
import { validatePlanilha, validatePerfil, sanitizePlanilha, sanitizePerfil } from '../utils/validations';
import { 
  logPlanilhaCreated, 
  logPlanilhaUpdated, 
  logPlanilhaDeleted,
  logPerfilCreated,
  logPerfilUpdated,
  logPerfilActivated,
  logPerfilDeactivated,
  logCalculationForced,
  detectChanges
} from '../utils/auditTrail';
import { exportToPDF } from '../utils/pdfExport';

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
    gerencial: { aberto: false },
    timeline: { aberto: false },
    faturamento: { aberto: false },
    outrasDespesas: { aberto: false }
  });

  // Estado do modal de backup
  const [backupModalOpen, setBackupModalOpen] = useState(false);

  // ✨ NOVOS ESTADOS - Melhorias v2.2.0
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [auditModalOpen, setAuditModalOpen] = useState(false);

  // Função para verificar dados não salvos (memoizada para evitar loops)
  const hasUnsavedData = useMemo(() => {
    const hasTempData = localStorage.getItem('msp_temp_salario_base') !== null;
    const hasPlanilhas = localStorage.getItem('msp_empresas') !== null;
    return hasTempData || hasPlanilhas;
  }, [appState.empresas, appState.versaoCalculos]); // Dependências relevantes


  // ✨ NOVOS HOOKS - Melhorias v2.2.0
  
  // Array de tabs para navegação por atalhos
  const tabs: TabType[] = ['planilhas', 'perfis', 'variaveis', 'resumo', 'global'];
  
  // Atalhos de teclado globais
  useGlobalShortcuts({
    onNewPlanilha: () => {
      if (empresaAtual) handleNovaPlanilha();
    },
    onNewPerfil: () => {
      if (empresaAtual) handleNovoPerfil();
    },
    onSave: () => {
      handleForcarRecalculo();
      logCalculationForced();
    },
    onSearch: () => setSearchModalOpen(true),
    onBackup: () => setBackupModalOpen(true),
    onHelp: () => setHelpModalOpen(true),
    onRefresh: () => {
      handleForcarRecalculo();
      toast({
        title: '🔄 Dados atualizados',
        description: 'Todos os cálculos foram recalculados.',
      });
    },
    onNavigateTab: (index) => {
      if (index >= 0 && index < tabs.length) {
        setActiveTab(tabs[index]);
      }
    }
  });

  // Notificações inteligentes
  useSmartNotifications(appState);

  // Empresa atual
  const empresaAtual = appState.empresas.find(e => e.id === appState.empresaAtualId);
  const mesReferencia = appState.mesReferencia || (new Date().getMonth() + 1);
  const anoReferencia = appState.anoReferencia || appState.variaveisGlobais.anoReferencia || new Date().getFullYear();
  const mesAbsoluto = appState.mesAbsoluto || 1;

  // ✅ Inicializar mesAbsoluto quando empresa muda ou sistema carrega
  useEffect(() => {
    if (!empresaAtual) return;
    
    const planilhasAtivas = Object.values(empresaAtual.planilhasInternas || {}).filter(p => 
      p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
      p.projetoInicioMes && p.projetoInicioMes > 0
    );
    
    if (planilhasAtivas.length === 0) return;
    
    const planilha = planilhasAtivas[0];
    const inicioProjetoMes = planilha.projetoInicioMes!;
    const inicioProjetoAno = planilha.projetoInicioAno || new Date().getFullYear();
    const duracaoProjeto = planilha.projetoDuracaoMeses!;
    
    // Calcular mesAbsoluto correto baseado em mesReferencia e anoReferencia
    let mesAbsolutoCorreto: number | null = null;
    
    for (let i = 0; i < duracaoProjeto; i++) {
      const mesAbs = inicioProjetoMes + i;
      const mes = ((mesAbs - 1) % 12) + 1;
      const ano = inicioProjetoAno + Math.floor((mesAbs - 1) / 12);
      
      if (mes === mesReferencia && ano === anoReferencia) {
        mesAbsolutoCorreto = mesAbs;
        break;
      }
    }
    
    // Se não encontrou, usar a primeira ocorrência do mês
    if (!mesAbsolutoCorreto) {
      for (let i = 0; i < duracaoProjeto; i++) {
        const mesAbs = inicioProjetoMes + i;
        const mes = ((mesAbs - 1) % 12) + 1;
        
        if (mes === mesReferencia) {
          mesAbsolutoCorreto = mesAbs;
          break;
        }
      }
    }
    
    // Atualizar mesAbsoluto se necessário
    if (mesAbsolutoCorreto && mesAbsolutoCorreto !== appState.mesAbsoluto) {
      console.log(`🔄 Inicializando mesAbsoluto: ${mesAbsolutoCorreto} (mes: ${mesReferencia}, ano: ${anoReferencia})`);
      setAppState(prev => ({
        ...prev,
        mesAbsoluto: mesAbsolutoCorreto!
      }));
    }
  }, [empresaAtual?.id, mesReferencia, anoReferencia]);

  // Função para atualizar mês de referência a partir do mesAbsoluto
  const handleMesAbsolutoChange = useCallback((novoMesAbsoluto: number) => {
    if (!empresaAtual) return;
    
    const planilhasAtivas = Object.values(empresaAtual.planilhasInternas || {}).filter(p => 
      p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
      p.projetoInicioMes && p.projetoInicioMes > 0
    );
    
    if (planilhasAtivas.length === 0) {
      // Fallback simples
      setAppState(prev => ({ 
        ...prev, 
        mesReferencia: novoMesAbsoluto,
        mesAbsoluto: novoMesAbsoluto,
        versaoCalculos: prev.versaoCalculos + 1 
      }));
      return;
    }
    
    const planilha = planilhasAtivas[0];
    const inicioProjetoMes = planilha.projetoInicioMes!;
    const inicioProjetoAno = planilha.projetoInicioAno || new Date().getFullYear();
    
    // Calcular mes e ano a partir do mesAbsoluto
    const mes = ((novoMesAbsoluto - 1) % 12) + 1;
    const ano = inicioProjetoAno + Math.floor((novoMesAbsoluto - 1) / 12);
    
    console.log(`📅 Mudando para mesAbsoluto ${novoMesAbsoluto}: ${mes}/${ano}`);
    
    setAppState(prev => ({
      ...prev,
      mesReferencia: mes,
      anoReferencia: ano,
      mesAbsoluto: novoMesAbsoluto,
      versaoCalculos: prev.versaoCalculos + 1
    }));
  }, [empresaAtual]);

  // Retorna as planilhas do mês, caindo para as internas se ainda não houver cópia mensal
  const getPlanilhasDoMes = useCallback((empresaArg: Empresa | undefined, mes: number): Record<string, PlanilhaInterna> => {
    if (!empresaArg) return {};
    const mensais = empresaArg.planilhasMensais?.[mes];
    if (mensais && Object.keys(mensais).length > 0) return mensais;
    return empresaArg.planilhasInternas || {};
  }, []);

  console.log(`🔄 MSP-FTE App: Estado carregado - ${empresaAtual?.nome || 'NENHUMA'} com ${empresaAtual?.perfis?.length || 0} perfis`);
  
  // Debug das variáveis globais
  console.log('🔍 MSPApp: Debug variaveisGlobais:', {
    projetoInicioMes: appState.variaveisGlobais.projetoInicioMes,
    projetoDuracaoMeses: appState.variaveisGlobais.projetoDuracaoMeses,
    valorContrato: appState.variaveisGlobais.valorContrato,
    variaveisGlobaisCompleto: appState.variaveisGlobais
  });
  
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

  // ⚠️ PROTEÇÃO ANTI-LOOP INFINITO: Ref para controlar recálculos
  const ultimoCalculoRef = useRef<string>('');
  
  // Recalcular custos quando necessário - OTIMIZADO PARA TEMPO REAL
  const custosCalculados = useMemo(() => {
    if (!empresaAtual) return {};
    
    // 🔒 PROTEÇÃO: Gerar chave única dos dados de entrada
    const chaveCalculo = `${empresaAtual.id}-${appState.versaoCalculos}-${mesReferencia}-${JSON.stringify(empresaAtual.perfis?.map(p => ({ id: p.id, ativo: p.ativo })))}`;
    
    // 🔒 PROTEÇÃO: Se é a mesma chave da última execução, não recalcular
    if (ultimoCalculoRef.current === chaveCalculo) {
      console.log('🔒 MSP-FTE: Bloqueando recálculo desnecessário (mesma entrada)');
      return {};
    }
    
    ultimoCalculoRef.current = chaveCalculo;
    
    console.log(`🚀 MSP-FTE: Iniciando cálculos em tempo real (versão ${appState.versaoCalculos})`);
    console.log(`🏢 MSP-FTE: Empresa atual: ${empresaAtual.nome} (${empresaAtual.id})`);
    console.log(`👥 MSP-FTE: Perfis da empresa atual:`, empresaAtual.perfis.map(p => ({ id: p.id, perfil: p.perfil, ativo: p.ativo, ftes: p.ftes })));
    
    const tempoInicio = performance.now();
    
    const custos: Record<string, CustoCalculado> = {};
    let perfisCalculados = 0;
    
    const planilhasMes = getPlanilhasDoMes(empresaAtual, mesReferencia);
    empresaAtual.perfis.forEach(perfil => {
      // Ativação mensal: se houver configuração mensal, usa; senão, cai no flag global
      const ativoNoMes = empresaAtual?.perfisAtivosMensais?.[mesReferencia]?.[perfil.id] ?? perfil.ativo;
      if (ativoNoMes) {
        try {
          const custo = calcularCustoPerfil(
            perfil,
            planilhasMes,
            appState.variaveisGlobais
          );
          custos[perfil.id] = custo;
          console.log(`💰 MSP-FTE: Perfil ${perfil.id} (${perfil.perfil}) - Custo: R$ ${custo?.custoTotal?.toFixed(2) || '0.00'}`);
          perfisCalculados++;
        } catch (error) {
          console.error(`❌ Erro ao calcular perfil ${perfil.perfil}:`, error);
        }
      }
    });
    
    const tempoFinal = performance.now();
    console.log(`✅ Cálculos concluídos: ${perfisCalculados} perfis em ${(tempoFinal - tempoInicio).toFixed(2)}ms`);
    
    return custos;
  }, [empresaAtual?.id, appState.versaoCalculos, mesReferencia]);

  // Calcular custos globais para todas as empresas
  const custosGlobais = useMemo(() => {
    console.log(`🌍 MSP-FTE: Calculando custos globais (versão ${appState.versaoCalculos})`);
    console.log(`🔍 MSP-FTE: Total de empresas: ${appState.empresas.length}`);
    
    return appState.empresas.map(emp => {
      console.log(`🏢 MSP-FTE: Processando empresa ${emp.nome} (${emp.id})`);
      console.log(`👥 MSP-FTE: Perfis da empresa ${emp.nome}:`, emp.perfis.map(p => ({ id: p.id, perfil: p.perfil, ativo: p.ativo, ftes: p.ftes })));
      
      // Filtrar apenas perfis ativos da empresa atual
      const perfisAtivos = (emp.perfis || []).filter(p => p.ativo);
      console.log(`✅ MSP-FTE: Perfis ativos da empresa ${emp.nome}: ${perfisAtivos.length}`);
      
      const planilhasMes = (emp.planilhasMensais && emp.planilhasMensais[mesReferencia]) ? emp.planilhasMensais[mesReferencia] : (emp.planilhasInternas || {});
      const custos: number = perfisAtivos.reduce((acc, p) => {
        const ativoNoMes = emp?.perfisAtivosMensais?.[mesReferencia]?.[p.id] ?? p.ativo;
        if (!ativoNoMes) return acc;
        const calc = calcularCustoPerfil(p, planilhasMes || {}, appState.variaveisGlobais);
        console.log(`💰 MSP-FTE: Perfil ${p.id} (${p.perfil}) - Custo: R$ ${calc?.custoTotal?.toFixed(2) || '0.00'}`);
        return acc + (calc?.custoTotal || 0);
      }, 0);
      
      const ftes = perfisAtivos.reduce((a, p) => a + p.ftes, 0);
      
      console.log(`📊 MSP-FTE: Empresa ${emp.nome} - Total: R$ ${custos.toFixed(2)}, FTEs: ${ftes}`);
      
      return { id: emp.id, nome: emp.nome, total: custos, ftes };
    });
  }, [appState.empresas, appState.variaveisGlobais, appState.versaoCalculos]);

  // Removido o write-back de custos para evitar sobrescrita do estado em ações rápidas

  // Persistir no localStorage quando o estado muda
  useEffect(() => {
    saveToStorage(appState);
  }, [appState]);

  // === HANDLERS DE PLANILHAS ===
  const handleSalvarPlanilha = useCallback((key: string, planilhaAtualizada: PlanilhaInterna) => {
    if (!empresaAtual) return;

    console.log(`💾 MSP-FTE App: Salvando planilha ${key} - Recálculo automático ativado`);
    
    // ✨ VALIDAÇÃO - Validar planilha antes de salvar
    const validation = validatePlanilha(planilhaAtualizada);
    
    if (!validation.valid) {
      toast({
        title: '❌ Erros de validação',
        description: validation.errors.join(', '),
        variant: 'destructive',
        duration: 5000
      });
      return;
    }
    
    // Mostrar avisos (não-bloqueante)
    if (validation.warnings.length > 0) {
      toast({
        title: '⚠️ Avisos',
        description: validation.warnings[0] + (validation.warnings.length > 1 ? ` (+${validation.warnings.length - 1} avisos)` : ''),
        variant: 'default',
        duration: 4000
      });
    }
    
    // ✨ SANITIZAÇÃO - Limpar e normalizar dados
    const planilhaSanitizada = sanitizePlanilha(planilhaAtualizada);
    
    // Verificar se a localização padrão foi alterada
    const planilhaAnterior = empresaAtual.planilhasInternas[key];
    const localizacaoAnterior = planilhaAnterior?.localidadePadrao || '';
    const localizacaoNova = planilhaSanitizada.localidadePadrao || '';
    const localizacaoAlterada = localizacaoAnterior !== localizacaoNova && localizacaoNova !== '';
    
    // Verificar se é uma nova planilha (não existe anteriormente)
    const ehNovaPlanilha = !planilhaAnterior;
    
    // ✨ AUDIT TRAIL - Registrar alterações
    if (ehNovaPlanilha) {
      logPlanilhaCreated(key, planilhaSanitizada.nome);
    } else {
      const changes = detectChanges(planilhaAnterior, planilhaSanitizada, [
        'nome', 'salarioBase', 'remuneracaoEstrategica', 'localidadePadrao',
        'lucroPercentual', 'lucroValor', 'gerentePercentual', 'accountPercentual',
        'projetoDuracaoMeses', 'projetoInicioMes'
      ]);
      if (changes.length > 0) {
        logPlanilhaUpdated(key, planilhaSanitizada.nome, changes);
      }
    }
    
    setAppState(prev => ({
      ...prev,
      empresas: prev.empresas.map(empresa => {
        if (empresa.id !== prev.empresaAtualId) return empresa;
        
        // Atualizar planilhas internas
        const planilhasInternasAtualizadas = {
          ...empresa.planilhasInternas,
          [key]: {
            ...planilhaSanitizada,
            ultimaAtualizacao: new Date().toISOString()
          }
        };
        
        // Se é uma nova planilha, aplicar lógica de ativação baseada no mês de criação
        let perfisAtivosMensaisAtualizados = { ...empresa.perfisAtivosMensais };
        if (ehNovaPlanilha) {
          console.log(`🆕 MSP-FTE App: Nova planilha criada no mês ${mesReferencia} - aplicando regra de ativação`);
          
          // Buscar perfis que usam esta planilha
          const perfisDaPlanilha = empresa.perfis.filter(p => p.planilhaInterna === key);
          
          perfisDaPlanilha.forEach(perfil => {
            // Para cada perfil da nova planilha, definir ativação mensal:
            // - Desativado para meses anteriores ao mês de criação
            // - Ativado para mês de criação e meses subsequentes
            for (let mes = 1; mes <= 12; mes++) {
              const mapaMes = { ...(perfisAtivosMensaisAtualizados[mes] || {}) };
              
              if (mes < mesReferencia) {
                // Meses anteriores: desativado
                mapaMes[perfil.id] = false;
              } else {
                // Mês de criação e subsequentes: ativado
                mapaMes[perfil.id] = true;
              }
              
              perfisAtivosMensaisAtualizados[mes] = mapaMes;
            }
          });
          
          console.log(`📅 MSP-FTE App: Ativação definida para ${perfisDaPlanilha.length} perfis da nova planilha`);
        }
        
        return {
          ...empresa,
          planilhasInternas: planilhasInternasAtualizadas,
          perfisAtivosMensais: perfisAtivosMensaisAtualizados,
          // Atualizar localização dos perfis se a localização padrão foi alterada
          perfis: localizacaoAlterada && planilhaSanitizada.localidadePadrao ? 
            empresa.perfis.map(perfil => 
              perfil.planilhaInterna === key ? 
                { ...perfil, localidade: planilhaSanitizada.localidadePadrao! } : 
                perfil
            ) : 
            empresa.perfis
        };
      }),
      versaoCalculos: prev.versaoCalculos + 1
    }));

    // Contar perfis afetados
    const perfisAfetados = empresaAtual.perfis.filter(p => p.planilhaInterna === key);
    
    let mensagem = '';
    if (ehNovaPlanilha) {
      mensagem = `${planilhaSanitizada.nome} criada. ${perfisAfetados.length} perfis configurados automaticamente: inativos até ${mesReferencia - 1}, ativos a partir de ${mesReferencia}.`;
    } else {
      mensagem = localizacaoAlterada ? 
        `${planilhaSanitizada.nome} salva. ${perfisAfetados.length} perfis recalculados e localização atualizada automaticamente.` :
        `${planilhaSanitizada.nome} salva. ${perfisAfetados.length} perfis recalculados automaticamente.`;
    }
    
    toast({
      title: ehNovaPlanilha ? "✅ Nova planilha criada" : "✅ Planilha atualizada com sucesso",
      description: mensagem,
    });
  }, [empresaAtual, mesReferencia, toast]);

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
    
    const planilha = empresaAtual.planilhasInternas[planilhaKey];
    if (!planilha) return;
    
    const confirmar = window.confirm('Excluir esta planilha e os perfis vinculados? Esta ação não pode ser desfeita.');
    if (!confirmar) return;

    // ✨ AUDIT TRAIL - Registrar exclusão
    logPlanilhaDeleted(planilhaKey, planilha.nome);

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
    
    const planilha = empresaAtual.planilhasInternas[planilhaKey];
    console.log(`🔄 MSP-FTE App: handleAlternarPerfisDaPlanilha chamado - planilhaKey: ${planilhaKey}, ativo: ${ativo}, mesReferencia: ${mesReferencia}`);
    
    // Verificar se está dentro do período do projeto (tanto para ativar quanto desativar)
    if (planilha) {
      // Primeiro tentar usar o período da planilha, depois as variáveis globais
      let duracaoProjeto = planilha.projetoDuracaoMeses ?? 0;
      let inicioProjeto = planilha.projetoInicioMes ?? 0;
      
      // Se a planilha não tem período definido, usar as variáveis globais
      if (duracaoProjeto === 0 || inicioProjeto === 0) {
        duracaoProjeto = appState.variaveisGlobais.projetoDuracaoMeses ?? 0;
        inicioProjeto = appState.variaveisGlobais.projetoInicioMes ?? 0;
        console.log(`🔄 MSP-FTE App: Usando período das variáveis globais - duracaoProjeto: ${duracaoProjeto}, inicioProjeto: ${inicioProjeto}`);
      } else {
        console.log(`🔄 MSP-FTE App: Usando período da planilha - duracaoProjeto: ${duracaoProjeto}, inicioProjeto: ${inicioProjeto}`);
      }
      
      if (duracaoProjeto > 0 && inicioProjeto > 0) {
        // Calcular se o mês está dentro do período do projeto (considerando anos múltiplos)
        const inicioProjetoAno = planilha.projetoInicioAno || appState.variaveisGlobais.anoReferencia || new Date().getFullYear();
        
        // Verificar se o mês atual está dentro do cronograma do projeto
        let mesDentroDoPeriodo = false;
        for (let i = 0; i < duracaoProjeto; i++) {
          const mesAbsoluto = inicioProjeto + i;
          const mesCalculado = ((mesAbsoluto - 1) % 12) + 1;
          if (mesCalculado === mesReferencia) {
            mesDentroDoPeriodo = true;
            break;
          }
        }
        
        console.log(`🔄 MSP-FTE App: Período calculado - mesDentroDoPeriodo: ${mesDentroDoPeriodo}`);
        
        if (!mesDentroDoPeriodo) {
          if (ativo) {
            // ✅ NOVA VALIDAÇÃO: Verificar se está tentando ativar ANTES da data de início
            const hoje = new Date();
            const mesAtualSistema = hoje.getMonth() + 1;
            const anoAtualSistema = hoje.getFullYear();
            
            // Calcular se o projeto já começou
            const projetoJaComecou = (anoAtualSistema > inicioProjetoAno) || 
              (anoAtualSistema === inicioProjetoAno && mesAtualSistema >= inicioProjeto);
            
            if (!projetoJaComecou) {
              // Projeto ainda não começou - impedir ativação
              console.log(`🚫 MSP-FTE App: Ativação bloqueada - projeto ainda não começou (início: ${inicioProjeto}/${inicioProjetoAno}, atual: ${mesAtualSistema}/${anoAtualSistema})`);
              toast({
                title: 'Ativação bloqueada',
                description: `Não é possível ativar FTE antes da data de início do projeto (${inicioProjeto}/${inicioProjetoAno}).`,
                variant: 'destructive'
              });
              return; // Impede a execução da ativação
            }
            
            // Se estiver ativando e fora do período, mas projeto já começou, mudar para o mês de início
            console.log(`🔄 MSP-FTE App: Ativando planilha - mês ${mesReferencia} fora do período do projeto, mudando para ${inicioProjeto}`);
            setAppState(prev => ({ ...prev, mesReferencia: inicioProjeto }));
          } else {
            // Se estiver desativando e fora do período, impedir a ação
            console.log(`🔄 MSP-FTE App: Desativação bloqueada - mês ${mesReferencia} fora do período do projeto`);
            toast({
              title: 'Desativação bloqueada',
              description: `Não é possível desativar planilhas fora do período do projeto.`,
              variant: 'destructive'
            });
            return; // Impede a execução da desativação
          }
        } else {
          console.log(`🔄 MSP-FTE App: Mês ${mesReferencia} está dentro do período do projeto`);
        }
      } else {
        console.log(`🔄 MSP-FTE App: Período não definido - duracaoProjeto: ${duracaoProjeto}, inicioProjeto: ${inicioProjeto}`);
      }
    }
    
    console.log(`🔄 MSP-FTE App: Alternando (mensal) perfis da planilha ${planilhaKey} para ${ativo ? 'ativos' : 'inativos'} no mês ${mesReferencia}`);
    const perfisAfetados = empresaAtual.perfis.filter(p => p.planilhaInterna === planilhaKey);
    setAppState(prev => ({
      ...prev,
      empresas: prev.empresas.map(empresa => {
        if (empresa.id !== prev.empresaAtualId) return empresa;
        const mapaMes = { ...(empresa.perfisAtivosMensais || {}) };
        const doMes = { ...(mapaMes[mesReferencia] || {}) };
        perfisAfetados.forEach(p => { doMes[p.id] = ativo; });
        mapaMes[mesReferencia] = doMes;
        return { ...empresa, perfisAtivosMensais: mapaMes };
      }),
      versaoCalculos: prev.versaoCalculos + 1
    }));
  }, [empresaAtual, mesReferencia]);

  const handleNovaPlanilha = useCallback(() => {
    console.log(`➕ MSP-FTE App: Criando nova planilha`);
    
    // Definir o mês de referência para o mês atual
    const mesAtual = new Date().getMonth() + 1;
    setAppState(prev => ({ ...prev, mesReferencia: mesAtual }));
    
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
    
    console.log(`🔄 MSP-FTE App: Alternando (mensal) perfil ${perfilId} para ${ativo ? 'ativo' : 'inativo'} no mês ${mesReferencia}`);
    
    // ✨ AUDIT TRAIL - Registrar ativação/desativação
    const perfil = empresaAtual.perfis.find(p => p.id === perfilId);
    if (perfil) {
      if (ativo) {
        logPerfilActivated(perfilId, perfil.perfil);
      } else {
        logPerfilDeactivated(perfilId, perfil.perfil);
      }
    }
    
    setAppState(prev => ({
      ...prev,
      empresas: prev.empresas.map(empresa => {
        if (empresa.id !== prev.empresaAtualId) return empresa;
        const mapaMes = { ...(empresa.perfisAtivosMensais || {}) };
        const doMes = { ...(mapaMes[mesReferencia] || {}) };
        doMes[perfilId] = ativo;
        mapaMes[mesReferencia] = doMes;
        return { ...empresa, perfisAtivosMensais: mapaMes };
      }),
      versaoCalculos: prev.versaoCalculos + 1
    }));
  }, [empresaAtual, mesReferencia]);

  const handleSalvarPerfil = (perfilAtualizado: Perfil) => {
    if (!empresaAtual) return;

    console.log(`👤 MSP-FTE App: Salvando perfil ${perfilAtualizado.id}`);
    
    // ✨ VALIDAÇÃO - Validar perfil antes de salvar
    const planilhasDisponiveis = Object.keys(empresaAtual.planilhasInternas);
    const validation = validatePerfil(perfilAtualizado, planilhasDisponiveis);
    
    if (!validation.valid) {
      toast({
        title: '❌ Erros de validação',
        description: validation.errors.join(', '),
        variant: 'destructive',
        duration: 5000
      });
      return;
    }
    
    // Mostrar avisos (não-bloqueante)
    if (validation.warnings.length > 0) {
      toast({
        title: '⚠️ Avisos',
        description: validation.warnings[0],
        variant: 'default',
        duration: 4000
      });
    }
    
    // ✨ SANITIZAÇÃO - Limpar e normalizar dados
    const perfilSanitizado = sanitizePerfil(perfilAtualizado);
    
    // ✨ AUDIT TRAIL - Registrar alterações
    const ehNovoPerfil = !empresaAtual.perfis.some(p => p.id === perfilSanitizado.id);
    
    if (ehNovoPerfil) {
      logPerfilCreated(perfilSanitizado.id, perfilSanitizado.perfil);
    } else {
      const perfilAnterior = empresaAtual.perfis.find(p => p.id === perfilSanitizado.id);
      if (perfilAnterior) {
        const changes = detectChanges(perfilAnterior, perfilSanitizado, [
          'perfil', 'localidade', 'planilhaInterna', 'ftes', 'ativo'
        ]);
        if (changes.length > 0) {
          logPerfilUpdated(perfilSanitizado.id, perfilSanitizado.perfil, changes);
        }
      }
    }
    
    setAppState(prev => ({
      ...prev,
      empresas: prev.empresas.map(empresa => 
        empresa.id === prev.empresaAtualId ? {
          ...empresa,
          perfis: empresa.perfis.some(p => p.id === perfilSanitizado.id)
            ? empresa.perfis.map(p => p.id === perfilSanitizado.id ? perfilSanitizado : p)
            : [...empresa.perfis, perfilSanitizado]
        } : empresa
      ),
      versaoCalculos: prev.versaoCalculos + 1
    }));

    toast({
      title: "✅ Perfil salvo com sucesso",
      description: `O perfil "${perfilSanitizado.perfil}" foi ${ehNovoPerfil ? 'criado' : 'atualizado'}.`,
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

  // === HANDLERS DE EMPRESA ===
  const handleSalvarEmpresa = (empresaAtualizada: Empresa) => {
    console.log(`🏢 MSP-FTE App: Salvando empresa ${empresaAtualizada.nome}`);
    
    setAppState(prev => ({
      ...prev,
      empresas: prev.empresas.map(empresa => 
        empresa.id === prev.empresaAtualId ? empresaAtualizada : empresa
      ),
      versaoCalculos: prev.versaoCalculos + 1
    }));

    toast({
      title: "✅ Empresa atualizada",
      description: `Dados da empresa "${empresaAtualizada.nome}" foram salvos com sucesso.`,
    });
  };

  // === FECHAR MODAIS ===
  const handleFecharModal = (tipo: keyof ModalState) => {
    setModals(prev => ({
      ...prev,
      [tipo]: { aberto: false }
    }));
  };

  // === ABRIR TIMELINE ===
  const handleAbrirTimeline = () => {
    setModals(prev => ({
      ...prev,
      timeline: { aberto: true }
    }));
  };

  // === ABRIR FATURAMENTO ===
  const handleAbrirFaturamento = () => {
    setModals(prev => ({
      ...prev,
      faturamento: { aberto: true }
    }));
  };

  // === ABRIR OUTRAS DESPESAS ===
  const handleAbrirOutrasDespesas = () => {
    setModals(prev => ({
      ...prev,
      outrasDespesas: { aberto: true }
    }));
  };

  // === HANDLERS DE EMPRESAS ===
  // Removidos temporariamente - funcionalidade de múltiplas empresas

  // ✨ NOVOS HANDLERS - Melhorias v2.2.0
  
  // Handler para exportação PDF
  const handleExportarPDF = useCallback(() => {
    if (!empresaAtual) return;
    
    exportToPDF({
      empresa: empresaAtual,
      perfis: empresaAtual.perfis,
      planilhas: empresaAtual.planilhasInternas,
      custosCalculados,
      variaveisGlobais: appState.variaveisGlobais,
      mesReferencia
    });
    
    toast({
      title: '📄 PDF gerado',
      description: 'Relatório PDF pronto para impressão.',
    });
  }, [empresaAtual, custosCalculados, appState.variaveisGlobais, mesReferencia, toast]);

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
            planilhas={getPlanilhasDoMes(empresaAtual, mesReferencia)}
            variaveisGlobais={appState.variaveisGlobais}
            perfis={empresaAtual.perfis}
            mesReferencia={mesReferencia}
            anoReferencia={anoReferencia}
            onMesChange={handleMesAbsolutoChange}
            perfisAtivosMensais={empresaAtual.perfisAtivosMensais}
            onSalvarTimelineMes={(mes, total) => {
              if (!empresaAtual) return;
              const atual = empresaAtual.despesasMensais || [];
              const atualizado = (() => {
                const idx = atual.findIndex(d => d.mes === mes);
                if (idx >= 0) {
                  const clone = [...atual];
                  clone[idx] = { ...clone[idx], valor: total };
                  return clone;
                }
                const nome = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'][mes-1];
                return [...atual, { mes, nome, valor: total }];
              })();
              const novaEmpresa = { ...empresaAtual, despesasMensais: atualizado } as any;
              handleSalvarEmpresa(novaEmpresa);
            }}
            faturamentoMensal={empresaAtual.faturamentoMensal || []}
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
            planilhas={getPlanilhasDoMes(empresaAtual, mesReferencia)}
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
            planilhas={getPlanilhasDoMes(empresaAtual, mesReferencia)}
            variaveisGlobais={appState.variaveisGlobais}
            empresaAtual={empresaAtual}
            onSalvarVariaveis={handleSalvarVariaveis}
            onSalvarEmpresa={handleSalvarEmpresa}
            onAbrirTimeline={handleAbrirTimeline}
            onAbrirOutrasDespesas={handleAbrirOutrasDespesas}
            mesReferencia={mesReferencia}
            anoReferencia={anoReferencia}
            onMesChange={handleMesAbsolutoChange}
            custoTotalPorMes={(() => {
              const mapa: Record<number, number> = {};
              console.log(`📊 MSPApp [custoTotalPorMes]: Iniciando cálculo para empresa "${empresaAtual.nome}"`);
              console.log(`👥 MSPApp [custoTotalPorMes]: Total de perfis: ${empresaAtual.perfis?.length || 0}`);
              
              for (let m = 1; m <= 12; m++) {
                const planilhasMes = getPlanilhasDoMes(empresaAtual, m);
                let perfisIncluidos = 0;
                let custoMes = 0;
                
                (empresaAtual.perfis || []).forEach(p => {
                  const ativoNoMes = empresaAtual?.perfisAtivosMensais?.[m]?.[p.id] ?? p.ativo;
                  if (ativoNoMes) {
                    try {
                      const calc = calcularCustoPerfil(p, planilhasMes || {}, appState.variaveisGlobais);
                      const custoTotal = calc?.custoTotal || 0;
                      custoMes += custoTotal;
                      perfisIncluidos++;
                      console.log(`  ├─ Perfil "${p.perfil}" (${p.ftes} FTEs): R$ ${custoTotal.toFixed(2)}`);
                    } catch (err) {
                      console.error(`  ├─ ❌ ERRO ao calcular perfil "${p.perfil}":`, err);
                    }
                  }
                });
                
                mapa[m] = custoMes;
                console.log(`  └─ Mês ${m}: ${perfisIncluidos} perfis incluídos, Total: R$ ${custoMes.toFixed(2)}`);
              }
              
              console.log(`✅ MSPApp [custoTotalPorMes]: Cálculo concluído`);
              return mapa;
            })()}
        custoBasePorMes={(() => {
          // ✅ VERIFICAÇÃO PRÉVIA: Se não há empresa ou planilhas, retornar vazio
          if (!empresaAtual || !empresaAtual.planilhasInternas || Object.keys(empresaAtual.planilhasInternas).length === 0) {
            console.log('🚫 MSPApp: Nenhuma planilha interna encontrada - custoBasePorMes vazio');
            return {} as Record<number, number>;
          }
          
          // ✅ CORRIGIDO: Calcular período considerando TODAS as planilhas ativas
          const planilhasAtivas = Object.values(empresaAtual.planilhasInternas || {}).filter(p => 
            p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
            p.projetoInicioMes && p.projetoInicioMes > 0
          );
          
          if (planilhasAtivas.length === 0) {
            console.log('⚠️ MSPApp: Nenhuma planilha com período definido encontrada, não calculando custoBasePorMes');
            return {} as Record<number, number>;
          }
              
              console.log(`🔧 MSPApp: Encontradas ${planilhasAtivas.length} planilhas ativas para cálculo de custoBasePorMes`);
              
              const mapa: Record<number, number> = {};
              for (let m = 1; m <= 12; m++) {
                // Verificar se este mês está dentro do período de PELO MENOS UMA planilha
                const dentroDoPeriodo = planilhasAtivas.some(p => {
                  const inicio = p.projetoInicioMes;
                  const fim = Math.min(inicio + p.projetoDuracaoMeses - 1, 12);
                  return m >= inicio && m <= fim;
                });
                
                if (!dentroDoPeriodo) {
                  console.log(`📊 MSPApp: Mês ${m} - FORA DO PERÍODO DO PROJETO, usando 0`);
                  mapa[m] = 0;
                  continue;
                }
                
                const planilhasMes = getPlanilhasDoMes(empresaAtual, m);
                let perfisIncluidos = 0;
                let totalBase = 0;
                
                (empresaAtual.perfis || []).forEach(p => {
                  const ativoNoMes = empresaAtual?.perfisAtivosMensais?.[m]?.[p.id] ?? p.ativo;
                  if (ativoNoMes) {
                    try {
                      const calc = calcularCustoPerfil(p, planilhasMes || {}, appState.variaveisGlobais);
                      const detalhes: any = calc?.detalhes || {};
                      const lucro = (detalhes.lucro || 0) * (p.ftes || 0);
                      const valorAdicional = detalhes.valorAdicional || 0;
                      const fatorAjuste = detalhes.fatorAjuste || 1;
                      const desconto = detalhes.desconto || 0;
                      const ajusteFator = (calc?.custoTotal || 0) * (fatorAjuste - 1);
                      const ajustesComerciais = (valorAdicional + ajusteFator + desconto) * (p.ftes || 0);
                      const base = Math.max((calc?.custoTotal || 0) - lucro - ajustesComerciais, 0);
                      totalBase += base;
                      perfisIncluidos++;
                      console.log(`  📋 Mês ${m}: Perfil "${p.perfil}" - Base: R$ ${base.toFixed(2)}`);
                    } catch (err) {
                      console.error(`  ❌ Mês ${m}: Erro ao calcular perfil "${p.perfil}":`, err);
                    }
                  }
                });
                
                mapa[m] = totalBase;
                console.log(`📊 MSPApp [custoBasePorMes]: Mês ${m} - ${perfisIncluidos} perfis incluídos, Total: R$ ${totalBase.toFixed(2)}`);
              }
              return mapa;
            })()}
            lucroPorMes={(() => {
              const mapa: Record<number, number> = {};
              for (let m = 1; m <= 12; m++) {
                const planilhasMes = getPlanilhasDoMes(empresaAtual, m);
                let perfisIncluidos = 0;
                let total = 0;
                
                (empresaAtual.perfis || []).forEach(p => {
                  const ativoNoMes = empresaAtual?.perfisAtivosMensais?.[m]?.[p.id] ?? p.ativo;
                  if (ativoNoMes) {
                    try {
                      const calc = calcularCustoPerfil(p, planilhasMes || {}, appState.variaveisGlobais);
                      const detalhes: any = calc?.detalhes || {};
                      const lucro = (detalhes.lucro || 0) * (p.ftes || 0);
                      total += lucro;
                      perfisIncluidos++;
                    } catch (err) {
                      console.error(`❌ Erro ao calcular lucro para perfil "${p.perfil}" no mês ${m}:`, err);
                    }
                  }
                });
                
                mapa[m] = total;
                if (m === mesReferencia) {
                  console.log(`💰 MSPApp [lucroPorMes]: Mês ${m} - ${perfisIncluidos} perfis, Lucro total: R$ ${total.toFixed(2)}`);
                }
              }
              return mapa;
            })()}
            ajustesPorMes={(() => {
              const mapa: Record<number, number> = {};
              for (let m = 1; m <= 12; m++) {
                const planilhasMes = getPlanilhasDoMes(empresaAtual, m);
                let perfisIncluidos = 0;
                let total = 0;
                
                (empresaAtual.perfis || []).forEach(p => {
                  const ativoNoMes = empresaAtual?.perfisAtivosMensais?.[m]?.[p.id] ?? p.ativo;
                  if (ativoNoMes) {
                    try {
                      const calc = calcularCustoPerfil(p, planilhasMes || {}, appState.variaveisGlobais);
                      const detalhes: any = calc?.detalhes || {};
                      const valorAdicional = detalhes.valorAdicional || 0;
                      const fatorAjuste = detalhes.fatorAjuste || 1;
                      const desconto = detalhes.desconto || 0;
                      const ajusteFator = (calc?.custoTotal || 0) * (fatorAjuste - 1);
                      const ajustesComerciais = (valorAdicional + ajusteFator + desconto) * (p.ftes || 0);
                      total += ajustesComerciais;
                      perfisIncluidos++;
                    } catch (err) {
                      console.error(`❌ Erro ao calcular ajustes para perfil "${p.perfil}" no mês ${m}:`, err);
                    }
                  }
                });
                
                mapa[m] = total;
                if (m === mesReferencia) {
                  console.log(`🔧 MSPApp [ajustesPorMes]: Mês ${m} - ${perfisIncluidos} perfis, Ajustes total: R$ ${total.toFixed(2)}`);
                }
              }
              return mapa;
            })()}
            ftesPorMes={(() => {
              const mapa: Record<number, number> = {};
              for (let m = 1; m <= 12; m++) {
                const ftes = (empresaAtual.perfis || [])
                  .filter(p => empresaAtual?.perfisAtivosMensais?.[m]?.[p.id] ?? p.ativo)
                  .reduce((acc, p) => acc + (p.ftes || 0), 0);
                mapa[m] = ftes;
              }
              console.log(`👥 MSPApp [ftesPorMes]: Calculados FTEs para 12 meses`);
              return mapa;
            })()}
            perfisAtivosPorMes={(() => {
              const mapa: Record<number, number> = {};
              for (let m = 1; m <= 12; m++) {
                const qtd = (empresaAtual.perfis || [])
                  .filter(p => empresaAtual?.perfisAtivosMensais?.[m]?.[p.id] ?? p.ativo)
                  .length;
                mapa[m] = qtd;
              }
              console.log(`📊 MSPApp [perfisAtivosPorMes]: Calculados perfis ativos para 12 meses`);
              return mapa;
            })()}
            valorVendaPorMes={(() => {
              const mapa: Record<number, number> = {};
              for (let m = 1; m <= 12; m++) {
                const planilhasMes = getPlanilhasDoMes(empresaAtual, m);
                let perfisIncluidos = 0;
                let totalVenda = 0;
                
                (empresaAtual.perfis || []).forEach(p => {
                  const ativoNoMes = empresaAtual?.perfisAtivosMensais?.[m]?.[p.id] ?? p.ativo;
                  if (ativoNoMes) {
                    try {
                      const calc = calcularCustoPerfil(p, planilhasMes || {}, appState.variaveisGlobais);
                      totalVenda += calc?.custoTotal || 0;
                      perfisIncluidos++;
                    } catch (err) {
                      console.error(`❌ Erro ao calcular valor venda para perfil "${p.perfil}" no mês ${m}:`, err);
                    }
                  }
                });
                
                mapa[m] = totalVenda;
                if (m === mesReferencia) {
                  console.log(`💵 MSPApp [valorVendaPorMes]: Mês ${m} - ${perfisIncluidos} perfis, Valor venda: R$ ${totalVenda.toFixed(2)}`);
                }
              }
              return mapa;
            })()}
          />
        );
        
      case 'consolidado':
        return null; // Temporariamente desabilitado
      case 'global':
        return (
          <GlobalTab 
            empresas={appState.empresas} 
            onAbrirFaturamento={handleAbrirFaturamento}
            onAbrirTimeline={handleAbrirTimeline}
          />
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
        onOpenAuditTrail={() => setAuditModalOpen(true)}
        onExportPDF={handleExportarPDF}
        onEmpresaChange={(empresaId) => {
          if (empresaId === '::create') {
            const novaEmpresa: Empresa = {
              id: `empresa-${Date.now()}`,
              nome: 'Nova Empresa',
              planilhasInternas: {},
              perfis: [],
              // ✅ CORRIGIDO: Garantir arrays vazios - faturamento só deve existir quando informado pelo usuário
              despesasMensais: [],
              faturamentoMensal: [] // ⚠️ IMPORTANTE: Faturamento sempre vazio para novas empresas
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
            
            console.log(`🔄 MSP-FTE App: Clonando empresa ${atual.nome} com ${atual.perfis.length} perfis`);
            console.log(`🔍 MSP-FTE App: Perfis originais:`, atual.perfis.map(p => ({ id: p.id, perfil: p.perfil, ativo: p.ativo })));
            
            const clone: Empresa = {
              id: `empresa-${Date.now()}`,
              nome: `${atual.nome} (Cópia)`,
              planilhasInternas: JSON.parse(JSON.stringify(atual.planilhasInternas || {})),
              perfis: (atual.perfis || []).map(p => {
                const novoId = `${p.id}-copia-${Date.now()}`;
                console.log(`🔄 MSP-FTE App: Clonando perfil ${p.id} -> ${novoId}`);
                return { ...p, id: novoId };
              })
            } as any;
            
            console.log(`✅ MSP-FTE App: Empresa clonada com ${clone.perfis.length} perfis:`, clone.perfis.map(p => ({ id: p.id, perfil: p.perfil, ativo: p.ativo })));
            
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
        onBackupGlobal={() => {
          const payload = {
            schemaVersion: 2,
            appState: appState,
            // Dados adicionais para backup completo
            theme: localStorage.getItem('msp-fte-theme'),
            tempData: {
              salarioBase: localStorage.getItem('msp_temp_salario_base'),
              considerarFerias: localStorage.getItem('msp_temp_considerar_ferias')
            },
            timestamp: new Date().toISOString(),
            versao: '2.0.0'
          };
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
          a.href = url;
          a.download = `backup-global-${timestamp}.json`;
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
              
              // Migrar dados para garantir compatibilidade
              const migratedData = migrateBackupData(parsed);
              
              // Restaurar estado principal
              setAppState(migratedData.appState as any);
              
              // Restaurar dados adicionais (se existirem)
              if (migratedData.theme) {
                localStorage.setItem('msp-fte-theme', migratedData.theme);
              }
              if (migratedData.tempData?.salarioBase) {
                localStorage.setItem('msp_temp_salario_base', migratedData.tempData.salarioBase);
              }
              if (migratedData.tempData?.considerarFerias) {
                localStorage.setItem('msp_temp_considerar_ferias', migratedData.tempData.considerarFerias);
              }
              
              toast({ 
                title: 'Backup global restaurado', 
                description: 'Todas as empresas e configurações foram carregadas. A página será recarregada.',
                duration: 3000
              });
              
              // Recarregar para aplicar tema e outras configurações
              setTimeout(() => {
                window.location.reload();
              }, 2000);
            } catch (error) {
              console.error('Erro ao restaurar backup:', error);
              toast({ title: 'Backup inválido', description: 'JSON não reconhecido.', variant: 'destructive' });
            }
          };
          input.click();
        }}
        planilhas={getPlanilhasDoMes(empresaAtual, mesReferencia)}
        variaveisGlobais={appState.variaveisGlobais}
        perfis={empresaAtual?.perfis}
        custosCalculados={custosCalculados}
        mesReferencia={mesReferencia}
        perfisAtivosMensais={empresaAtual?.perfisAtivosMensais}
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
        planilha={modals.encargos.planilhaKey ? getPlanilhasDoMes(empresaAtual, mesReferencia)[modals.encargos.planilhaKey] : undefined}
        planilhaKey={modals.encargos.planilhaKey}
        onSalvar={handleSalvarPlanilha}
      />

      <TimelineModal
        aberto={modals.timeline.aberto}
        onClose={() => handleFecharModal('timeline')}
        valorContrato={appState.variaveisGlobais.valorContrato || 0}
        custoTotal={Object.values(custosCalculados).reduce((total, custo) => total + custo.custoTotal, 0)}
        mesReferencia={mesReferencia}
        variaveisGlobais={appState.variaveisGlobais}
        custoTotalPorMes={(() => {
          // ✅ VERIFICAÇÃO PRÉVIA: Se não há empresa ou planilhas, retornar vazio
          if (!empresaAtual || !empresaAtual.planilhasInternas || Object.keys(empresaAtual.planilhasInternas).length === 0) {
            console.log('🚫 MSPApp: Nenhuma planilha interna encontrada - custoTotalPorMes vazio');
            return {} as Record<number, number>;
          }
          
          // ✅ CORRIGIDO: Calcular período considerando TODAS as planilhas ativas
          const planilhasAtivas = Object.values(empresaAtual.planilhasInternas || {}).filter(p => 
            p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
            p.projetoInicioMes && p.projetoInicioMes > 0
          );
          
          if (planilhasAtivas.length === 0) {
            console.log('⚠️ MSPApp: Nenhuma planilha com período definido encontrada, não calculando custoTotalPorMes');
            return {} as Record<number, number>;
          }
          
          console.log(`🔧 MSPApp: Encontradas ${planilhasAtivas.length} planilhas ativas para cálculo de custoTotalPorMes`);
          
          const mapa: Record<number, number> = {};
          for (let m = 1; m <= 12; m++) {
            // Verificar se este mês está dentro do período de PELO MENOS UMA planilha
            const dentroDoPeriodo = planilhasAtivas.some(p => {
              const inicio = p.projetoInicioMes;
              const fim = Math.min(inicio + p.projetoDuracaoMeses - 1, 12);
              return m >= inicio && m <= fim;
            });
            
            if (!dentroDoPeriodo) {
              console.log(`📊 MSPApp: Mês ${m} - FORA DO PERÍODO DO PROJETO, usando 0`);
              mapa[m] = 0;
              continue;
            }
            
            const planilhasMes = getPlanilhasDoMes(empresaAtual, m);
            const total = (empresaAtual.perfis || []).reduce((acc, p) => {
              const ativoNoMes = empresaAtual?.perfisAtivosMensais?.[m]?.[p.id] ?? p.ativo;
              if (!ativoNoMes) return acc;
              try {
                const calc = calcularCustoPerfil(p, planilhasMes || {}, appState.variaveisGlobais);
                return acc + (calc?.custoTotal || 0);
              } catch {
                return acc;
              }
            }, 0);
            mapa[m] = total;
            console.log(`📊 MSPApp: Mês ${m} - DENTRO DO PERÍODO, custo total: R$ ${total.toFixed(2)}`);
          }
          return mapa;
        })()}
        custoBasePorMes={(() => {
          // Base sem lucro: somar custoBaseSemMargens + despesasAdm + comissões (se estiverem na base) e impostos conforme regra de aplicação
          // Para coerência rápida: usar custo total do núcleo menos lucro para cada perfil ativo do mês
          if (!empresaAtual) return {} as Record<number, number>;
          const mapa: Record<number, number> = {};
          for (let m = 1; m <= 12; m++) {
            const planilhasMes = getPlanilhasDoMes(empresaAtual, m);
            const totalSemLucro = (empresaAtual.perfis || []).reduce((acc, p) => {
              const ativoNoMes = empresaAtual?.perfisAtivosMensais?.[m]?.[p.id] ?? p.ativo;
              if (!ativoNoMes) return acc;
              try {
                const calc = calcularCustoPerfil(p, planilhasMes || {}, appState.variaveisGlobais);
                // calc.detalhes.lucro é o lucro absoluto daquela planilha dentro do preço
                const unitSemLucro = Math.max((calc.custoUnitario - calc.detalhes.lucro), 0);
                return acc + (unitSemLucro * p.ftes);
              } catch {
                return acc;
              }
            }, 0);
            mapa[m] = totalSemLucro;
          }
          console.log('🔧 MSPApp: custoBasePorMes calculado:', mapa);
          return mapa;
        })()}
        onSalvarDespesas={(despesas) => {
          const novaEmpresa = {
            ...empresaAtual!,
            despesasMensais: despesas
          };
          handleSalvarEmpresa(novaEmpresa);
        }}
        despesasExistentes={empresaAtual?.despesasMensais || []}
        planilhasInternas={empresaAtual?.planilhasInternas || {}}
      />

      <OutrasDespesasModal
        aberto={modals.outrasDespesas.aberto}
        onClose={() => handleFecharModal('outrasDespesas')}
        perfis={empresaAtual?.perfis || []}
        planilhasInternas={empresaAtual?.planilhasInternas || {}}
        variaveisGlobais={appState.variaveisGlobais}
        custosCalculados={custosCalculados}
        mesReferencia={mesReferencia}
        onMesChange={handleMesAbsolutoChange}
        perfisAtivosMensais={empresaAtual?.perfisAtivosMensais}
      />

      <FaturamentoModal
        aberto={modals.faturamento.aberto}
        onClose={() => handleFecharModal('faturamento')}
        onSalvarFaturamento={(faturamento) => {
          if (empresaAtual) {
            const empresaAtualizada = {
              ...empresaAtual,
              faturamentoMensal: faturamento
            };
            handleSalvarEmpresa(empresaAtualizada);
          }
        }}
        faturamentoExistentes={empresaAtual?.faturamentoMensal || []}
        planilhasInternas={empresaAtual?.planilhasInternas || {}}
        valorVendaPorMes={(() => {
          // Calcular valores de venda por mês baseado nas planilhas
          const valores: Record<number, number> = {};
          if (empresaAtual?.planilhasInternas) {
            Object.values(empresaAtual.planilhasInternas).forEach(planilha => {
              if (planilha.projetoDuracaoMeses && planilha.projetoInicioMes) {
                for (let i = 0; i < planilha.projetoDuracaoMeses; i++) {
                  const mes = ((planilha.projetoInicioMes - 1 + i) % 12) + 1;
                  const custoCalculado = custosCalculados[planilha.id || ''];
                  if (custoCalculado) {
                    valores[mes] = (valores[mes] || 0) + custoCalculado.valorVenda;
                  }
                }
              }
            });
          }
          return valores;
        })()}
      />

      {/* Modal de Backup */}
      <BackupModal
        open={backupModalOpen}
        onClose={() => setBackupModalOpen(false)}
      />

      {/* ✨ NOVOS MODAIS - Melhorias v2.2.0 */}
      
      {/* Modal de Ajuda */}
      <HelpModal 
        open={helpModalOpen} 
        onClose={() => setHelpModalOpen(false)} 
      />

      {/* Modal de Busca Global */}
      <GlobalSearchModal
        open={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        planilhas={empresaAtual?.planilhasInternas || {}}
        perfis={empresaAtual?.perfis || []}
        onSelectPlanilha={handleEditarPlanilha}
        onSelectPerfil={handleEditarPerfil}
        onNavigateTab={setActiveTab}
      />

      {/* Modal de Audit Trail */}
      <AuditTrailModal
        open={auditModalOpen}
        onClose={() => setAuditModalOpen(false)}
      />
      
      <Toaster />
    </div>
  );
};