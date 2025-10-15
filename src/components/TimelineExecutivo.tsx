import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { 
  Users, 
  TrendingUp, 
  FileText, 
  DollarSign, 
  Edit3, 
  ArrowUpRight,
  Calendar,
  Minus,
  Plus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  BarChart3,
  Target,
  Calculator,
  CheckCircle,
  MessageSquare,
  Eye
} from 'lucide-react';
import { DespesaMensal, FaturamentoMensal } from '../types';

interface TimelineExecutivoProps {
  totalFTEs: number;
  perfisAtivos: number;
  custoMedioPorFTE: number;
  custoTotalGeral: number;
  valorContrato: number;
  lucroTotal: number;
  despesasMensais: DespesaMensal[];
  faturamentoMensal: FaturamentoMensal[];
  onEditarValorContrato: () => void;
  onAbrirTimeline: () => void;
  onAbrirFaturamento: () => void;
  onAbrirOutrasDespesas?: () => void;
  onSalvarDespesas: (despesas: DespesaMensal[]) => void;
  onSalvarFaturamento: (faturamento: FaturamentoMensal[]) => void;
  // Fallback: custo total calculado por mês quando não há despesa lançada
  custoTotalPorMes?: Record<number, number>;
  custoBasePorMes?: Record<number, number>;
  lucroPorMes?: Record<number, number>;
  ajustesPorMes?: Record<number, number>;
  // Novos: FTEs e perfis ativos por mês para refletir cabeçalho mensal corretamente
  ftesPorMes?: Record<number, number>;
  perfisAtivosPorMes?: Record<number, number>;
  // Controle de mês externo (opcional)
  mesAtualProp?: number;
  anoReferencia?: number; // ✨ NOVO: Ano de referência do AppState
  onChangeMes?: (mes: number) => void;
  // Planilhas da empresa para calcular o período
  planilhasInternas?: Record<string, any>;
  // Valor de venda por mês (custo total + impostos + lucro + ajustes)
  valorVendaPorMes?: Record<number, number>;
  // ✨ NOVO: Perfis ativos para debug
  perfisAtivosLista?: any[];
}

interface IndicadorMensal {
  mes: number;
  nome: string;
  ftes: number;
  perfis: number;
  custoMedio: number;
  custoTotal: number;
  valorContrato: number;
  faturamento: number;
  lucro: number;
  despesas: number;
  diferenca: number;
  margem: number;
  mesesComDespesas: number;
  valorVenda: number;
}

