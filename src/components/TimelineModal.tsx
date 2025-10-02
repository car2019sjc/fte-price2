// MSP-FTE Timeline Modal - Gestão de Despesas Mensais

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, DollarSign, TrendingUp, TrendingDown, Calculator, BarChart3, RefreshCw, Trash2 } from 'lucide-react';
import { DespesaMensal } from '../types';
import { gerarSufixoAno } from '../utils/dateUtils';

interface TimelineModalProps {
  aberto: boolean;
  onClose: () => void;
  valorContrato: number;
  custoTotal: number;
  mesReferencia?: number; // 1-12
  custoTotalPorMes?: Record<number, number>; // mapa mes->custoTotal calculado
  custoBasePorMes?: Record<number, number>; // mapa mes->custo total menos lucro
  onSalvarDespesas: (despesas: DespesaMensal[]) => void;
  despesasExistentes?: DespesaMensal[];
  // Passar as planilhas da empresa para calcular o período
  planilhasInternas?: Record<string, any>;
}

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const formatCurrency = (value: number) => 
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

export function TimelineModal({ 
  aberto, 
  onClose, 
  valorContrato, 
  custoTotal,
  mesReferencia = new Date().getMonth() + 1,
  custoTotalPorMes = {},
  custoBasePorMes = {},
  onSalvarDespesas,
  despesasExistentes = [],
  planilhasInternas
}: TimelineModalProps) {
  const [despesas, setDespesas] = useState<DespesaMensal[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [totalDespesas, setTotalDespesas] = useState(0);
  const [diferenca, setDiferenca] = useState(0);
  const [margem, setMargem] = useState(0);
  const [valoresTexto, setValoresTexto] = useState<Record<number, string>>({});
  const [observacoesTexto, setObservacoesTexto] = useState<Record<number, string>>({});
  const [mesesProtegidos, setMesesProtegidos] = useState<Record<number, boolean>>({});

  // Atualizar despesas quando o modal abrir
  useEffect(() => {
    console.log('🔧 TimelineModal: useEffect aberto mudou para:', aberto);
    if (aberto) {
      // ✅ VERIFICAÇÃO PRÉVIA: Se não há planilhas internas, não processar
      if (!planilhasInternas || Object.keys(planilhasInternas).length === 0) {
        console.log('🚫 TimelineModal: Nenhuma planilha interna encontrada - não exibindo despesas');
        setDespesas([]);
        setIsInitialized(true);
        return;
      }
      
      // Calcular período do projeto baseado nas planilhas ativas
      // Para simplificar, vamos usar o período da primeira planilha ativa encontrada
      const planilhasAtivas = Object.values(planilhasInternas || {});
      const planilhaComPeriodo = planilhasAtivas.find(p => 
        p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
        p.projetoInicioMes && p.projetoInicioMes > 0
      );
      
      if (!planilhaComPeriodo) {
        console.log('⚠️ TimelineModal: Nenhuma planilha com período definido encontrada, não exibindo despesas');
        setDespesas([]);
        setIsInitialized(true);
        return;
      }
      
      const duracaoProjeto = planilhaComPeriodo.projetoDuracaoMeses;
      const inicioProjeto = planilhaComPeriodo.projetoInicioMes;
      
      // Calcular fim do projeto - pode ultrapassar 12 meses no ano corrente
      const fimProjetoCalculado = inicioProjeto + duracaoProjeto - 1;
      const fimProjeto = fimProjetoCalculado;
      
      console.log('🔧 TimelineModal: Atualizando despesas...', { 
        despesasExistentes, 
        custoBasePorMes, 
        custoTotalPorMes, 
        custoTotal,
        periodoProjeto: { inicioProjeto, fimProjeto, duracaoProjeto },
        planilhasInternas: planilhasInternas
      });
      
      // Debug detalhado das planilhas
      console.log('🔍 TimelineModal: Debug planilhas:', {
        planilhaComPeriodo: planilhaComPeriodo,
        duracaoProjeto,
        inicioProjeto,
        valorContrato,
        planilhasInternas
      });
      
      let base = [] as DespesaMensal[];
      if (despesasExistentes && despesasExistentes.length > 0) {
        console.log('🔧 TimelineModal: Filtrando despesas existentes pelo período do projeto');
        // Filtrar despesas que correspondem aos meses do período do projeto
        base = [];
        const anoInicioProjeto = planilhaComPeriodo.projetoInicioAno || new Date().getFullYear();
        
        for (let i = 0; i < duracaoProjeto; i++) {
          const mesAbsoluto = inicioProjeto + i;
          const mes = ((mesAbsoluto - 1) % 12) + 1; // Mapear para 1-12
          const nome = MESES[mes - 1];
          
          // Calcular ano real baseado no ano de início da planilha
          const anoReal = anoInicioProjeto + Math.floor((mesAbsoluto - 1) / 12);
          const sufixoAno = gerarSufixoAno(mesAbsoluto);
          const nomeCompleto = `${nome} ${anoReal}${sufixoAno}`;
          
          // Verificar se este mês já passou (realizado) ou é futuro (previsto)
          const hoje = new Date();
          const mesAtual = hoje.getMonth() + 1;
          const anoAtual = hoje.getFullYear();
          const mesEhRealizado = (anoReal < anoAtual) || (anoReal === anoAtual && mes <= mesAtual);
          
          // Buscar despesa existente usando identificação única (mes + ano ou mesAbsoluto)
          const despesaExistente = despesasExistentes.find(d => 
            (d.mesAbsoluto === mesAbsoluto) || 
            (d.mes === mes && d.ano === anoReal) ||
            (d.mes === mes && !d.ano && mesEhRealizado) // Compatibilidade com dados antigos apenas para meses realizados
          );
          
          if (despesaExistente && mesEhRealizado) {
            // Usar valor real apenas se o mês já passou
            console.log(`📊 TimelineModal: Encontrada despesa REALIZADA para mês ${mes}/${anoReal} - valor: R$ ${despesaExistente.valor}`);
            base.push({
              ...despesaExistente,
              nome: nomeCompleto,
              ano: anoReal,
              mesAbsoluto: mesAbsoluto
            });
          } else {
            // ✅ CORRIGIDO: Permitir valores previstos manuais, mas evitar replicação incorreta
            let valorInicial = 0;
            let observacoesIniciais = '';
            
            if (despesaExistente) {
              if (mesEhRealizado) {
                // Mês realizado: usar valor existente (real)
                valorInicial = despesaExistente.valor;
                observacoesIniciais = despesaExistente.observacoes || '';
              } else if (despesaExistente.mesAbsoluto === mesAbsoluto || despesaExistente.ano === anoReal) {
                // Mês futuro com identificação única correta: usar valor previsto manual
                valorInicial = despesaExistente.valor;
                observacoesIniciais = despesaExistente.observacoes || '';
              }
              // Se não tem identificação única e é futuro, manter 0 (evita replicação incorreta)
            }
            
            console.log(`📊 TimelineModal: Criando despesa ${mesEhRealizado ? 'REALIZADA' : 'PREVISTA'} para mês ${mes}/${anoReal} (${nomeCompleto}) - valor: R$ ${valorInicial}`);
            base.push({
              mes,
              nome: nomeCompleto,
              valor: valorInicial,
              observacoes: observacoesIniciais,
              ano: anoReal,
              mesAbsoluto: mesAbsoluto
            });
          }
        }
        console.log('🔧 TimelineModal: Despesas filtradas/criadas pelo período:', base);
      } else {
        console.log('🔧 TimelineModal: Inicializando apenas com meses do período do projeto');
        // Criar meses do período do projeto (pode ultrapassar 12 meses)
        const anoInicioProjeto = planilhaComPeriodo.projetoInicioAno || new Date().getFullYear();
        const mesesComPeriodo = [];
        
        for (let i = 0; i < duracaoProjeto; i++) {
          const mesAbsoluto = inicioProjeto + i;
          const mes = ((mesAbsoluto - 1) % 12) + 1; // Mapear para 1-12
          const nome = MESES[mes - 1];
          
          // Calcular ano real baseado no ano de início da planilha
          const anoReal = anoInicioProjeto + Math.floor((mesAbsoluto - 1) / 12);
          const sufixoAno = gerarSufixoAno(mesAbsoluto);
          
          console.log(`📊 TimelineModal: Criando mês ${i + 1}/${duracaoProjeto}: ${mes} (${nome}) - absoluto: ${mesAbsoluto}, ano: ${anoReal}`);
          
          mesesComPeriodo.push({
            mes,
            nome: `${nome} ${anoReal}${sufixoAno}`, // Indicar mês, ano real e ano do projeto
            valor: 0,
            ano: anoReal,
            mesAbsoluto: mesAbsoluto
          });
        }
        
        console.log('🔧 TimelineModal: Meses criados para o período:', mesesComPeriodo);
        base = mesesComPeriodo;
      }

      // Preencher automaticamente com valores calculados quando estiver vazio
      base = base.map(d => {
        const valorExistente = d.valor || 0;
        
        // Se já tem valor manual (despesa real), manter
        if (valorExistente > 0) {
          console.log(`📊 TimelineModal: Mês ${d.mes} (${d.nome}) - Mantendo valor manual: R$ ${valorExistente.toFixed(2)}`);
          return d;
        }
        
        // Se não tem valor manual, usar o custo calculado (todos os meses já estão dentro do período)
        const valorCalculado = (custoBasePorMes[d.mes] ?? custoTotalPorMes[d.mes] ?? custoTotal) || 0;
        console.log(`📊 TimelineModal: Mês ${d.mes} (${d.nome}) - Usando valor calculado: R$ ${valorCalculado.toFixed(2)} (dentro do período)`);
        return { ...d, valor: valorCalculado };
      });
      setDespesas(base);
      setIsInitialized(true);
    } else {
      console.log('🔧 TimelineModal: Modal fechado, resetando isInitialized');
      setIsInitialized(false);
    }
  }, [aberto, mesReferencia, custoTotal, custoTotalPorMes, custoBasePorMes, despesasExistentes, planilhasInternas]);

  // Persistir dados automaticamente quando o usuário digita
  // TEMPORARIAMENTE DESABILITADO PARA TESTE
  // useEffect(() => {
  //   if (despesas.length > 0 && aberto && isInitialized) {
  //     // Salvar automaticamente após 1 segundo de inatividade
  //     const timeoutId = setTimeout(() => {
  //       console.log('💾 TimelineModal: Salvando dados automaticamente...', despesas);
  //       onSalvarDespesas(despesas);
  //     }, 1000);

  //     return () => clearTimeout(timeoutId);
  //   }
  // }, [despesas, aberto, isInitialized, onSalvarDespesas]);

  // Calcular totais quando despesas mudam
  useEffect(() => {
    console.log('🔧 TimelineModal: Recalculando totais...', { despesas });
    const total = despesas.reduce((acc, despesa) => acc + despesa.valor, 0);
    setTotalDespesas(total);
    
    const dif = valorContrato - total;
    setDiferenca(dif);
    
    const margemCalculada = valorContrato > 0 ? (dif / valorContrato) * 100 : 0;
    setMargem(margemCalculada);
    
    console.log('🔧 TimelineModal: Totais calculados:', { total, dif, margemCalculada });
  }, [despesas, valorContrato]);

  // Sincronizar os textos e observações quando as despesas mudarem (ex.: ao abrir modal ou restaurar)
  useEffect(() => {
    const mapaValores: Record<number, string> = {};
    const mapaObservacoes: Record<number, string> = {};
    
    despesas.forEach(d => {
      const chave = d.mesAbsoluto || d.mes; // Usar mesAbsoluto se disponível, senão mes para compatibilidade
      mapaValores[chave] = d.valor > 0 
        ? d.valor.toLocaleString('pt-BR', { 
            style: 'currency', 
            currency: 'BRL',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          }) 
        : '';
      mapaObservacoes[chave] = d.observacoes || '';
    });
    
    setValoresTexto(mapaValores);
    setObservacoesTexto(mapaObservacoes);
  }, [despesas]);

  const formatarMoeda = (valor: string): string => {
    // Remove tudo que não é dígito
    const apenasNumeros = valor.replace(/\D/g, '');
    
    if (apenasNumeros === '') return '';
    
    // Converte para número e divide por 100 para ter centavos
    const numero = parseInt(apenasNumeros) / 100;
    
    // Formata como moeda brasileira
    return numero.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const handleDespesaChange = (mesAbsoluto: number, valor: string) => {
    // Formatar o valor em tempo real
    const formatado = formatarMoeda(valor);
    setValoresTexto(prev => ({ ...prev, [mesAbsoluto]: formatado }));

    if (formatado === '') {
      setDespesas(prev => prev.map(d => d.mesAbsoluto === mesAbsoluto ? { ...d, valor: 0 } : d));
      return;
    }

    // Converter valor formatado para número
    const apenasNumeros = valor.replace(/\D/g, '');
    const numerico = parseInt(apenasNumeros) / 100;
    setDespesas(prev => prev.map(d => d.mesAbsoluto === mesAbsoluto ? { ...d, valor: numerico } : d));
    
    const despesa = despesas.find(d => d.mesAbsoluto === mesAbsoluto);
    console.log(`✏️ TimelineModal: Usuário informou valor manual para mês ${despesa?.mes}/${despesa?.ano}: R$ ${numerico.toFixed(2)} (despesa real)`);
  };

  const handleDespesaBlur = (mesAbsoluto: number) => {
    const d = despesas.find(x => x.mesAbsoluto === mesAbsoluto);
    const formatado = d && d.valor > 0
      ? d.valor.toLocaleString('pt-BR', {
          style: 'currency',
          currency: 'BRL',
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })
      : '';
    setValoresTexto(prev => ({ ...prev, [mesAbsoluto]: formatado }));
  };

  const handleObservacoesChange = (mesAbsoluto: number, observacoes: string) => {
    setObservacoesTexto(prev => ({ ...prev, [mesAbsoluto]: observacoes }));
    setDespesas(prev => prev.map(d => d.mesAbsoluto === mesAbsoluto ? { ...d, observacoes } : d));
  };

  const handleToggleProtecao = (mesAbsoluto: number) => {
    const isProtegido = !mesesProtegidos[mesAbsoluto];
    
    setMesesProtegidos(prev => ({
      ...prev,
      [mesAbsoluto]: !prev[mesAbsoluto]
    }));
    
    const despesa = despesas.find(d => d.mesAbsoluto === mesAbsoluto);
    console.log(`🔒 TimelineModal: ${isProtegido ? 'Protegendo' : 'Desprotegendo'} mês ${despesa?.mes}/${despesa?.ano} (mesAbsoluto ${mesAbsoluto})`);
    
    // Se está desprotegendo, atualizar automaticamente com valor calculado
    if (!isProtegido && despesa) {
      const valorCalculado = (custoBasePorMes?.[despesa.mes] ?? custoTotalPorMes?.[despesa.mes] ?? custoTotal) || 0;
      console.log(`🔄 TimelineModal: Desprotegendo mês ${despesa.mes}/${despesa.ano} - Atualizando para valor calculado: R$ ${valorCalculado.toFixed(2)}`);
      
      setDespesas(prev => 
        prev.map(d => d.mesAbsoluto === mesAbsoluto 
          ? { 
              ...d, 
              valor: valorCalculado,
              observacoes: d.observacoes || `Despesa calculada automaticamente`
            } 
          : d
        )
      );
      
      // Atualizar também o texto formatado
      const formatado = valorCalculado > 0
        ? valorCalculado.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })
        : '';
      setValoresTexto(prev => ({ ...prev, [mesAbsoluto]: formatado }));
    }
  };

  // Restaura o valor do mês para o custo calculado das Planilhas de Custos
  const handleRecalcularMes = (mesAbsoluto: number) => {
    const despesa = despesas.find(d => d.mesAbsoluto === mesAbsoluto);
    if (!despesa) return;
    
    // Se está protegido, não recalcular
    if (mesesProtegidos[mesAbsoluto]) {
      console.log(`🔒 TimelineModal: Mês ${despesa.mes}/${despesa.ano} (mesAbsoluto ${mesAbsoluto}) - PROTEGIDO, mantendo valor: R$ ${despesa.valor.toFixed(2)}`);
      return;
    }
    
    // Usar o custo calculado (Base - Lucro) quando disponível
    const valor = ((custoBasePorMes?.[despesa.mes] ?? custoTotalPorMes?.[despesa.mes] ?? custoTotal) || 0);
    setDespesas(prev => prev.map(d => d.mesAbsoluto === mesAbsoluto ? { ...d, valor } : d));
    const formatado = valor > 0
      ? valor.toLocaleString('pt-BR', {
          style: 'currency',
          currency: 'BRL',
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })
      : '';
    setValoresTexto(prev => ({ ...prev, [mesAbsoluto]: formatado }));
    
    console.log(`🔄 TimelineModal: Recalculando mês ${despesa.mes}/${despesa.ano} com valor R$ ${valor.toFixed(2)}`);
  };

  const handleSalvar = () => {
    console.log('💾 TimelineModal: Salvando despesas manualmente:', despesas);
    onSalvarDespesas(despesas);
    onClose();
  };

  const handleLimpar = () => {
    setDespesas(prev => 
      prev.map(d => {
        const mesAbsoluto = d.mesAbsoluto || d.mes;
        
        // Se está protegido, não limpar
        if (mesesProtegidos[mesAbsoluto]) {
          console.log(`🔒 TimelineModal: Mês ${d.mes}/${d.ano} (mesAbsoluto ${mesAbsoluto}) - PROTEGIDO, mantendo valor: R$ ${d.valor.toFixed(2)}`);
          return d;
        }
        
        // Limpar apenas meses não protegidos
        console.log(`🧹 TimelineModal: Limpando mês ${d.mes}/${d.ano} (mesAbsoluto ${mesAbsoluto})`);
        return { ...d, valor: 0, observacoes: '' };
      })
    );
  };

  // ✨ NOVO: Forçar recálculo de TODOS os valores (incluindo os já preenchidos)
  const handleRecalcularTudo = () => {
    console.log(`🔄 TimelineModal: FORÇANDO recálculo de TODOS os valores`);

    setDespesas(prev => 
      prev.map(d => {
        const mesAbsoluto = d.mesAbsoluto || d.mes;
        
        // Se está protegido, não recalcular
        if (mesesProtegidos[mesAbsoluto]) {
          console.log(`🔒 TimelineModal: Mês ${d.mes}/${d.ano} (mesAbsoluto ${mesAbsoluto}) - PROTEGIDO, mantendo valor: R$ ${d.valor.toFixed(2)}`);
          return d;
        }
        
        // ✅ FORÇAR recálculo independente de ter valor ou não
        const valorDespesa = (custoBasePorMes?.[d.mes] ?? custoTotalPorMes?.[d.mes] ?? custoTotal) || 0;
        
        const observacaoAuto = `Prevista - Gerada automaticamente (Recalculada)`;
        
        console.log(`🔄 Mês ${d.mes}/${d.ano} (${d.nome}) - FORÇANDO recálculo: R$ ${valorDespesa.toFixed(2)} (antes: R$ ${d.valor.toFixed(2)})`);

        return {
          ...d,
          valor: valorDespesa,
          observacoes: observacaoAuto // Sobrescrever observação para marcar como recalculada
        };
      })
    );

    console.log(`✅ TimelineModal: Recálculo forçado concluído!`);
  };

  // ✨ NOVO: Preencher automaticamente com custos calculados (não sobrescreve valores manuais)
  const handlePreencherAutomatico = () => {
    const hoje = new Date();
    const anoAtual = hoje.getFullYear();
    const mesAtual = hoje.getMonth() + 1;

    console.log(`🤖 TimelineModal: Preenchendo automaticamente - Data atual: ${mesAtual}/${anoAtual}`);

    setDespesas(prev => 
      prev.map(d => {
        // Se já tem valor manual (> 0), não sobrescrever
        if (d.valor > 0) {
          console.log(`⏭️ Mês ${d.mes}/${d.ano} (mesAbsoluto ${d.mesAbsoluto}) - Mantendo valor manual: R$ ${d.valor.toFixed(2)}`);
          return d;
        }

        // Pegar custo calculado para este mês (Base sem Lucro/Ajustes)
        const valorDespesa = (custoBasePorMes?.[d.mes] ?? custoTotalPorMes?.[d.mes] ?? custoTotal) || 0;
        
        // ✅ NOVO: Sempre marcar como "Prevista" quando gerado automaticamente
        // Só vira "Real" quando o usuário editar manualmente
        const observacaoAuto = `Prevista - Gerada automaticamente`;
        
        console.log(`🤖 Mês ${d.mes}/${d.ano} (${d.nome}) - Preenchendo: R$ ${valorDespesa.toFixed(2)} [Prevista - Auto]`);

        return {
          ...d,
          valor: valorDespesa,
          observacoes: d.observacoes || observacaoAuto // Manter observação existente se houver
        };
      })
    );

    console.log(`✅ TimelineModal: Preenchimento automático de despesas concluído!`);
  };

  const getStatusColor = (valor: number) => {
    if (valor === 0) return 'bg-gray-100 text-gray-600';
    if (valor < valorContrato / 12) return 'bg-green-100 text-green-700';
    if (valor < valorContrato / 6) return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
  };

  const getStatusIcon = (valor: number) => {
    if (valor === 0) return <Calculator className="h-4 w-4" />;
    if (valor < valorContrato / 12) return <TrendingUp className="h-4 w-4" />;
    if (valor < valorContrato / 6) return <TrendingDown className="h-4 w-4" />;
    return <TrendingDown className="h-4 w-4" />;
  };

  console.log('🔧 TimelineModal: Renderizando com despesas:', despesas);
  const mesAtual = new Date().getMonth() + 1;

  // Função para determinar status do mês considerando data de início do projeto
  const getStatusMes = (mes: number, despesaIndex?: number) => {
    // Obter informações do projeto para determinar o ano real do mês
    const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
      p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
      p.projetoInicioMes && p.projetoInicioMes > 0
    );
    
    if (planilhasAtivas.length === 0) {
      // Fallback: lógica simples se não há planilhas
      const hoje = new Date();
      const mesAtualSistema = hoje.getMonth() + 1;
      if (mes < mesAtualSistema) return 'anterior';
      if (mes === mesAtualSistema) return 'atual';
      return 'futuro';
    }
    
    const planilha = planilhasAtivas[0];
    const inicioProjetoMes = planilha.projetoInicioMes;
    const inicioProjetoAno = planilha.projetoInicioAno || new Date().getFullYear();
    
    // Se temos o índice da despesa, usar para calcular o ano correto
    let anoRealDoMes = inicioProjetoAno;
    if (typeof despesaIndex === 'number') {
      const mesAbsoluto = inicioProjetoMes + despesaIndex;
      anoRealDoMes = inicioProjetoAno + Math.floor((mesAbsoluto - 1) / 12);
    } else {
      // Fallback: usar a primeira ocorrência do mês
      const duracaoProjeto = planilha.projetoDuracaoMeses;
      for (let i = 0; i < duracaoProjeto; i++) {
        const mesAbsoluto = inicioProjetoMes + i;
        const mesCalculado = ((mesAbsoluto - 1) % 12) + 1;
        
        if (mesCalculado === mes) {
          anoRealDoMes = inicioProjetoAno + Math.floor((mesAbsoluto - 1) / 12);
          break;
        }
      }
    }
    
    const hoje = new Date();
    const anoAtual = hoje.getFullYear();
    const mesAtualSistema = hoje.getMonth() + 1;
    
    console.log(`🔍 TimelineModal: Analisando mês ${mes}, ano real: ${anoRealDoMes}, ano atual: ${anoAtual}, mês atual: ${mesAtualSistema}`);
    
    // Comparar considerando ano e mês
    if (anoRealDoMes < anoAtual) return 'anterior';  // Ano passado = realizado
    if (anoRealDoMes === anoAtual && mes < mesAtualSistema) return 'anterior';  // Mesmo ano, mês anterior = realizado
    if (anoRealDoMes === anoAtual && mes === mesAtualSistema) return 'atual';   // Mesmo ano, mesmo mês = atual
    return 'futuro';  // Futuro = previsto
  };

  return (
    <Dialog open={aberto} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Timeline de Despesas Mensais
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Resumo das Despesas */}
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Resumo das Despesas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">
                    {formatCurrency(despesas.reduce((acc, d) => acc + (d.valor || 0), 0))}
                  </p>
                  <p className="text-sm text-muted-foreground">Total Despesas</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {despesas.filter(d => (d.valor || 0) > 0).length}
                  </p>
                  <p className="text-sm text-muted-foreground">Meses com Despesas</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">
                    {formatCurrency((() => {
                      const mesesComDespesas = despesas.filter(d => (d.valor || 0) > 0);
                      const totalDespesas = mesesComDespesas.reduce((acc, d) => acc + (d.valor || 0), 0);
                      return mesesComDespesas.length > 0 ? totalDespesas / mesesComDespesas.length : 0;
                    })())}
                  </p>
                  <p className="text-sm text-muted-foreground">Valor Médio/Mês</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Legenda de Cores */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded bg-emerald-200 border border-emerald-400" />
              <span>Período realizado do projeto</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded bg-amber-200 border border-amber-400" />
              <span>Período atual do projeto</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded bg-blue-200 border border-blue-400" />
              <span>Período previsto do projeto</span>
            </div>
          </div>

          {/* Timeline de Despesas */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Despesas por Mês</h3>
              <div className="flex gap-2">
                <Button 
                  variant="default" 
                  size="sm" 
                  onClick={handleRecalcularTudo}
                  className="bg-green-600 hover:bg-green-700 text-white"
                  title="Recalcula TODOS os valores baseado nos custos calculados das planilhas"
                >
                  <Calculator className="h-4 w-4 mr-2" />
                  Recalcular Tudo
                </Button>
                <Button variant="outline" size="sm" onClick={handleLimpar}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Limpar Tudo
                </Button>
                <Button size="sm" onClick={handleSalvar}>
                  Salvar Despesas
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {despesas.map((despesa, index) => (
                <Card 
                  key={despesa.mes} 
                  className={`relative ${
                    despesa.observacoes && despesa.observacoes.trim() 
                      ? 'bg-yellow-50 border-yellow-200' 
                      : ''
                  }`}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-sm font-medium">
                          {despesa.nome}
                        </CardTitle>
                        {despesa.observacoes && despesa.observacoes.trim() && (
                          <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                            📝
                          </Badge>
                        )}
                      </div>
                      <Badge className={getStatusColor(despesa.valor)}>
                        {getStatusIcon(despesa.valor)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor={`despesa-${despesa.mes}`}>
                          Valor (R$)
                        </Label>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={`protecao-${despesa.mesAbsoluto || despesa.mes}`}
                            checked={mesesProtegidos[despesa.mesAbsoluto || despesa.mes] || false}
                            onChange={() => handleToggleProtecao(despesa.mesAbsoluto || despesa.mes)}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label 
                            htmlFor={`protecao-${despesa.mesAbsoluto || despesa.mes}`}
                            className="text-xs text-muted-foreground cursor-pointer"
                          >
                            🔒 Proteger
                          </label>
                        </div>
                      </div>
                      <Input
                        id={`despesa-${despesa.mes}`}
                        type="text"
                        inputMode="decimal"
                        value={valoresTexto[despesa.mesAbsoluto || despesa.mes] ?? ''}
                        onChange={(e) => handleDespesaChange(despesa.mesAbsoluto || despesa.mes, e.target.value)}
                        onBlur={() => handleDespesaBlur(despesa.mesAbsoluto || despesa.mes)}
                        placeholder="0,00"
                        className={`text-right font-bold ${
                          (() => {
                            const status = getStatusMes(despesa.mes, index);
                            const isProtegido = mesesProtegidos[despesa.mesAbsoluto || despesa.mes];
                            
                            if (isProtegido) {
                              return 'bg-blue-100 text-blue-900 placeholder-blue-800 border-blue-400';
                            }
                            
                            switch (status) {
                              case 'anterior':
                                return 'bg-emerald-200 text-emerald-900 placeholder-emerald-800 border-emerald-400';
                              case 'atual':
                                return 'bg-amber-200 text-amber-900 placeholder-amber-800 border-amber-400';
                              case 'futuro':
                                return 'bg-blue-200 text-blue-900 placeholder-blue-800 border-blue-400';
                              default:
                                return 'bg-gray-200 text-gray-900 placeholder-gray-800 border-gray-400';
                            }
                          })()
                        }`}
                      />
                      
                      {/* Campo de Observações */}
                      <div className="space-y-2 pt-3">
                        <Label htmlFor={`observacoes-${despesa.mes}`} className="text-sm font-medium text-muted-foreground">
                          Observações (opcional)
                        </Label>
                        <Input
                          id={`observacoes-${despesa.mes}`}
                          type="text"
                          value={observacoesTexto[despesa.mesAbsoluto || despesa.mes] ?? ''}
                          onChange={(e) => handleObservacoesChange(despesa.mesAbsoluto || despesa.mes, e.target.value)}
                          placeholder="Ex: Contratação de novo funcionário, equipamentos adicionais..."
                          className="text-sm italic text-blue-600"
                        />
                      </div>
                      
                      <div className="flex justify-between items-center pt-2">
                        <div className={`text-xs ${mesesProtegidos[despesa.mesAbsoluto || despesa.mes] ? 'text-blue-700 font-medium' : 'text-muted-foreground'}`}>
                          {mesesProtegidos[despesa.mesAbsoluto || despesa.mes] ? (
                            <>🔒 <strong>Protegido:</strong> R$ {despesa.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</>
                          ) : (
                            <>Despesas: Valor de Venda - Margem</>
                          )}
                        </div>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => handleRecalcularMes(despesa.mesAbsoluto || despesa.mes)}
                          className="h-7 px-2"
                          disabled={mesesProtegidos[despesa.mesAbsoluto || despesa.mes]}
                        >
                          {mesesProtegidos[despesa.mesAbsoluto || despesa.mes] ? 'Protegido' : ''}
                        </Button>
                      </div>
                      
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Dica de Uso */}
          <Card className="bg-blue-50/50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <TrendingUp className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium mb-1">💡 Dicas para Despesas:</p>
                  <ul className="space-y-1 text-xs">
                    <li>• Configure valores manuais para meses com despesas específicas</li>
                    <li>• Use observações para identificar despesas extras ou ajustes</li>
                    <li>• Use o botão "Recalcular Tudo" para atualizar todos os valores baseado nos cálculos</li>
                    <li>• <strong>🔒 Proteger:</strong> Marque para manter valores manuais. Desmarcar atualiza automaticamente</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Ações */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