const TimelineExecutivo: React.FC<TimelineExecutivoProps> = ({
  totalFTEs,
  perfisAtivos,
  custoMedioPorFTE,
  custoTotalGeral,
  valorContrato,
  lucroTotal,
  despesasMensais,
  faturamentoMensal,
  onEditarValorContrato,
  onAbrirTimeline,
  onAbrirFaturamento,
  onAbrirOutrasDespesas,
  onSalvarDespesas,
  onSalvarFaturamento,
  custoTotalPorMes,
  custoBasePorMes,
  lucroPorMes,
  ajustesPorMes,
  ftesPorMes,
  perfisAtivosPorMes,
  mesAtualProp,
  anoReferencia, // ✨ NOVO
  onChangeMes,
  planilhasInternas,
  valorVendaPorMes,
  perfisAtivosLista // ✨ NOVO
}) => {
  
  // ✅ Log para debug de agregação de perfis
  useEffect(() => {
    if (perfisAtivosLista && perfisAtivosLista.length > 0) {
      console.log(`📊 TimelineExecutivo: Recebendo ${perfisAtivosLista.length} perfis ativos`);
      perfisAtivosLista.forEach((perfil, idx) => {
        console.log(`  ${idx + 1}. ${perfil.perfil} (${perfil.ftes} FTEs) - Planilha: ${perfil.planilhaInterna}`);
      });
    }
  }, [perfisAtivosLista]);
  const [mesAtualState, setMesAtualState] = useState<number>(new Date().getMonth() + 1); // 1-12
  const mesAtual = typeof mesAtualProp === 'number' ? mesAtualProp : mesAtualState;
  const [analiseAnualColapsado, setAnaliseAnualColapsado] = useState<boolean>(true);
  const [resumoExecutivoColapsado, setResumoExecutivoColapsado] = useState<boolean>(true);
  const [modalComentariosAberto, setModalComentariosAberto] = useState<boolean>(false);
  const [forceUpdate, setForceUpdate] = useState<number>(0);

  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  const formatPercent = (value: number) => 
    `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;

  // Forçar re-verificação quando o mês muda
  useEffect(() => {
    console.log(`🔄 Mês mudou para: ${mesAtual} - forçando re-verificação`);
    setForceUpdate(prev => prev + 1);
  }, [mesAtual]);

  // Função para calcular o mesAbsoluto baseado no mês atual e configuração do projeto
  const calcularMesAbsolutoAtual = (mes: number): number => {
    // Obter configuração do projeto
    const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
      p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
      p.projetoInicioMes && p.projetoInicioMes > 0
    );
    
    if (planilhasAtivas.length === 0) {
      return mes; // Fallback para projetos sem configuração
    }
    
    const planilha = planilhasAtivas[0];
    const inicioProjetoMes = planilha.projetoInicioMes!;
    const inicioProjetoAno = planilha.projetoInicioAno || new Date().getFullYear();
    const duracaoProjeto = planilha.projetoDuracaoMeses!;
    
    console.log(`🔧 Calculando mesAbsoluto para mês ${mes}:`, {
      inicioProjetoMes,
      inicioProjetoAno,
      duracaoProjeto,
      planilhaUsada: planilha.nome || 'sem nome'
    });
    
    // O mês atual (mes) é o mês de referência selecionado pelo usuário
    // Precisamos encontrar qual mesAbsoluto corresponde a este mês no contexto do projeto
    
    // Buscar todas as ocorrências deste mês no cronograma do projeto
    const ocorrenciasDoMes = [];
    for (let i = 0; i < duracaoProjeto; i++) {
      const mesAbsoluto = inicioProjetoMes + i;
      const mesCalculado = ((mesAbsoluto - 1) % 12) + 1;
      const anoCalculado = inicioProjetoAno + Math.floor((mesAbsoluto - 1) / 12);
      
      if (mesCalculado === mes) {
        ocorrenciasDoMes.push({
          mesAbsoluto,
          ano: anoCalculado,
          posicao: i + 1
        });
      }
    }
    
    console.log(`🔍 Ocorrências do mês ${mes} no projeto:`, ocorrenciasDoMes);
    
    // ✅ PRIORIDADE 1: Usar anoReferencia se disponível
    if (anoReferencia) {
      const matchExato = ocorrenciasDoMes.find(o => o.ano === anoReferencia);
      if (matchExato) {
        console.log(`🎯 ENCONTRADO (anoReferencia): ${mes}/${anoReferencia} = mesAbsoluto ${matchExato.mesAbsoluto}`);
        return matchExato.mesAbsoluto;
      }
      console.log(`⚠️ Ano ${anoReferencia} não encontrado nas ocorrências`);
    }
    
    // PRIORIDADE 2: Se há múltiplas ocorrências, usar a primeira (mais antiga)
    if (ocorrenciasDoMes.length > 0) {
      console.log(`✅ Usando primeira ocorrência: mesAbsoluto ${ocorrenciasDoMes[0].mesAbsoluto} (${mes}/${ocorrenciasDoMes[0].ano})`);
      return ocorrenciasDoMes[0].mesAbsoluto;
    }
    
    console.log(`⚠️ Nenhuma ocorrência encontrada, usando fallback: ${mes}`);
    return mes; // Fallback
  };

  // Função para verificar se há comentários no mês atual
  const verificarComentariosDoMes = (mes: number): { temComentarios: boolean; comentarios: { tipo: string; texto: string }[] } => {
    const comentarios: { tipo: string; texto: string }[] = [];
    const mesAbsolutoAtual = calcularMesAbsolutoAtual(mes);
    
    console.log(`🔍 Verificando comentários para mês: ${mes} (mesAbsoluto: ${mesAbsolutoAtual})`);
    console.log(`📋 Despesas disponíveis:`, despesasMensais?.map(d => ({ mes: d.mes, mesAbsoluto: d.mesAbsoluto, observacoes: !!d.observacoes })));
    console.log(`💰 Faturamento disponível:`, faturamentoMensal?.map(f => ({ mes: f.mes, mesAbsoluto: f.mesAbsoluto, observacoes: !!f.observacoes })));
    
    // ✅ Helper para verificar se é comentário manual (não automático)
    const ehComentarioManual = (obs?: string): boolean => {
      if (!obs || !obs.trim()) return false;
      // Ignorar comentários que contêm texto automático
      return !obs.includes('Gerado automaticamente') && !obs.includes('Gerada automaticamente');
    };
    
    // Verificar comentários nas despesas
    const despesasComComentarios = despesasMensais?.filter(d => {
      if (!ehComentarioManual(d.observacoes)) return false;
      
      // Comparar tanto por mesAbsoluto quanto por mês tradicional
      if (d.mesAbsoluto) {
        return d.mesAbsoluto === mesAbsolutoAtual;
      }
      
      return d.mes === mes;
    });
    
    despesasComComentarios?.forEach(despesa => {
      comentarios.push({
        tipo: 'Despesas',
        texto: despesa.observacoes!
      });
    });
    
    // Verificar comentários no faturamento
    const faturamentoComComentarios = faturamentoMensal?.filter(f => {
      if (!ehComentarioManual(f.observacoes)) return false;
      
      // Comparar tanto por mesAbsoluto quanto por mês tradicional
      if (f.mesAbsoluto) {
        return f.mesAbsoluto === mesAbsolutoAtual;
      }
      
      return f.mes === mes;
    });
    
    faturamentoComComentarios?.forEach(faturamento => {
      comentarios.push({
        tipo: 'Faturamento',
        texto: faturamento.observacoes!
      });
    });
    
    console.log(`✅ Comentários MANUAIS encontrados para mês ${mes} (mesAbsoluto ${mesAbsolutoAtual}):`, comentarios);
    
    return {
      temComentarios: comentarios.length > 0,
      comentarios
    };
  };

  const { temComentarios, comentarios } = verificarComentariosDoMes(mesAtual);
  
  // Verificação específica para o mês atual - mais robusta
  const temComentariosNoMesAtual = useMemo(() => {
    const mesAbsolutoAtual = calcularMesAbsolutoAtual(mesAtual);
    
    // ✅ Helper para verificar se é comentário manual
    const ehComentarioManual = (obs?: string): boolean => {
      if (!obs || !obs.trim()) return false;
      return !obs.includes('Gerado automaticamente') && !obs.includes('Gerada automaticamente');
    };
    
    // Verificar despesas do mês atual
    const despesaDoMes = despesasMensais?.find(d => {
      if (d.mesAbsoluto) {
        return d.mesAbsoluto === mesAbsolutoAtual;
      }
      return d.mes === mesAtual;
    });
    const temDespesaComComentario = ehComentarioManual(despesaDoMes?.observacoes);
    
    // Verificar faturamento do mês atual
    const faturamentoDoMes = faturamentoMensal?.find(f => {
      if (f.mesAbsoluto) {
        return f.mesAbsoluto === mesAbsolutoAtual;
      }
      return f.mes === mesAtual;
    });
    const temFaturamentoComComentario = ehComentarioManual(faturamentoDoMes?.observacoes);
    
    return !!(temDespesaComComentario || temFaturamentoComComentario);
  }, [mesAtual, despesasMensais, faturamentoMensal, planilhasInternas, forceUpdate, anoReferencia]);
  
  // Debug: Log detalhado do mês atual e verificação de comentários
  console.log(`🔍 TimelineExecutivo Debug - Mês ${mesAtual}:`, {
    mesAtual,
    mesAtualProp,
    faturamentoMensal: faturamentoMensal?.length,
    despesasMensais: despesasMensais?.length,
    temComentarios,
    temComentariosNoMesAtual,
    comentarios: comentarios.length,
    flagDeveMostrar: temComentarios || temComentariosNoMesAtual
  });

  // Debug específico: mostrar dados do mês atual
  const mesAbsolutoAtualDebug = calcularMesAbsolutoAtual(mesAtual);
  console.log(`📊 Debug específico do mês ${mesAtual} (mesAbsoluto: ${mesAbsolutoAtualDebug}):`);
  
  // Verificar faturamento do mês atual
  const faturamentoDoMesDebug = faturamentoMensal?.find(f => {
    if (f.mesAbsoluto) return f.mesAbsoluto === mesAbsolutoAtualDebug;
    return f.mes === mesAtual;
  });
  console.log(`💰 Faturamento do mês ${mesAtual}:`, faturamentoDoMesDebug ? {
    mes: faturamentoDoMesDebug.mes,
    mesAbsoluto: faturamentoDoMesDebug.mesAbsoluto,
    nome: faturamentoDoMesDebug.nome,
    observacoes: faturamentoDoMesDebug.observacoes,
    temObservacoes: !!(faturamentoDoMesDebug.observacoes && faturamentoDoMesDebug.observacoes.trim())
  } : 'Não encontrado');

  // Verificar despesas do mês atual
  const despesaDoMesDebug = despesasMensais?.find(d => {
    if (d.mesAbsoluto) return d.mesAbsoluto === mesAbsolutoAtualDebug;
    return d.mes === mesAtual;
  });
  console.log(`📋 Despesa do mês ${mesAtual}:`, despesaDoMesDebug ? {
    mes: despesaDoMesDebug.mes,
    mesAbsoluto: despesaDoMesDebug.mesAbsoluto,
    nome: despesaDoMesDebug.nome,
    observacoes: despesaDoMesDebug.observacoes,
    temObservacoes: !!(despesaDoMesDebug.observacoes && despesaDoMesDebug.observacoes.trim())
  } : 'Não encontrado');

  // Debug adicional: Verificar se a flag deveria aparecer
  if (faturamentoMensal && faturamentoMensal.length > 0) {
    console.log(`💰 TODOS os faturamentos (${faturamentoMensal.length}):`, faturamentoMensal.map(f => ({
      mes: f.mes,
      mesAbsoluto: f.mesAbsoluto,
      nome: f.nome,
      valor: f.valor,
      observacoes: f.observacoes,
      temObservacoes: !!(f.observacoes && f.observacoes.trim())
    })));
    
    const faturamentoComObservacoes = faturamentoMensal.filter(f => f.observacoes && f.observacoes.trim());
    console.log(`💰 Faturamentos COM observações (${faturamentoComObservacoes.length}):`, faturamentoComObservacoes.map(f => ({
      mes: f.mes,
      mesAbsoluto: f.mesAbsoluto,
      nome: f.nome,
      observacoes: f.observacoes?.substring(0, 100) + (f.observacoes?.length > 100 ? '...' : ''),
      observacoesCompletas: f.observacoes
    })));
    
    // Log específico: qual desses tem mesAbsoluto 30?
    const faturamentoMes30 = faturamentoComObservacoes.find(f => f.mesAbsoluto === 30);
    if (faturamentoMes30) {
      console.log(`🎯 ENCONTRADO faturamento com mesAbsoluto 30:`, {
        nome: faturamentoMes30.nome,
        mes: faturamentoMes30.mes,
        mesAbsoluto: faturamentoMes30.mesAbsoluto,
        observacoes: faturamentoMes30.observacoes
      });
    } else {
      console.log(`❌ NENHUM faturamento encontrado com mesAbsoluto 30`);
      console.log(`📋 mesAbsolutos disponíveis:`, faturamentoComObservacoes.map(f => f.mesAbsoluto));
    }
  }

  // Verificar se devemos mostrar o card de faturamento não configurado
  const deveExibirCardFaturamento = useMemo(() => {
    // Se não há planilhas internas, não mostrar
    if (!planilhasInternas || Object.keys(planilhasInternas).length === 0) {
      return false;
    }

    const mesAtual = new Date().getMonth() + 1;
    
    // Obter planilhas ativas com período definido
    const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
      p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
      p.projetoInicioMes && p.projetoInicioMes > 0
    );

    if (planilhasAtivas.length === 0) {
      return false; // Sem planilhas com período, não mostrar
    }

    // Verificar se o mês atual está dentro do período de PELO MENOS UMA planilha
    const mesAtualDentroDoPeriodo = planilhasAtivas.some(p => {
      const inicio = p.projetoInicioMes;
      const fim = Math.min(inicio + p.projetoDuracaoMeses - 1, 12);
      return mesAtual >= inicio && mesAtual <= fim;
    });

    // Se não estamos no período, não mostrar o card
    if (!mesAtualDentroDoPeriodo) {
      return false;
    }

    // Se estamos no período E não há faturamento configurado para o mês atual, mostrar
    const faturamentoMesAtual = (faturamentoMensal || []).find(f => f && f.mes === mesAtual);
    const temFaturamentoMesAtual = faturamentoMesAtual && faturamentoMesAtual.valor > 0;

    console.log('🔍 TimelineExecutivo: Verificação card faturamento:', {
      mesAtual,
      mesAtualDentroDoPeriodo,
      temFaturamentoMesAtual,
      deveExibir: mesAtualDentroDoPeriodo && !temFaturamentoMesAtual
    });

    return !temFaturamentoMesAtual; // Mostrar apenas se NÃO há faturamento para o mês atual
  }, [planilhasInternas, faturamentoMensal]);

  // Agregados anuais: separar Real (até mês atual) e Previsto (após mês atual)
  // ✅ REMOVIDO useMemo para forçar recálculo sempre
  const calcularRealizadoProjecao = () => {
    console.log('🔄 TimelineExecutivo: INICIANDO cálculo de Realizado vs Projeção');
    
    const mesAtualIndex = new Date().getMonth() + 1;
    
    // ✅ VERIFICAÇÃO PRÉVIA: Se não há planilhas internas, retornar tudo zerado
    if (!planilhasInternas || Object.keys(planilhasInternas).length === 0) {
      console.log('🚫 TimelineExecutivo: Nenhuma planilha interna encontrada - retornando tudo zerado');
      return {
        totalFaturamentoReal: 0,
        totalFaturamentoPrevisto: 0,
        totalDespesasReais: 0,
        totalDespesasPrevistas: 0,
        diferencaReal: 0,
        diferencaPrevista: 0,
        margemReal: 0,
        margemPrevista: 0,
        excluidosPrevistos: 0,
        excluidosReais: 0,
        totalLucroReal: 0,
        totalLucroPrev: 0,
        totalAjustesReais: 0,
        totalAjustesPrev: 0
      };
    }
    
    // Debug: Log das despesas recebidas e mês atual
    console.log('📊 TimelineExecutivo: Despesas recebidas:', despesasMensais?.length || 0);
    console.log('📊 TimelineExecutivo: Mês atual (sistema):', mesAtualIndex);
    
    // Obter TODAS as planilhas ativas (não apenas a primeira)
    const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
      p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
      p.projetoInicioMes && p.projetoInicioMes > 0
    );
    
    if (planilhasAtivas.length === 0) {
      console.log('⚠️ TimelineExecutivo: Nenhuma planilha com período definido encontrada, não calculando totais');
      return {
        totalFaturamentoReal: 0,
        totalFaturamentoPrevisto: 0,
        totalDespesasReais: 0,
        totalDespesasPrevistas: 0,
        diferencaReal: 0,
        diferencaPrevista: 0,
        margemReal: 0,
        margemPrevista: 0,
        excluidosPrevistos: 0,
        excluidosReais: 0,
        totalLucroReal: 0,
        totalLucroPrev: 0,
        totalAjustesReais: 0,
        totalAjustesPrev: 0
      };
    }
    
    console.log(`📊 TimelineExecutivo: Encontradas ${planilhasAtivas.length} planilhas ativas para calcular`);
    
    let fatReal = 0;
    let fatPrev = 0;
    let despReal = 0;
    let despPrev = 0;
    let exclPrev = 0;
    let exclReal = 0;
    let lucroReal = 0;
    let lucroPrev = 0;
    let ajustesReal = 0;
    let ajustesPrev = 0;

    // Calcular período completo do projeto (multi-anual)
    const periodoGeralInicio = Math.min(...planilhasAtivas.map(p => p.projetoInicioMes));
    const duracaoMaxima = Math.max(...planilhasAtivas.map(p => p.projetoDuracaoMeses));
    const anoInicioProjeto = planilhasAtivas[0]?.projetoInicioAno || new Date().getFullYear();
    const anoAtual = new Date().getFullYear();
    const mesAtualSistema = new Date().getMonth() + 1;
    
    console.log(`📊 TimelineExecutivo: Projeto de ${duracaoMaxima} meses, iniciando em ${periodoGeralInicio}/${anoInicioProjeto}`);
    console.log(`📅 Data atual do sistema: ${mesAtualSistema}/${anoAtual}`);
    
    // ✅ VERIFICAR SE O PROJETO JÁ COMEÇOU
    const projetoJaComecou = (anoAtual > anoInicioProjeto) || 
      (anoAtual === anoInicioProjeto && mesAtualSistema >= periodoGeralInicio);
    
    console.log(`🔍 Projeto já começou? ${projetoJaComecou} (Início: ${periodoGeralInicio}/${anoInicioProjeto}, Atual: ${mesAtualSistema}/${anoAtual})`);
    
    // Se o projeto não começou, tudo é projeção (nada realizado)
    if (!projetoJaComecou) {
      console.log(`⚠️ TimelineExecutivo: Projeto ainda não iniciou - Todos os valores são PROJEÇÃO`);
      
      // ✅ CORRIGIDO: Calcular apenas valores previstos usando mesAbsoluto
      for (let indiceMes = 0; indiceMes < duracaoMaxima; indiceMes++) {
        const mesAbsolutoProjeto = periodoGeralInicio + indiceMes;
        const anoAtualProjeto = anoInicioProjeto + Math.floor((mesAbsolutoProjeto - 1) / 12);
        const mesCalendario = ((mesAbsolutoProjeto - 1) % 12) + 1;
        
        // ✅ Buscar por mesAbsoluto OU mes+ano (fallback)
        const fatMes = (faturamentoMensal || []).find(f => {
          if (f.mesAbsoluto === mesAbsolutoProjeto) return true;
          if (!f.mesAbsoluto && f.mes === mesCalendario) {
            const anoNoNome = f.nome?.match(/\d{4}/)?.[0];
            return anoNoNome ? parseInt(anoNoNome) === anoAtualProjeto : true;
          }
          return false;
        })?.valor || 0;
        fatPrev += fatMes;
        
        // ✅ Buscar despesa da Timeline com fallback
        const despesaMes = (despesasMensais || []).find(d => {
          if (d.mesAbsoluto === mesAbsolutoProjeto) return true;
          if (!d.mesAbsoluto && d.mes === mesCalendario) {
            const anoNoNome = d.nome?.match(/\d{4}/)?.[0];
            return anoNoNome ? parseInt(anoNoNome) === anoAtualProjeto : true;
          }
          return false;
        });
        
        // Usar APENAS o valor da despesa registrada na Timeline
        const valorDespesaMes = despesaMes?.valor || 0;
        despPrev += valorDespesaMes;
        
        // Calcular lucro/ajustes apenas se houver despesa registrada
        if (despesaMes && despesaMes.valor > 0) {
          lucroPrev += lucroPorMes?.[mesCalendario] || 0;
          ajustesPrev += ajustesPorMes?.[mesCalendario] || 0;
        }
        
        console.log(`📅 Projeto NÃO iniciado - Mês ${indiceMes + 1}/${duracaoMaxima}: ${mesCalendario}/${anoAtualProjeto} (mesAbs ${mesAbsolutoProjeto}) - Fat: R$ ${fatMes.toFixed(2)}, Desp: R$ ${valorDespesaMes.toFixed(2)}`);
      }
      
      exclPrev = lucroPrev + ajustesPrev;
      const difPrev = (fatPrev || 0) - (despPrev || 0);
      const margPrev = (fatPrev || 0) > 0 ? (difPrev / fatPrev) * 100 : 0;
      
      console.log(`💰 TimelineExecutivo (Projeto NÃO iniciado): Faturamento Previsto: R$ ${fatPrev.toFixed(2)}, Despesas Previstas: R$ ${despPrev.toFixed(2)}`);
      
      return {
        totalFaturamentoReal: 0, // ✅ Zero porque não começou
        totalFaturamentoPrevisto: fatPrev,
        totalDespesasReais: 0, // ✅ Zero porque não começou
        totalDespesasPrevistas: despPrev,
        diferencaReal: 0, // ✅ Zero
        diferencaPrevista: difPrev,
        margemReal: 0, // ✅ Zero
        margemPrevista: margPrev,
        excluidosPrevistos: exclPrev,
        excluidosReais: 0, // ✅ Zero
        totalLucroReal: 0, // ✅ Zero
        totalLucroPrev: lucroPrev,
        totalAjustesReais: 0, // ✅ Zero
        totalAjustesPrev: ajustesPrev
      };
    }

    // ✅ Helper para verificar se é valor confirmado pelo usuário
    const ehValorReal = (obs?: string): boolean => {
      if (!obs || !obs.trim()) return false;
      // Real = NÃO contém "Gerado automaticamente" (foi editado pelo usuário)
      return !obs.includes('Gerado automaticamente') && !obs.includes('Gerada automaticamente');
    };

    // ✅ CORRIGIDO: Iterar por TODOS os meses do projeto usando mesAbsoluto
    for (let indiceMes = 0; indiceMes < duracaoMaxima; indiceMes++) {
      const mesAbsolutoProjeto = periodoGeralInicio + indiceMes;
      const anoAtualProjeto = anoInicioProjeto + Math.floor((mesAbsolutoProjeto - 1) / 12);
      const mesCalendario = ((mesAbsolutoProjeto - 1) % 12) + 1;
      
      // ✅ CORRIGIDO: Buscar por mesAbsoluto OU por mês+ano (fallback para dados antigos)
      const faturamentoMes = (faturamentoMensal || []).find(f => {
        // Prioridade 1: mesAbsoluto exato
        if (f.mesAbsoluto === mesAbsolutoProjeto) return true;
        
        // Fallback: comparar mes+ano quando mesAbsoluto não existe
        if (!f.mesAbsoluto && f.mes === mesCalendario) {
          // Verificar se o nome do faturamento contém o ano correto
          const anoNoNome = f.nome?.match(/\d{4}/)?.[0];
          return anoNoNome ? parseInt(anoNoNome) === anoAtualProjeto : true;
        }
        
        return false;
      });
      
      const despesaReg = (despesasMensais || []).find(d => {
        // Prioridade 1: mesAbsoluto exato
        if (d.mesAbsoluto === mesAbsolutoProjeto) return true;
        
        // Fallback: comparar mes+ano quando mesAbsoluto não existe
        if (!d.mesAbsoluto && d.mes === mesCalendario) {
          // Verificar se o nome da despesa contém o ano correto
          const anoNoNome = d.nome?.match(/\d{4}/)?.[0];
          return anoNoNome ? parseInt(anoNoNome) === anoAtualProjeto : true;
        }
        
        return false;
      });
      
      const fatMes = faturamentoMes?.valor || 0;
      
      // ✅ CORRIGIDO: Usar mesAbsolutoProjeto já calculado corretamente
      const mesAbsolutoProjetoCompleto = mesAbsolutoProjeto;
      
      // ✅ CORRIGIDO: Definir período realizado baseado na DATA ATUAL e INÍCIO DO PROJETO
      // Início do período realizado = início do projeto
      const mesAbsolutoInicioRealizado = (anoInicioProjeto * 12) + periodoGeralInicio;
      
      // Fim do período realizado = mês ANTERIOR ao atual (último mês fechado)
      let mesUltimoRealizado = mesAtualSistema - 1;
      let anoUltimoRealizado = anoAtual;
      
      // Se estamos em janeiro, último realizado é dezembro do ano anterior
      if (mesUltimoRealizado < 1) {
        mesUltimoRealizado = 12; // Dezembro
        anoUltimoRealizado = anoAtual - 1;
      }
      
      const mesAbsolutoFimRealizado = (anoUltimoRealizado * 12) + mesUltimoRealizado;
      
      // ✅ VALIDAÇÃO: Se o último mês realizado é ANTES do início do projeto, NÃO HÁ REALIZADOS
      const projetoJaIniciou = mesAbsolutoFimRealizado >= mesAbsolutoInicioRealizado;
      
      // Realizado = meses do INÍCIO DO PROJETO até o MÊS ANTERIOR ao atual (último mês fechado)
      // MAS SOMENTE se o projeto já tiver iniciado (tem meses no passado)
      const mesEhRealizado = projetoJaIniciou && 
                            mesAbsolutoProjetoCompleto >= mesAbsolutoInicioRealizado && 
                            mesAbsolutoProjetoCompleto <= mesAbsolutoFimRealizado;
      
      // Verificar se foi editado pelo usuário (para logs)
      const faturamentoEhReal = ehValorReal(faturamentoMes?.observacoes);
      const despesaEhReal = ehValorReal(despesaReg?.observacoes);
      
      console.log(`📅 TimelineExecutivo LOOP: Mês ${mesCalendario}/${anoAtualProjeto} (mesAbsoluto ${mesAbsolutoProjeto}, índice ${indiceMes + 1}/${duracaoMaxima}) - ${mesEhRealizado ? 'REALIZADO' : 'PROJEÇÃO'}`);
      console.log(`  ├─ Projeto Já Iniciou? ${projetoJaIniciou} (Fim Realizado ${mesAbsolutoFimRealizado} >= Início ${mesAbsolutoInicioRealizado})`);
      console.log(`  ├─ Início Projeto: ${periodoGeralInicio}/${anoInicioProjeto} (mesAbs=${mesAbsolutoInicioRealizado})`);
      console.log(`  ├─ Último Realizado: ${mesUltimoRealizado}/${anoUltimoRealizado} (mesAbs=${mesAbsolutoFimRealizado})`);
      console.log(`  ├─ Data Atual Sistema: ${mesAtualSistema}/${anoAtual}`);
      console.log(`  ├─ Período Realizado: ${mesAbsolutoInicioRealizado} <= ${mesAbsolutoProjetoCompleto} <= ${mesAbsolutoFimRealizado} = ${mesEhRealizado}`);
      console.log(`  ├─ Faturamento: ${faturamentoMes ? `ENCONTRADO mesAbs=${faturamentoMes.mesAbsoluto} valor=R$ ${fatMes.toFixed(2)}` : 'NÃO ENCONTRADO'} [${faturamentoEhReal ? 'Editado' : 'Auto'}]`);
      console.log(`  ├─ Despesa: ${despesaReg ? `ENCONTRADO mesAbs=${despesaReg.mesAbsoluto} valor=R$ ${(despesaReg.valor || 0).toFixed(2)}` : 'NÃO ENCONTRADO'} [${despesaEhReal ? 'Editado' : 'Auto'}]`);
      console.log(`  └─ Adicionando a: ${mesEhRealizado ? 'REALIZADO' : 'PROJEÇÃO'}`);
      
      if (mesEhRealizado) {
        // ✅ REALIZADO: Somar APENAS valores da Timeline (não usar valores calculados)
        fatReal += fatMes;
        
        // Usar APENAS o valor da despesa registrada na Timeline
        const valorDespesaMes = despesaReg?.valor || 0;
        despReal += valorDespesaMes;
        
        console.log(`  ├─ ✅ REALIZADO somando (Início: ${periodoGeralInicio}/${anoInicioProjeto} até ${mesUltimoRealizado}/${anoUltimoRealizado}):`);
        console.log(`     • Faturamento: R$ ${fatMes.toFixed(2)} (total acumulado: R$ ${fatReal.toFixed(2)})`);
        console.log(`     • Despesa: R$ ${valorDespesaMes.toFixed(2)} (total acumulado: R$ ${despReal.toFixed(2)})`);
        console.log(`     • DespesaReg info: mesAbsoluto=${despesaReg?.mesAbsoluto}, mes=${despesaReg?.mes}, nome="${despesaReg?.nome}"`);
        
        // Calcular excluídos apenas se houver despesa registrada
        if (despesaReg && despesaReg.valor > 0) {
          const despBase = custoBasePorMes?.[mesCalendario] ?? custoTotalPorMes?.[mesCalendario] ?? 0;
          const excluidoMes = Math.max(valorDespesaMes - despBase, 0);
          exclReal += excluidoMes;
          lucroReal += lucroPorMes?.[mesCalendario] || 0;
          ajustesReal += ajustesPorMes?.[mesCalendario] || 0;
        }
      } else {
        // ✅ PROJEÇÃO: Somar APENAS valores da Timeline (não usar valores calculados)
        fatPrev += fatMes;
        
        // Usar APENAS o valor da despesa registrada na Timeline
        const valorDespesaMes = despesaReg?.valor || 0;
        despPrev += valorDespesaMes;
        
        console.log(`  ├─ 🔮 PROJEÇÃO somando:`);
        console.log(`     • Faturamento: R$ ${fatMes.toFixed(2)} (total acumulado: R$ ${fatPrev.toFixed(2)})`);
        console.log(`     • Despesa: R$ ${valorDespesaMes.toFixed(2)} (total acumulado: R$ ${despPrev.toFixed(2)})`);
        console.log(`     • DespesaReg info: mesAbsoluto=${despesaReg?.mesAbsoluto}, mes=${despesaReg?.mes}, nome="${despesaReg?.nome}"`);
        
        // Calcular lucro/ajustes apenas se houver despesa registrada
        if (despesaReg && despesaReg.valor > 0) {
          lucroPrev += lucroPorMes?.[mesCalendario] || 0;
          ajustesPrev += ajustesPorMes?.[mesCalendario] || 0;
        }
      }
    }
    
    console.log(`💰 TimelineExecutivo: Faturamento Real: R$ ${fatReal.toFixed(2)} | Previsto: R$ ${fatPrev.toFixed(2)}`);
    console.log(`💰 TimelineExecutivo: Despesas Real: R$ ${despReal.toFixed(2)} | Previsto: R$ ${despPrev.toFixed(2)}`);

    // Calcular excluídos previstos = diferença entre custo total e despesa base prevista
    exclPrev = lucroPrev + ajustesPrev;

    const difReal = (fatReal || 0) - (despReal || 0);
    const difPrev = (fatPrev || 0) - (despPrev || 0);
    const margReal = (fatReal || 0) > 0 ? (difReal / fatReal) * 100 : 0;
    const margPrev = (fatPrev || 0) > 0 ? (difPrev / fatPrev) * 100 : 0;

    // Debug: Log dos totais calculados
    console.log('📊 TimelineExecutivo: Totais calculados:', {
      mesAtual: mesAtualIndex,
      periodoGeral: `${duracaoMaxima} meses a partir de ${periodoGeralInicio}/${anoInicioProjeto}`,
      totalPlanilhasAtivas: planilhasAtivas.length,
      totalDespesasReais: despReal,
      totalDespesasPrevistas: despPrev,
      totalFaturamentoReal: fatReal,
      totalFaturamentoPrevisto: fatPrev,
      diferencaReal: difReal,
      diferencaPrevista: difPrev,
      margemReal: margReal,
      margemPrevista: margPrev,
      totalLucroPrev: lucroPrev,
      totalAjustesPrev: ajustesPrev,
      excluidosPrevistos: exclPrev
    });

    return {
      totalFaturamentoReal: fatReal,
      totalFaturamentoPrevisto: fatPrev,
      totalDespesasReais: despReal,
      totalDespesasPrevistas: despPrev,
      diferencaReal: difReal,
      diferencaPrevista: difPrev,
      margemReal: margReal,
      margemPrevista: margPrev,
      excluidosPrevistos: exclPrev,
      excluidosReais: exclReal,
      totalLucroReal: lucroReal,
      totalLucroPrev: lucroPrev,
      totalAjustesReais: ajustesReal,
      totalAjustesPrev: ajustesPrev
    };
  };
  
  // ✅ Executar o cálculo SEMPRE (não usar cache)
  const {
    totalFaturamentoReal,
    totalFaturamentoPrevisto,
    totalDespesasReais,
    totalDespesasPrevistas,
    diferencaReal,
    diferencaPrevista,
    margemReal,
    margemPrevista,
    excluidosPrevistos,
    excluidosReais,
    totalLucroReal,
    totalLucroPrev,
    totalAjustesReais,
    totalAjustesPrev
  } = calcularRealizadoProjecao();

  // Calcular indicadores mensais - versão simplificada
  const indicadoresMensais = useMemo((): IndicadorMensal[] => {
    const meses = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];

    try {
      return meses.map((nome, index) => {
        const mes = index + 1;
        const despesa = (despesasMensais || []).find(d => d && d.mes === mes);
        // ✅ CORRIGIDO: Só buscar faturamento se há planilhas ativas
        const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
          p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
          p.projetoInicioMes && p.projetoInicioMes > 0
        );
        
        const faturamento = planilhasAtivas.length > 0 
          ? ((faturamentoMensal || []).find(f => f && f.mes === mes))
          : null;
        // Fallback: se não houver despesa lançada, usar custoTotalPorMes
        const despesaValor = (despesa && despesa.valor > 0) ? despesa.valor : (custoTotalPorMes?.[mes] || 0);
        const faturamentoValor = faturamento?.valor || 0;
        
        const diferenca = faturamentoValor - despesaValor;
        const margem = faturamentoValor > 0 ? (diferenca / faturamentoValor) * 100 : 0;
        const mesesComDespesas = (despesasMensais || []).filter(d => d && d.valor > 0).length;

        // Calcular o ano real baseado no projeto
        const anoInicioProjeto = planilhasAtivas[0]?.projetoInicioAno || new Date().getFullYear();
        const inicioProjetoMes = planilhasAtivas[0]?.projetoInicioMes || 1;
        const duracaoProjeto = planilhasAtivas[0]?.projetoDuracaoMeses || 12;
        
        // Calcular em que ano este mês está no contexto do projeto
        let anoDoMes = anoInicioProjeto;
        if (planilhasAtivas.length > 0) {
          // Calcular o mês absoluto do projeto
          const mesAbsoluto = inicioProjetoMes + (mes - inicioProjetoMes);
          if (mesAbsoluto > 12) {
            anoDoMes = anoInicioProjeto + Math.floor((mesAbsoluto - 1) / 12);
          } else if (mes < inicioProjetoMes) {
            anoDoMes = anoInicioProjeto + 1;
          }
        }
        
        const nomeComAno = `${nome} ${anoDoMes}`;

        return {
          mes,
          nome: nomeComAno,
          ftes: (ftesPorMes?.[mes] !== undefined ? ftesPorMes[mes] : totalFTEs) || 0,
          perfis: (perfisAtivosPorMes?.[mes] !== undefined ? perfisAtivosPorMes[mes] : perfisAtivos) || 0,
          custoMedio: custoMedioPorFTE || 0,
          custoTotal: (custoTotalPorMes?.[mes] !== undefined ? custoTotalPorMes[mes] : custoTotalGeral) || 0,
          valorContrato: faturamentoValor,
          faturamento: faturamentoValor, // Adicionado para os novos cards
          lucro: lucroTotal || 0,
          despesas: despesaValor,
          diferenca,
          margem,
          mesesComDespesas,
          valorVenda: (valorVendaPorMes?.[mes] !== undefined ? valorVendaPorMes[mes] : 0) || 0
        };
      });
    } catch (error) {
      console.error('Erro ao calcular indicadores mensais:', error);
      return [];
    }
  }, [totalFTEs, perfisAtivos, custoMedioPorFTE, custoTotalGeral, lucroTotal, despesasMensais, faturamentoMensal, planilhasInternas, valorVendaPorMes]);

  // ✅ CORRIGIDO: Calcular indicadorAtual com ano correto
  const indicadorAtual = useMemo(() => {
    const indicadorBase = indicadoresMensais[mesAtual - 1] || {
    mes: mesAtual,
    nome: `${['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'][mesAtual - 1]} ${new Date().getFullYear()}`,
    ftes: 0,
    perfis: 0,
    custoMedio: 0,
    custoTotal: 0,
    valorContrato: 0,
    faturamento: 0,
    lucro: 0,
    despesas: 0,
    diferenca: 0,
    margem: 0,
    mesesComDespesas: 0,
    valorVenda: 0
  };
    
    // Se temos anoReferencia, recalcular o nome com o ano correto
    if (anoReferencia) {
      const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
      const nomeComAnoCorreto = `${MESES[mesAtual - 1]} ${anoReferencia}`;
      
      console.log(`✅ TimelineExecutivo: Corrigindo nome do indicador - "${indicadorBase.nome}" → "${nomeComAnoCorreto}"`);
      
      return {
        ...indicadorBase,
        nome: nomeComAnoCorreto
      };
    }
    
    return indicadorBase;
  }, [indicadoresMensais, mesAtual, anoReferencia]);

  // Coerência com Análise Anual: usar base sem Lucro/Ajustes no mês selecionado
  // Acompanhamento Mensal: usar despesas reais quando disponíveis, senão usar Base sem Lucro/Ajustes
  const despesaCalculadaMes = (custoTotalPorMes?.[mesAtual] || 0);
  const despesaBaseMes = (custoBasePorMes?.[mesAtual] ?? despesaCalculadaMes);
  
  // Calcular período do projeto para o card baseado nas planilhas ativas
  const planilhasAtivasCard = Object.values(planilhasInternas || {});
  const planilhaComPeriodoCard = planilhasAtivasCard.find(p => 
    p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
    p.projetoInicioMes && p.projetoInicioMes > 0
  );
  const duracaoProjetoCard = planilhaComPeriodoCard?.projetoDuracaoMeses ?? 12;
  const inicioProjetoCard = planilhaComPeriodoCard?.projetoInicioMes ?? 1;
  
  // Função auxiliar para verificar se um mês está dentro do cronograma do projeto
  const verificarMesDentroDoPeriodo = (mes: number): boolean => {
    if (!planilhaComPeriodoCard) return mes >= inicioProjetoCard && mes <= 12;
    
    // Para projetos multi-anuais, verificar se o mês aparece em algum ponto do cronograma
    for (let i = 0; i < duracaoProjetoCard; i++) {
      const mesAbsoluto = inicioProjetoCard + i;
      const mesCalculado = ((mesAbsoluto - 1) % 12) + 1;
      if (mesCalculado === mes) {
        return true;
      }
    }
    return false;
  };

  // Verificar se o mês atual está dentro do cronograma do projeto
  const mesDentroDoPeriodoCard = verificarMesDentroDoPeriodo(mesAtual);
  
  // Verificar se há despesa real (manual) para o mês atual
  const despesaRealMes = (despesasMensais || []).find(d => d && d.mes === mesAtual);
  
  // Só é "despesa real" se o usuário alterou manualmente (valor diferente do calculado)
  const isDespesaReal = despesaRealMes && despesaRealMes.valor > 0 && despesaRealMes.valor !== despesaBaseMes;
  
  // Se o mês está fora do período do projeto, usar 0
  const despesaFinalMes = mesDentroDoPeriodoCard 
    ? (isDespesaReal ? despesaRealMes.valor : despesaBaseMes)
    : 0;
  
  // Debug: Log do tipo de despesa sendo usada
  if (!mesDentroDoPeriodoCard) {
    console.log(`💰 TimelineExecutivo: Mês ${mesAtual} - FORA DO PERÍODO DO PROJETO, usando 0`);
  } else if (isDespesaReal) {
    console.log(`💰 TimelineExecutivo: Mês ${mesAtual} - Usando DESPESA REAL (manual): R$ ${despesaRealMes.valor.toFixed(2)} vs Calculada: R$ ${despesaBaseMes.toFixed(2)}`);
  } else {
    console.log(`💰 TimelineExecutivo: Mês ${mesAtual} - Usando DESPESA CALCULADA: R$ ${despesaBaseMes.toFixed(2)}`);
  }
  
  const excluidoMes = Math.max(despesaCalculadaMes - despesaBaseMes, 0);
  const lucroMes = lucroPorMes?.[mesAtual] || 0;
  const ajustesMes = ajustesPorMes?.[mesAtual] || 0;
  const diferencaBaseMes = (indicadorAtual.valorContrato || 0) - despesaFinalMes;
  const margemBaseMes = (indicadorAtual.valorContrato || 0) > 0 ? (diferencaBaseMes / (indicadorAtual.valorContrato || 0)) * 100 : 0;
  // Total de despesas considerando fallback e período do projeto
  const totalDespesas = (() => {
    // Obter duração real do projeto
    const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
      p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
      p.projetoInicioMes && p.projetoInicioMes > 0
    );
    
    if (planilhasAtivas.length === 0) {
      // Fallback: usar 12 meses se não há configuração
      return Array.from({ length: 12 }).reduce((acc: number, _, idx) => {
        const mes = idx + 1;
        const d = (despesasMensais || []).find(x => x && x.mes === mes);
        const valor = (d && typeof d.valor === 'number' && d.valor > 0) ? d.valor : (custoTotalPorMes?.[mes] || 0);
        return acc + (typeof valor === 'number' ? valor : 0);
      }, 0);
    }
    
    const planilha = planilhasAtivas[0];
    const inicioProjetoMes = planilha.projetoInicioMes!;
    const duracaoProjeto = planilha.projetoDuracaoMeses!;
    
    console.log(`📊 TimelineExecutivo: Calculando totalDespesas para projeto de ${duracaoProjeto} meses`);
    
    // Iterar por todos os meses do projeto usando mesAbsoluto
    let total = 0;
    for (let i = 0; i < duracaoProjeto; i++) {
      const mesAbsoluto = inicioProjetoMes + i;
      const mesCalendario = ((mesAbsoluto - 1) % 12) + 1;
      
      // ✅ CORRIGIDO: Buscar despesa APENAS na timeline de despesas
      const despesa = (despesasMensais || []).find(d => {
        // Prioridade 1: mesAbsoluto exato
        if (d.mesAbsoluto === mesAbsoluto) return true;
        
        // Fallback: comparar mes+ano quando mesAbsoluto não existe
        if (!d.mesAbsoluto && d.mes === mesCalendario) {
          // Verificar se o nome da despesa contém o ano correto
          const anoNoNome = d.nome?.match(/\d{4}/)?.[0];
          const anoAtualProjeto = planilha.projetoInicioAno! + Math.floor((mesAbsoluto - inicioProjetoMes) / 12);
          return anoNoNome ? parseInt(anoNoNome) === anoAtualProjeto : true;
        }
        
        return false;
      });
      
      // ✅ CORRIGIDO: Usar APENAS valores da timeline de despesas (sem fallback)
      const valor = (despesa && typeof despesa.valor === 'number') ? despesa.valor : 0;
      
      total += (typeof valor === 'number' ? valor : 0);
      
      console.log(`  ├─ Mês ${i + 1}/${duracaoProjeto}: mesAbsoluto ${mesAbsoluto}, mesCalendario ${mesCalendario}, despesa: ${despesa ? `ENCONTRADA valor=R$ ${valor.toFixed(2)}` : 'NÃO ENCONTRADA'}`);
    }
    
    console.log(`📊 TimelineExecutivo: Total de despesas calculado APENAS com valores da timeline: R$ ${total.toFixed(2)}`);
    return total;
  })() as number;
  const totalFaturamento = (() => {
    // Obter duração real do projeto
    const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
      p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
      p.projetoInicioMes && p.projetoInicioMes > 0
    );
    
    if (planilhasAtivas.length === 0) {
      // Fallback: usar lógica simples se não há configuração
      return (faturamentoMensal || []).reduce((total: number, f) => {
        const valorFaturamento = typeof f.valor === 'number' ? f.valor : 0;
        return total + valorFaturamento;
      }, 0);
    }
    
    const planilha = planilhasAtivas[0];
    const inicioProjetoMes = planilha.projetoInicioMes!;
    const duracaoProjeto = planilha.projetoDuracaoMeses!;
    
    console.log(`📊 TimelineExecutivo: Calculando totalFaturamento para projeto de ${duracaoProjeto} meses`);
    
    // Iterar por todos os meses do projeto usando mesAbsoluto
    let total = 0;
    for (let i = 0; i < duracaoProjeto; i++) {
      const mesAbsoluto = inicioProjetoMes + i;
      const mesCalendario = ((mesAbsoluto - 1) % 12) + 1;
      
      // ✅ CORRIGIDO: Usar o mesmo critério das despesas - buscar por mesAbsoluto primeiro, depois por mês tradicional
      const faturamento = (faturamentoMensal || []).find(f => 
        f.mesAbsoluto === mesAbsoluto || f.mes === mesCalendario
      );
      
      // ✅ CORRIGIDO: Usar o mesmo critério das despesas - priorizar valor registrado, com fallback para valor calculado
      const valor = (faturamento && typeof faturamento.valor === 'number' && faturamento.valor > 0) 
        ? faturamento.valor 
        : (valorVendaPorMes?.[mesCalendario] || 0);
      
      total += (typeof valor === 'number' ? valor : 0);
      
      console.log(`  ├─ Mês ${i + 1}/${duracaoProjeto}: mesAbsoluto ${mesAbsoluto}, mesCalendario ${mesCalendario}, valor: R$ ${valor.toFixed(2)}`);
    }
    
    console.log(`📊 TimelineExecutivo: Total de faturamento calculado: R$ ${total.toFixed(2)}`);
    return total;
  })() as number;
  const mesesComDespesas = (despesasMensais || []).filter(d => {
    const dentroDoPeriodo = verificarMesDentroDoPeriodo(d.mes);
    return d.valor > 0 && dentroDoPeriodo;
  }).length;
  const mesesComFaturamento = (faturamentoMensal || []).filter(f => {
    const dentroDoPeriodo = verificarMesDentroDoPeriodo(f.mes);
    const valorFaturamento = typeof f.valor === 'number' ? f.valor : 0;
    return valorFaturamento > 0 && dentroDoPeriodo;
  }).length;
  const diferencaGeral = Number(totalFaturamento || 0) - Number(totalDespesas || 0);
  const margemGeral = totalFaturamento > 0 ? (diferencaGeral / totalFaturamento) * 100 : 0;

  const navegarMes = (direcao: 'anterior' | 'proximo') => {
    // ✅ CORRIGIDO: Navegar usando mesAbsoluto para projetos multi-anuais
    const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
      p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
      p.projetoInicioMes && p.projetoInicioMes > 0
    );
    
    if (planilhasAtivas.length === 0) {
      // Fallback: lógica simples
    const novo = (() => {
      if (direcao === 'anterior') return mesAtual > 1 ? mesAtual - 1 : 12;
      return mesAtual < 12 ? mesAtual + 1 : 1;
    })();
    if (onChangeMes) onChangeMes(novo);
    else setMesAtualState(novo);
      return;
    }
    
    const planilha = planilhasAtivas[0];
    const inicioProjetoMes = planilha.projetoInicioMes!;
    const inicioProjetoAno = planilha.projetoInicioAno || new Date().getFullYear();
    const duracaoProjeto = planilha.projetoDuracaoMeses!;
    
    // Calcular mesAbsoluto atual
    const mesAbsolutoAtual = calcularMesAbsolutoAtual(mesAtual);
    
    // Calcular próximo ou anterior mesAbsoluto
    let novoMesAbsoluto: number;
    if (direcao === 'anterior') {
      novoMesAbsoluto = mesAbsolutoAtual - 1;
      // Se ficar antes do início, voltar para o último mês do projeto
      if (novoMesAbsoluto < inicioProjetoMes) {
        novoMesAbsoluto = inicioProjetoMes + duracaoProjeto - 1;
      }
    } else {
      novoMesAbsoluto = mesAbsolutoAtual + 1;
      // Se ultrapassar o final, voltar para o primeiro mês
      const ultimoMesAbsoluto = inicioProjetoMes + duracaoProjeto - 1;
      if (novoMesAbsoluto > ultimoMesAbsoluto) {
        novoMesAbsoluto = inicioProjetoMes;
      }
    }
    
    // Converter mesAbsoluto para mes (1-12)
    const novoMes = ((novoMesAbsoluto - 1) % 12) + 1;
    
    console.log(`🔄 TimelineExecutivo: Navegando ${direcao} - mesAbsoluto ${mesAbsolutoAtual} → ${novoMesAbsoluto} (mês ${novoMes})`);
    
    if (onChangeMes) onChangeMes(novoMesAbsoluto);
    else setMesAtualState(novoMes);
  };

  const getStatusColor = (valor: number, tipo: 'margem' | 'diferenca') => {
    if (tipo === 'margem') {
      if (valor >= 15) return 'text-green-600';
      if (valor >= 5) return 'text-yellow-600';
      return 'text-red-600';
    } else {
      if (valor > 0) return 'text-green-600';
      if (valor === 0) return 'text-yellow-600';
      return 'text-red-600';
    }
  };

  const getStatusBadge = (valor: number, tipo: 'margem' | 'diferenca') => {
    if (tipo === 'margem') {
      if (valor >= 15) return 'bg-green-100 text-green-800';
      if (valor >= 5) return 'bg-yellow-100 text-yellow-800';
      return 'bg-red-100 text-red-800';
    } else {
      if (valor > 0) return 'bg-green-100 text-green-800';
      if (valor === 0) return 'bg-yellow-100 text-yellow-800';
      return 'bg-red-100 text-red-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header com controles */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Resumo Executivo</h2>
            <p className="text-muted-foreground">
              Acompanhamento mensal - <span className="font-bold">{indicadorAtual.nome}</span>
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setResumoExecutivoColapsado(v => !v)}
            className="p-1 h-auto hover:bg-muted/50"
          >
            {resumoExecutivoColapsado ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={onAbrirFaturamento}
            className="flex items-center gap-2"
          >
            <DollarSign className="h-4 w-4" />
            Gerenciar Faturamento
          </Button>
          <Button
            variant="outline"
            onClick={onAbrirTimeline}
            className="flex items-center gap-2"
          >
            <Calendar className="h-4 w-4" />
            Gerenciar Despesas
          </Button>
          {onAbrirOutrasDespesas && (
            <Button
              variant="secondary"
              onClick={onAbrirOutrasDespesas}
              className="flex items-center gap-2"
            >
              <Calculator className="h-4 w-4" />
              Resumo Geral
            </Button>
          )}
        </div>
      </div>

      {/* Timeline Mensal */}
      {!resumoExecutivoColapsado && (
      <div className="space-y-6">
        {/* Navegação do Mês */}
        <Card className="shadow-professional">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                <span>Acompanhamento Mensal - </span>
                <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded border border-yellow-200">
                  {indicadorAtual.nome}
                </span>
                {/* Flag de comentários - apenas se há comentários no mês atual */}
                {(() => {
                  // Verificação inline para garantir tempo real
                  const mesAbsolutoAtual = calcularMesAbsolutoAtual(mesAtual);
                  
                  // ✅ Helper para verificar se é comentário manual
                  const ehComentarioManual = (obs?: string): boolean => {
                    if (!obs || !obs.trim()) return false;
                    return !obs.includes('Gerado automaticamente') && !obs.includes('Gerada automaticamente');
                  };
                  
                  // Busca mais flexível - tentar múltiplas estratégias
                  const despesaEncontrada = despesasMensais?.find(d => {
                    // Estratégia 1: mesAbsoluto exato
                    if (d.mesAbsoluto && d.mesAbsoluto === mesAbsolutoAtual) return true;
                    // Estratégia 2: mês tradicional
                    if (d.mes === mesAtual) return true;
                    // Estratégia 3: buscar por nome do mês (fallback)
                    if (d.nome && d.nome.toLowerCase().includes(['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][mesAtual-1].toLowerCase())) return true;
                    return false;
                  });
                  const despesaComComentario = ehComentarioManual(despesaEncontrada?.observacoes);
                  
                  const faturamentoEncontrado = faturamentoMensal?.find(f => {
                    // Estratégia 1: mesAbsoluto exato
                    if (f.mesAbsoluto && f.mesAbsoluto === mesAbsolutoAtual) return true;
                    // Estratégia 2: mês tradicional
                    if (f.mes === mesAtual) return true;
                    // Estratégia 3: buscar por nome do mês (fallback)
                    if (f.nome && f.nome.toLowerCase().includes(['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][mesAtual-1].toLowerCase())) return true;
                    return false;
                  });
                  const faturamentoComComentario = ehComentarioManual(faturamentoEncontrado?.observacoes);
                  
                  const temComentariosInline = !!(despesaComComentario || faturamentoComComentario);
                  
                  console.log(`🎯 Verificação inline - Mês ${mesAtual}:`, {
                    mesAbsolutoAtual,
                    despesaComComentario: !!despesaComComentario,
                    faturamentoComComentario: !!faturamentoComComentario,
                    temComentariosInline,
                    temComentarios,
                    temComentariosNoMesAtual,
                    nomeDoMesBuscado: ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][mesAtual-1]
                  });
                  
                  // Log específico dos registros encontrados
                  if (faturamentoMensal?.length > 0) {
                    const faturamentoEncontrado = faturamentoMensal.find(f => {
                      if (f.mesAbsoluto && f.mesAbsoluto === mesAbsolutoAtual) return true;
                      if (f.mes === mesAtual) return true;
                      if (f.nome && f.nome.toLowerCase().includes(['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][mesAtual-1].toLowerCase())) return true;
                      return false;
                    });
                    console.log(`🔍 Faturamento encontrado para mês ${mesAtual}:`, faturamentoEncontrado || 'Nenhum');
                  
                  // Log DETALHADO do que foi encontrado
                  if (faturamentoEncontrado) {
                    console.log(`🔍 DETALHES do faturamento encontrado:`, {
                      nome: faturamentoEncontrado.nome,
                      mes: faturamentoEncontrado.mes,
                      mesAbsoluto: faturamentoEncontrado.mesAbsoluto,
                      observacoes: faturamentoEncontrado.observacoes,
                      temObservacoes: !!(faturamentoEncontrado.observacoes && faturamentoEncontrado.observacoes.trim())
                    });
                  }
                  }
                  
                  return temComentariosInline || temComentarios || temComentariosNoMesAtual;
                })() && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setModalComentariosAberto(true)}
                    className="h-8 w-8 p-0 bg-orange-100 hover:bg-orange-200 border border-orange-300 rounded-full"
                    title={`Ver comentários (${comentarios.length > 0 ? comentarios.length : 'disponíveis'})`}
                  >
                    <MessageSquare className="h-4 w-4 text-orange-600" />
                  </Button>
                )}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navegarMes('anterior')}
                  className="flex items-center gap-1"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Anterior
                </Button>
                
                {/* ✨ NOVO: Seletor de mês dropdown */}
                <select
                  aria-label="Selecionar mês"
                  className="flex h-9 rounded-md border-2 border-yellow-300 bg-yellow-50 dark:bg-yellow-900/20 px-3 py-1 text-sm font-medium text-yellow-900 dark:text-yellow-100 hover:bg-yellow-100 dark:hover:bg-yellow-900/30 transition-colors cursor-pointer"
                  value={(() => {
                    // ✅ CORRIGIDO: Calcular mesAbsoluto atual usando mes + ano
                    const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
                      p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
                      p.projetoInicioMes && p.projetoInicioMes > 0
                    );
                    
                    if (planilhasAtivas.length === 0) return mesAtual;
                    
                    const planilha = planilhasAtivas[0];
                    const inicioProjetoMes = planilha.projetoInicioMes!;
                    const inicioProjetoAno = planilha.projetoInicioAno || new Date().getFullYear();
                    const duracaoProjeto = planilha.projetoDuracaoMeses!;
                    
                    console.log(`🔍 TimelineExecutivo SELECT: Calculando value - mesAtual: ${mesAtual}, anoReferencia: ${anoReferencia}`);
                    
                    // Gerar lista de meses e encontrar o que corresponde a mes + ano
                    const ocorrencias = [];
                    for (let i = 0; i < duracaoProjeto; i++) {
                      const mesAbs = inicioProjetoMes + i;
                      const mes = ((mesAbs - 1) % 12) + 1;
                      const ano = inicioProjetoAno + Math.floor((mesAbs - 1) / 12);
                      
                      if (mes === mesAtual) {
                        ocorrencias.push({ mesAbs, mes, ano });
                      }
                    }
                    
                    console.log(`🔍 TimelineExecutivo SELECT: Ocorrências encontradas:`, ocorrencias);
                    
                    // PRIORIDADE 1: Match exato com mes + ano
                    if (anoReferencia) {
                      const matchExato = ocorrencias.find(o => o.ano === anoReferencia);
                      if (matchExato) {
                        console.log(`✅ TimelineExecutivo SELECT: Match exato encontrado: mesAbsoluto ${matchExato.mesAbs} (${mesAtual}/${anoReferencia})`);
                        return matchExato.mesAbs;
                      }
                    }
                    
                    // PRIORIDADE 2: Usar primeira ocorrência
                    if (ocorrencias.length > 0) {
                      console.log(`⚠️ TimelineExecutivo SELECT: Usando primeira ocorrência: mesAbsoluto ${ocorrencias[0].mesAbs} (${ocorrencias[0].mes}/${ocorrencias[0].ano})`);
                      return ocorrencias[0].mesAbs;
                    }
                    
                    // Fallback
                    console.log(`⚠️ TimelineExecutivo SELECT: Fallback - usando mesAtual: ${mesAtual}`);
                    return mesAtual;
                  })()}
                  onChange={(e) => {
                    const mesAbsolutoSelecionado = parseInt(e.target.value);
                    
                    const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
                      p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
                      p.projetoInicioMes && p.projetoInicioMes > 0
                    );
                    
                    if (planilhasAtivas.length === 0) {
                      if (onChangeMes) onChangeMes(mesAbsolutoSelecionado);
                      return;
                    }
                    
                    const planilha = planilhasAtivas[0];
                    const inicioProjetoMes = planilha.projetoInicioMes!;
                    
                    // Converter mesAbsoluto para mes (1-12)
                    const novoMes = ((mesAbsolutoSelecionado - 1) % 12) + 1;
                    
                    console.log(`📅 TimelineExecutivo: Seletor mudou para mesAbsoluto ${mesAbsolutoSelecionado} (mês ${novoMes})`);
                    
                    if (onChangeMes) onChangeMes(mesAbsolutoSelecionado);
                    else setMesAtualState(novoMes);
                  }}
                >
                  {(() => {
                    // Gerar opções de meses do projeto
                    const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
                      p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
                      p.projetoInicioMes && p.projetoInicioMes > 0
                    );
                    
                    if (planilhasAtivas.length === 0) {
                      // Fallback: meses padrão
                      const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
                      return MESES.map((nome, idx) => (
                        <option key={idx + 1} value={idx + 1}>
                          {nome}
                        </option>
                      ));
                    }
                    
                    const planilha = planilhasAtivas[0];
                    const inicioProjetoMes = planilha.projetoInicioMes!;
                    const inicioProjetoAno = planilha.projetoInicioAno || new Date().getFullYear();
                    const duracaoProjeto = planilha.projetoDuracaoMeses!;
                    const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
                    
                    const opcoes = [];
                    for (let i = 0; i < duracaoProjeto; i++) {
                      const mesAbs = inicioProjetoMes + i;
                      const mes = ((mesAbs - 1) % 12) + 1;
                      const ano = inicioProjetoAno + Math.floor((mesAbs - 1) / 12);
                      const hoje = new Date();
                      const isPrevisto = ano > hoje.getFullYear() || (ano === hoje.getFullYear() && mes > (hoje.getMonth() + 1));
                      
                      opcoes.push(
                        <option key={`${mes}-${ano}-${i}`} value={mesAbs}>
                          {MESES[mes - 1]} {ano}{isPrevisto ? ' — Previsto' : ''}
                        </option>
                      );
                    }
                    
                    return opcoes;
                  })()}
                </select>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navegarMes('proximo')}
                  className="flex items-center gap-1"
                >
                  Próximo
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              {/* Indicadores do Mês */}
              <div className="text-center">
                <p className="text-sm text-muted-foreground">FTEs</p>
                <p className="text-2xl font-bold text-blue-600">{indicadorAtual.ftes.toFixed(1)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Perfis Ativos</p>
                <p className="text-2xl font-bold text-green-600">{indicadorAtual.perfis}</p>
                {perfisAtivosLista && perfisAtivosLista.length > 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    ✅ {perfisAtivosLista.length} perfil(is) incluído(s)
                  </p>
                )}
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Custo Total</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(despesaFinalMes)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {isDespesaReal ? 'Despesa Real' : 'Base (sem Lucro/Ajustes)'}
                </p>
                {excluidoMes > 0 && !isDespesaReal && (
                  <p className="text-[11px] text-muted-foreground">Excluídos: {formatCurrency(excluidoMes)}</p>
                )}
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Faturamento</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(indicadorAtual.valorContrato)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Valor de Venda</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(indicadorAtual.valorVenda)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card de Faturamento Não Configurado - Padrão discreto como os outros */}
        {deveExibirCardFaturamento && (
          <Card className="border-l-4 border-l-red-500 shadow-professional">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Faturamento</p>
                  <p className="text-2xl font-bold text-red-600">R$ 0,00</p>
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <span>⚠️</span>
                    Não configurado
                  </p>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <DollarSign className="h-8 w-8 text-red-500" />
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={onAbrirFaturamento}
                    className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 p-1 h-auto"
                  >
                    Configurar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Card de Faturamento Configurado - Padrão igual aos outros cards */}
        {!deveExibirCardFaturamento && indicadorAtual.faturamento > 0 && (
          <Card className="border-l-4 border-l-blue-500 shadow-professional">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Faturamento</p>
                  <p className="text-2xl font-bold text-blue-600">{formatCurrency(indicadorAtual.faturamento)}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Timeline configurada
                  </p>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <DollarSign className="h-8 w-8 text-blue-500" />
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={onAbrirFaturamento}
                    className="text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50 p-1 h-auto"
                  >
                    Editar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Análise Financeira do Mês */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Despesas do Mês */}
          <Card className="border-l-4 border-l-orange-500 shadow-professional">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Despesas do Mês</p>
                  <p className="text-2xl font-bold text-orange-600">{formatCurrency(despesaFinalMes)}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {isDespesaReal ? 'Despesa Real' : (despesaBaseMes > 0 ? 'Base (sem Lucro/Ajustes)' : 'Sem despesas')}
                  </p>
                  {excluidoMes > 0 && !isDespesaReal && (
                    <p className="text-[11px] text-muted-foreground">Excluídos: {formatCurrency(excluidoMes)} • Lucro: {formatCurrency(lucroMes)} • Ajustes: {formatCurrency(ajustesMes)}</p>
                  )}
                </div>
                <Minus className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>

          {/* Diferença do Mês */}
          <Card className="border-l-4 border-l-green-500 shadow-professional">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Diferença</p>
                  <p className={`text-2xl font-bold ${getStatusColor(diferencaBaseMes, 'diferenca')}`}>{formatCurrency(diferencaBaseMes)}</p>
                  <Badge className={`text-xs mt-1 ${getStatusBadge(diferencaBaseMes, 'diferenca')}`}>
                    {diferencaBaseMes > 0 ? 'Saldo positivo' : diferencaBaseMes === 0 ? 'Equilibrado' : 'Saldo negativo'}
                  </Badge>
                </div>
                <Plus className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          {/* Margem do Mês */}
          <Card className="border-l-4 border-l-orange-500 shadow-professional">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Margem do Mês</p>
                  <p className={`text-2xl font-bold ${getStatusColor(margemBaseMes, 'margem')}`}>{formatPercent(margemBaseMes)}</p>
                  <p className="text-xs text-muted-foreground mt-1">Após despesas</p>
                </div>
                <Target className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>

          {/* Status Geral */}
          <Card className="border-l-4 border-l-purple-500 shadow-professional">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Meses Ativos</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {mesesComDespesas}/12
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Com despesas registradas
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Resumo Geral Financeiro */}
        <Card className="shadow-professional">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                {(() => {
                  const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
                    p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
                    p.projetoInicioMes && p.projetoInicioMes > 0
                  );
                  if (planilhasAtivas.length > 0) {
                    const duracaoMeses = planilhasAtivas[0]?.projetoDuracaoMeses || 12;
                    const anoInicio = planilhasAtivas[0]?.projetoInicioAno || new Date().getFullYear();
                    const mesInicio = planilhasAtivas[0]?.projetoInicioMes || 1;
                    
                    // Calcular o mês absoluto de fim do projeto
                    const mesAbsolutoFim = mesInicio + duracaoMeses - 1;
                    const anoFim = anoInicio + Math.floor((mesAbsolutoFim - 1) / 12);
                    
                    if (duracaoMeses <= 12) {
                      return `Análise Financeira do Projeto (${duracaoMeses} meses)`;
                    } else if (anoInicio === anoFim) {
                      return `Análise Financeira Anual (${anoInicio})`;
                    } else {
                      return `Análise Financeira Multi-Anual (${anoInicio}-${anoFim})`;
                    }
                  }
                  return 'Análise Financeira Anual';
                })()}
              </CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setAnaliseAnualColapsado(v => !v)}
                  className="p-1 h-auto hover:bg-muted/50"
                >
                  {analiseAnualColapsado ? (
                    <ChevronRight className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </CardHeader>
          {!analiseAnualColapsado && (
          <CardContent className="space-y-6">
            {/* 1. Resumo Executivo do Projeto - Versão Completamente Nova */}
            <div className="bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50 dark:from-slate-900 dark:via-blue-900/20 dark:to-emerald-900/20 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-lg">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                  <Target className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-800 dark:text-slate-200">Resumo Executivo do Projeto</h4>
                  <div className="text-sm text-slate-600 dark:text-slate-400">
                    {(() => {
                      const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
                        p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
                        p.projetoInicioMes && p.projetoInicioMes > 0
                      );
                      if (planilhasAtivas.length > 0) {
                        const anoInicio = planilhasAtivas[0]?.projetoInicioAno || new Date().getFullYear();
                        const mesInicio = planilhasAtivas[0]?.projetoInicioMes || 1;
                        const duracaoMeses = planilhasAtivas[0]?.projetoDuracaoMeses || 12;
                        
                        const mesAbsolutoFinal = mesInicio + duracaoMeses - 1;
                        const anoFim = anoInicio + Math.floor((mesAbsolutoFinal - 1) / 12);
                        const mesFinal = ((mesAbsolutoFinal - 1) % 12) + 1;
                        
                        const meses = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
                        
                        return anoInicio === anoFim ? 
                          `${anoInicio} (${meses[mesInicio-1]} - ${meses[mesFinal-1]})` :
                          `${anoInicio}-${anoFim} (${meses[mesInicio-1]}/${anoInicio} - ${meses[mesFinal-1]}/${anoFim})`;
                      }
                      return 'Período não definido';
                    })()}
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 text-center border border-blue-200 dark:border-blue-700 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-center mb-2">
                    <TrendingUp className="h-4 w-4 text-blue-600 mr-1" />
                    <span className="text-xs font-medium text-blue-700 dark:text-blue-300">Receita Total</span>
                  </div>
                  <p className="text-xl font-bold text-blue-600 dark:text-blue-400">{formatCurrency(totalFaturamentoReal + totalFaturamentoPrevisto)}</p>
                  <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                    {(() => {
                      const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
                        p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0
                      );
                      const duracaoMeses = planilhasAtivas[0]?.projetoDuracaoMeses || 12;
                      return `${duracaoMeses} meses de projeto`;
                    })()}
                  </p>
                </div>
                
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 text-center border border-orange-200 dark:border-orange-700 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-center mb-2">
                    <Minus className="h-4 w-4 text-orange-600 mr-1" />
                    <span className="text-xs font-medium text-orange-700 dark:text-orange-300">Custo Total</span>
                  </div>
                  <p className="text-xl font-bold text-orange-600 dark:text-orange-400">{formatCurrency(totalDespesas)}</p>
                  <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">Timeline de Despesas</p>
                </div>
                
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 text-center border border-emerald-200 dark:border-emerald-700 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-center mb-2">
                    <DollarSign className="h-4 w-4 text-emerald-600 mr-1" />
                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Lucro Planejado</span>
                  </div>
                  <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(totalLucroReal + totalLucroPrev)}</p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">Margem configurada</p>
                </div>
                
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 text-center border border-purple-200 dark:border-purple-700 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-center mb-2">
                    <Calculator className="h-4 w-4 text-purple-600 mr-1" />
                    <span className="text-xs font-medium text-purple-700 dark:text-purple-300">Resultado Líquido</span>
                  </div>
                  <p className={`text-xl font-bold ${diferencaGeral >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                    {formatCurrency(diferencaGeral)}
                  </p>
                  <p className={`text-xs mt-1 ${diferencaGeral >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                    {diferencaGeral > 0 ? 'Lucro' : 'Prejuízo'}
                  </p>
                </div>
                
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 text-center border border-indigo-200 dark:border-indigo-700 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-center mb-2">
                    <BarChart3 className="h-4 w-4 text-indigo-600 mr-1" />
                    <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300">Margem Geral</span>
                  </div>
                  <p className={`text-xl font-bold ${margemGeral >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                    {formatPercent(margemGeral)}
                  </p>
                  <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-1">ROI do Projeto</p>
                </div>
              </div>
            </div>

            {/* 2. Cards de Performance - Versão Completamente Nova */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Card Realizado */}
              <Card className="border-l-4 border-l-emerald-500 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base flex items-center gap-3 text-emerald-700 dark:text-emerald-300">
                    <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                      <CheckCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-semibold">Período Realizado</div>
                      <div className="text-xs font-normal text-muted-foreground">
                        {(() => {
                          // ✅ CORRIGIDO: Período realizado dinâmico baseado no projeto e data atual
                          const meses = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
                          
                          const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
                            p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
                            p.projetoInicioMes && p.projetoInicioMes > 0
                          );
                          
                          if (planilhasAtivas.length === 0) {
                            return 'Nenhum projeto configurado';
                          }
                          
                          const planilha = planilhasAtivas[0];
                          const mesInicio = planilha.projetoInicioMes!;
                          const anoInicio = planilha.projetoInicioAno || new Date().getFullYear();
                          
                          // Último mês realizado = mês ANTERIOR ao atual (último mês fechado)
                          const hoje = new Date();
                          const mesAtual = hoje.getMonth() + 1; // 1-12 (mês atual)
                          const anoAtual = hoje.getFullYear();
                          
                          // Calcular mês anterior (último fechado)
                          let mesUltimo = mesAtual - 1;
                          let anoUltimo = anoAtual;
                          
                          // Se janeiro, voltar para dezembro do ano anterior
                          if (mesUltimo < 1) {
                            mesUltimo = 12; // Dezembro
                            anoUltimo--;
                          }
                          
                          // ✅ CORRIGIDO: Verificar se HÁ MESES REALIZADOS (passado)
                          // Projeto iniciou E já passou do mês de início
                          const projetoJaIniciou = (anoUltimo > anoInicio) || 
                            (anoUltimo === anoInicio && mesUltimo >= mesInicio);
                          
                          if (!projetoJaIniciou) {
                            return 'Projeto não iniciado';
                          }
                          
                          return `${meses[mesInicio - 1]} ${anoInicio} a ${meses[mesUltimo]} ${anoUltimo}`;
                        })()}
                      </div>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Métricas Principais */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-xl p-4 text-center border border-emerald-200 dark:border-emerald-700">
                      <div className="flex items-center justify-center mb-2">
                        <TrendingUp className="h-4 w-4 text-emerald-600 mr-1" />
                        <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Faturamento</span>
                      </div>
                      <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-200">{formatCurrency(totalFaturamentoReal)}</p>
                    </div>
                    <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 rounded-xl p-4 text-center border border-red-200 dark:border-red-700">
                      <div className="flex items-center justify-center mb-2">
                        <Minus className="h-4 w-4 text-red-600 mr-1" />
                        <span className="text-xs font-medium text-red-700 dark:text-red-300">Despesas</span>
                      </div>
                      <p className="text-2xl font-bold text-red-700 dark:text-red-200">{formatCurrency(totalDespesasReais)}</p>
                    </div>
                  </div>
                  
                  {/* Resultado e Margem */}
                  <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-700 rounded-xl p-4 border border-slate-200 dark:border-slate-600">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground mb-1">Resultado Líquido</p>
                        <p className={`text-lg font-bold ${diferencaReal >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                          {formatCurrency(diferencaReal)}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground mb-1">Margem</p>
                        <p className={`text-lg font-bold ${margemReal >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                          {formatPercent(margemReal)}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Detalhes */}
                  <div className="bg-muted/30 rounded-lg p-3 space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Lucro:</span>
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">{formatCurrency(totalLucroReal)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Ajustes:</span>
                      <span className="font-medium text-blue-600 dark:text-blue-400">{formatCurrency(totalAjustesReais)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm border-t pt-2">
                      <span className="text-muted-foreground font-medium">Total Excluído:</span>
                      <span className="font-bold text-orange-600 dark:text-orange-400">{formatCurrency(excluidosReais)}</span>
                    </div>
                  </div>
                  
                  {/* Status */}
                  <div className="flex justify-center">
                    <Badge className={`px-4 py-2 text-sm font-medium ${diferencaReal > 0 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>
                      {diferencaReal > 0 ? '✓ Performance Positiva' : '⚠ Atenção Necessária'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Card Projeção */}
              <Card className="border-l-4 border-l-blue-500 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-4">
                  <CardTitle className="text-base flex items-center gap-3 text-blue-700 dark:text-blue-300">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                      <BarChart3 className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-semibold">Período Projetado</div>
                      <div className="text-xs font-normal text-muted-foreground">
                        {(() => {
                          // ✅ CORRIGIDO: Período projetado dinâmico baseado no projeto e data atual
                          const meses = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
                          
                          const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
                            p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
                            p.projetoInicioMes && p.projetoInicioMes > 0
                          );
                          
                          if (planilhasAtivas.length === 0) {
                            return 'Nenhum projeto configurado';
                          }
                          
                          const planilha = planilhasAtivas[0];
                          const mesInicio = planilha.projetoInicioMes!;
                          const anoInicio = planilha.projetoInicioAno || new Date().getFullYear();
                          const duracaoMeses = planilha.projetoDuracaoMeses!;
                          
                          // Projeção começa no mês ATUAL
                          const hoje = new Date();
                          const mesProjecaoInicio = hoje.getMonth() + 1; // 1-12
                          const anoProjecaoInicio = hoje.getFullYear();
                          
                          // Calcular fim do projeto
                          const mesAbsolutoFim = mesInicio + duracaoMeses - 1;
                          const mesFim = ((mesAbsolutoFim - 1) % 12) + 1;
                          const anoFim = anoInicio + Math.floor((mesAbsolutoFim - 1) / 12);
                          
                          return `${meses[mesProjecaoInicio - 1]} ${anoProjecaoInicio} a ${meses[mesFim - 1]} ${anoFim}`;
                        })()}
                      </div>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Métricas Principais */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl p-4 text-center border border-blue-200 dark:border-blue-700">
                      <div className="flex items-center justify-center mb-2">
                        <TrendingUp className="h-4 w-4 text-blue-600 mr-1" />
                        <span className="text-xs font-medium text-blue-700 dark:text-blue-300">Faturamento</span>
                      </div>
                      <p className="text-2xl font-bold text-blue-700 dark:text-blue-200">{formatCurrency(totalFaturamentoPrevisto)}</p>
                    </div>
                    <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-xl p-4 text-center border border-orange-200 dark:border-orange-700">
                      <div className="flex items-center justify-center mb-2">
                        <Minus className="h-4 w-4 text-orange-600 mr-1" />
                        <span className="text-xs font-medium text-orange-700 dark:text-orange-300">Despesas</span>
                      </div>
                      <p className="text-2xl font-bold text-orange-700 dark:text-orange-200">{formatCurrency(totalDespesasPrevistas)}</p>
                    </div>
                  </div>
                  
                  {/* Resultado e Margem */}
                  <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-700 rounded-xl p-4 border border-slate-200 dark:border-slate-600">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground mb-1">Projeção</p>
                        <p className={`text-lg font-bold ${diferencaPrevista >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                          {formatCurrency(diferencaPrevista)}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground mb-1">Margem</p>
                        <p className={`text-lg font-bold ${margemPrevista >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                          {formatPercent(margemPrevista)}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Detalhes */}
                  <div className="bg-muted/30 rounded-lg p-3 space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Lucro:</span>
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">{formatCurrency(totalLucroPrev)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Ajustes:</span>
                      <span className="font-medium text-blue-600 dark:text-blue-400">{formatCurrency(totalAjustesPrev)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm border-t pt-2">
                      <span className="text-muted-foreground font-medium">Total Planejado:</span>
                      <span className="font-bold text-orange-600 dark:text-orange-400">{formatCurrency(excluidosPrevistos)}</span>
                    </div>
                  </div>
                  
                  {/* Status */}
                  <div className="flex justify-center">
                    <Badge className={`px-4 py-2 text-sm font-medium ${diferencaPrevista > 0 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>
                      {diferencaPrevista > 0 ? '📈 Projeção Positiva' : '📉 Revisar Estratégia'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 3. Indicadores de Performance - Versão Completamente Nova */}
            <div className="bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 dark:from-amber-900/20 dark:via-yellow-900/20 dark:to-orange-900/20 rounded-2xl p-6 border border-amber-200 dark:border-amber-700 shadow-lg">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-xl">
                  <BarChart3 className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-amber-800 dark:text-amber-200">Indicadores de Performance</h4>
                  <p className="text-sm text-amber-600 dark:text-amber-400">Análise de saúde financeira do projeto</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-emerald-200 dark:border-emerald-700 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-4 h-4 rounded-full ${(diferencaReal + diferencaPrevista) > 0 ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Rentabilidade</span>
                  </div>
                  <div className="text-center">
                    <p className={`text-2xl font-bold ${(diferencaReal + diferencaPrevista) > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {(diferencaReal + diferencaPrevista) > 0 ? 'Positiva' : 'Negativa'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {(diferencaReal + diferencaPrevista) > 0 ? 'Projeto lucrativo' : 'Revisar estratégia'}
                    </p>
                  </div>
                </div>
                
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-blue-200 dark:border-blue-700 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-4 h-4 rounded-full ${margemReal > 15 ? 'bg-emerald-500' : margemReal > 5 ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Margem Atual</span>
                  </div>
                  <div className="text-center">
                    <p className={`text-2xl font-bold ${margemReal > 15 ? 'text-emerald-600 dark:text-emerald-400' : margemReal > 5 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'}`}>
                      {margemReal > 15 ? 'Excelente' : margemReal > 5 ? 'Adequada' : 'Baixa'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {formatPercent(margemReal)} de margem
                    </p>
                  </div>
                </div>
                
                <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-purple-200 dark:border-purple-700 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-4 h-4 rounded-full ${Math.abs(margemPrevista - margemReal) < 5 ? 'bg-emerald-500' : 'bg-yellow-500'}`}></div>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Consistência</span>
                  </div>
                  <div className="text-center">
                    <p className={`text-2xl font-bold ${Math.abs(margemPrevista - margemReal) < 5 ? 'text-emerald-600 dark:text-emerald-400' : 'text-yellow-600 dark:text-yellow-400'}`}>
                      {Math.abs(margemPrevista - margemReal) < 5 ? 'Estável' : 'Variável'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {Math.abs(margemPrevista - margemReal) < 5 ? 'Previsível' : 'Monitorar'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
          )}
        </Card>
      </div>
      )}

      {/* Modal de Comentários */}
      <Dialog open={modalComentariosAberto} onOpenChange={setModalComentariosAberto}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-orange-600" />
              Comentários - {indicadorAtual.nome}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {comentarios.length > 0 ? (
              comentarios.map((comentario, index) => (
                <Card key={index} className="border-l-4 border-l-orange-400">
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {comentario.tipo}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground italic">
                        "{comentario.texto}"
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (temComentariosNoMesAtual || temComentarios) ? (
              <div className="space-y-3">
                <div className="text-center py-2">
                  <MessageSquare className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Comentários do mês {indicadorAtual.nome}:
                  </p>
                </div>
                
                {(() => {
                  // USAR O MESMO mesAbsoluto QUE A FLAG CALCULOU (30 para junho)
                  const mesAbsolutoModal = calcularMesAbsolutoAtual(mesAtual);
                  const comentariosDoMes = [];
                  
                  console.log(`🎭 Modal: Buscando comentários para mês ${mesAtual} (mesAbsoluto MODAL: ${mesAbsolutoModal})`);
                  console.log(`🎭 Modal: Dados disponíveis - Faturamento: ${faturamentoMensal?.length || 0}, Despesas: ${despesasMensais?.length || 0}`);
                  console.log(`🎭 Modal: Condições de entrada - temComentariosNoMesAtual: ${temComentariosNoMesAtual}, temComentarios: ${temComentarios}`);
                  
                  // Mostrar TODOS os faturamentos com observações para debug
                  if (faturamentoMensal?.length > 0) {
                    const fatComObs = faturamentoMensal.filter(f => f.observacoes && f.observacoes.trim());
                    console.log(`🎭 Modal: Faturamentos com observações:`, fatComObs.map(f => ({
                      mes: f.mes,
                      mesAbsoluto: f.mesAbsoluto,
                      nome: f.nome,
                      observacoes: f.observacoes?.substring(0, 50) + '...'
                    })));
                  }
                  
                  // Buscar comentários de faturamento - EXATAMENTE como a flag faz
                  const faturamentoDoMes = faturamentoMensal?.find(f => {
                    const match1 = f.mesAbsoluto && f.mesAbsoluto === mesAbsolutoModal;
                    const match2 = f.mes === mesAtual;
                    const nomeDoMes = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][mesAtual-1];
                    const match3 = f.nome && f.nome.toLowerCase().includes(nomeDoMes.toLowerCase());
                    
                    console.log(`🎭 Modal: Testando faturamento ${f.nome}:`, {
                      mesAbsoluto: f.mesAbsoluto,
                      mes: f.mes,
                      match1, match2, match3,
                      temObservacoes: !!(f.observacoes && f.observacoes.trim())
                    });
                    
                    return match1 || match2 || match3;
                  });
                  
                  console.log(`🎭 Modal: Faturamento FINAL encontrado:`, faturamentoDoMes ? {
                    nome: faturamentoDoMes.nome,
                    mes: faturamentoDoMes.mes,
                    mesAbsoluto: faturamentoDoMes.mesAbsoluto,
                    observacoes: faturamentoDoMes.observacoes
                  } : 'NENHUM');
                  
                  if (faturamentoDoMes?.observacoes && faturamentoDoMes.observacoes.trim()) {
                    comentariosDoMes.push(
                      <Card key="fat-atual" className="border-l-4 border-l-blue-400">
                        <CardContent className="p-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="text-xs">Faturamento</Badge>
                              <span className="text-xs text-muted-foreground">{faturamentoDoMes.nome}</span>
                            </div>
                            <p className="text-sm text-muted-foreground italic">"{faturamentoDoMes.observacoes}"</p>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  }
                  
                  // Buscar comentários de despesas - EXATAMENTE como a flag faz
                  const despesaDoMes = despesasMensais?.find(d => {
                    const match1 = d.mesAbsoluto && d.mesAbsoluto === mesAbsolutoModal;
                    const match2 = d.mes === mesAtual;
                    const nomeDoMes = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][mesAtual-1];
                    const match3 = d.nome && d.nome.toLowerCase().includes(nomeDoMes.toLowerCase());
                    
                    return match1 || match2 || match3;
                  });
                  
                  if (despesaDoMes?.observacoes && despesaDoMes.observacoes.trim()) {
                    comentariosDoMes.push(
                      <Card key="desp-atual" className="border-l-4 border-l-orange-400">
                        <CardContent className="p-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="text-xs">Despesas</Badge>
                              <span className="text-xs text-muted-foreground">{despesaDoMes.nome}</span>
                            </div>
                            <p className="text-sm text-muted-foreground italic">"{despesaDoMes.observacoes}"</p>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  }
                  
                  console.log(`🎭 Modal: Total de comentários FINAIS encontrados: ${comentariosDoMes.length}`);
                  
                  return comentariosDoMes;
                })()}
              </div>
            ) : (
              <div className="text-center py-4">
                <MessageSquare className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  Nenhum comentário encontrado.
                </p>
              </div>
            )}
          </div>
          <div className="flex justify-end pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => setModalComentariosAberto(false)}
            >
              Fechar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TimelineExecutivo;
