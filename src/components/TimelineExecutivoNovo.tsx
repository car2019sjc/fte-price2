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

interface TimelineExecutivoNovoProps {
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
  custoTotalPorMes?: Record<number, number>;
  custoBasePorMes?: Record<number, number>;
  lucroPorMes?: Record<number, number>;
  ajustesPorMes?: Record<number, number>;
  ftesPorMes?: Record<number, number>;
  perfisAtivosPorMes?: Record<number, number>;
  mesAtualProp?: number;
  anoReferencia?: number;
  onChangeMes?: (mes: number) => void;
  planilhasInternas?: Record<string, any>;
  valorVendaPorMes?: Record<number, number>;
  perfisAtivosLista?: any[];
}

const TimelineExecutivoNovo: React.FC<TimelineExecutivoNovoProps> = ({
  despesasMensais,
  faturamentoMensal,
  planilhasInternas,
  valorVendaPorMes,
  // Props não utilizadas mas necessárias para compatibilidade
  totalFTEs,
  perfisAtivos,
  custoMedioPorFTE,
  custoTotalGeral,
  valorContrato,
  lucroTotal,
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
  anoReferencia,
  onChangeMes,
  perfisAtivosLista
}) => {
  console.log('🚀 TimelineExecutivoNovo: Componente renderizado');
  console.log('📊 Props recebidas:', {
    totalFTEs,
    perfisAtivos,
    custoMedioPorFTE,
    custoTotalGeral,
    valorContrato,
    lucroTotal,
    despesasMensais: despesasMensais?.length || 0,
    faturamentoMensal: faturamentoMensal?.length || 0
  });
  const [analiseAnualColapsado, setAnaliseAnualColapsado] = useState(true); // Iniciar colapsado
  
  // Log quando o modal for aberto
  useEffect(() => {
    if (!analiseAnualColapsado) {
      console.log('🔓 TimelineExecutivoNovo: Modal Análise Financeira Multi-Anual ABERTO');
    }
  }, [analiseAnualColapsado]);

  // Debug: Log dos dados recebidos
  console.log('🔍 TimelineExecutivoNovo: Dados recebidos:', {
    despesasMensais: despesasMensais?.map(d => ({
      nome: d.nome,
      mes: d.mes,
      mesAbsoluto: d.mesAbsoluto,
      valor: d.valor
    })),
    faturamentoMensal: faturamentoMensal?.map(f => ({
      nome: f.nome,
      mes: f.mes,
      mesAbsoluto: f.mesAbsoluto,
      valor: f.valor
    }))
  });

  // Função para formatar moeda
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  // Função para formatar percentual
  const formatPercent = (value: number): string => {
    return `${value.toFixed(1)}%`;
  };

  // Função para debug quando não encontrar dados
  const debugNaoEncontrado = (mes: number, ano: number, mesAbsoluto: number, tipo: 'faturamento' | 'despesas') => {
    if (ano === 2024) {
      console.log(`    🔍 Debug ${mes}/${ano}:`, {
        mesAbsoluto,
        mes,
        ano,
        nomeMes: ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'][mes - 1],
        dadosDisponiveis: tipo === 'faturamento' 
          ? faturamentoMensal?.map(f => ({ nome: f.nome, mes: f.mes, mesAbsoluto: f.mesAbsoluto, valor: f.valor }))
          : despesasMensais?.map(d => ({ nome: d.nome, mes: d.mes, mesAbsoluto: d.mesAbsoluto, valor: d.valor }))
      });
    }
  };

  // Função para gerar dados de faturamento faltantes para 2024
  const gerarFaturamento2024 = () => {
    if (!faturamentoMensal || faturamentoMensal.length === 0) {
      console.log('🚫 TimelineExecutivoNovo: Nenhum dado de faturamento disponível para gerar 2024');
      return;
    }

    // Verificar se já existem dados de 2024
    const faturamento2024 = faturamentoMensal.filter(f => f.nome?.includes('2024'));
    if (faturamento2024.length > 0) {
      console.log('✅ TimelineExecutivoNovo: Dados de faturamento 2024 já existem');
      return;
    }

    // Buscar dados de 2025 para usar como base
    const faturamento2025 = faturamentoMensal.filter(f => f.nome?.includes('2025'));
    if (faturamento2025.length === 0) {
      console.log('🚫 TimelineExecutivoNovo: Nenhum dado de faturamento 2025 encontrado para usar como base');
      return;
    }

    // Encontrar o valor padrão de 2025 (Setembro tem valor diferente)
    const valorPadrao2025 = faturamento2025.find(f => f.nome?.includes('Janeiro 2025'))?.valor || 
                           faturamento2025.find(f => f.nome?.includes('Fevereiro 2025'))?.valor || 
                           faturamento2025[0]?.valor || 0;
    
    const valorSetembro2025 = faturamento2025.find(f => f.nome?.includes('Setembro 2025'))?.valor || valorPadrao2025;

    console.log('🔧 TimelineExecutivoNovo: Gerando dados de faturamento 2024:', {
      valorPadrao: valorPadrao2025,
      valorSetembro: valorSetembro2025
    });

    // Gerar dados para Setembro, Outubro, Novembro e Dezembro de 2024
    const novosDados2024: FaturamentoMensal[] = [
      {
        id: `faturamento-2024-9-${Date.now()}`,
        mes: 9,
        ano: 2024,
        mesAbsoluto: 2024 * 12 + 9,
        nome: 'Setembro 2024',
        valor: valorSetembro2025, // Usar valor de Setembro 2025
        observacoes: 'Gerado automaticamente',
        dataCriacao: new Date().toISOString()
      },
      {
        id: `faturamento-2024-10-${Date.now()}`,
        mes: 10,
        ano: 2024,
        mesAbsoluto: 2024 * 12 + 10,
        nome: 'Outubro 2024',
        valor: valorPadrao2025,
        observacoes: 'Gerado automaticamente',
        dataCriacao: new Date().toISOString()
      },
      {
        id: `faturamento-2024-11-${Date.now()}`,
        mes: 11,
        ano: 2024,
        mesAbsoluto: 2024 * 12 + 11,
        nome: 'Novembro 2024',
        valor: valorPadrao2025,
        observacoes: 'Gerado automaticamente',
        dataCriacao: new Date().toISOString()
      },
      {
        id: `faturamento-2024-12-${Date.now()}`,
        mes: 12,
        ano: 2024,
        mesAbsoluto: 2024 * 12 + 12,
        nome: 'Dezembro 2024',
        valor: valorPadrao2025,
        observacoes: 'Gerado automaticamente',
        dataCriacao: new Date().toISOString()
      }
    ];

    // Salvar os novos dados
    const faturamentoAtualizado = [...faturamentoMensal, ...novosDados2024];
    onSalvarFaturamento(faturamentoAtualizado);
    
    console.log('✅ TimelineExecutivoNovo: Dados de faturamento 2024 gerados e salvos:', novosDados2024);
  };

  // Função para calcular total de um período específico
  const calcularTotalPeriodo = (periodo: 'realizado' | 'projetado', tipo: 'faturamento' | 'despesas'): number => {
    console.log(`🔄 Calculando ${tipo} para período ${periodo}`);
    console.log(`📊 Dados recebidos:`, {
      despesasMensais: despesasMensais?.length || 0,
      faturamentoMensal: faturamentoMensal?.length || 0
    });
    
    // Log detalhado dos dados
    if (tipo === 'faturamento' && faturamentoMensal) {
      console.log('💰 Faturamento disponível:', faturamentoMensal.map(f => ({
        nome: f.nome,
        mes: f.mes,
        mesAbsoluto: f.mesAbsoluto,
        valor: f.valor
      })));
      
      // Log específico para 2024
      const faturamento2024 = faturamentoMensal.filter(f => f.nome?.includes('2024'));
      console.log('📅 Faturamento 2024:', faturamento2024.map(f => ({
        nome: f.nome,
        mes: f.mes,
        mesAbsoluto: f.mesAbsoluto,
        valor: f.valor
      })));
    }
    
    if (tipo === 'despesas' && despesasMensais) {
      console.log('💸 Despesas disponíveis:', despesasMensais.map(d => ({
        nome: d.nome,
        mes: d.mes,
        mesAbsoluto: d.mesAbsoluto,
        valor: d.valor
      })));
    }
    
    let total = 0;
    
    if (periodo === 'realizado') {
      // Período realizado: Setembro/2024 até Setembro/2025 (13 meses)
      const mesesRealizado = [
        { ano: 2024, mes: 9 }, // Setembro 2024
        { ano: 2024, mes: 10 }, // Outubro 2024
        { ano: 2024, mes: 11 }, // Novembro 2024
        { ano: 2024, mes: 12 }, // Dezembro 2024
        { ano: 2025, mes: 1 },  // Janeiro 2025
        { ano: 2025, mes: 2 },   // Fevereiro 2025
        { ano: 2025, mes: 3 },   // Março 2025
        { ano: 2025, mes: 4 },   // Abril 2025
        { ano: 2025, mes: 5 },   // Maio 2025
        { ano: 2025, mes: 6 },   // Junho 2025
        { ano: 2025, mes: 7 },   // Julho 2025
        { ano: 2025, mes: 8 },   // Agosto 2025
        { ano: 2025, mes: 9 }    // Setembro 2025
      ];
      
      console.log(`📅 Processando ${mesesRealizado.length} meses do período realizado:`);
      
      mesesRealizado.forEach(({ ano, mes }) => {
        const mesAbsoluto = ano * 12 + mes;
        
        if (tipo === 'faturamento') {
          // Buscar por mesAbsoluto OU por mes+ano no nome OU por nome contendo o mês
          const faturamento = faturamentoMensal?.find(f => {
            // Prioridade 1: mesAbsoluto exato
            if (f.mesAbsoluto === mesAbsoluto) return true;
            
            // Prioridade 2: mes + ano no nome
            if (f.mes === mes && f.nome?.includes(ano.toString())) return true;
            
            // Prioridade 3: nome contendo o mês (fallback)
            const mesesNomes = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
            const nomeMes = mesesNomes[mes - 1];
            if (f.nome?.toLowerCase().includes(nomeMes.toLowerCase()) && f.nome?.includes(ano.toString())) return true;
            
            // Prioridade 4: busca mais flexível para 2024
            if (ano === 2024) {
              // Tentar encontrar por nome do mês + 2024
              if (f.nome?.toLowerCase().includes(nomeMes.toLowerCase()) && f.nome?.includes('2024')) return true;
              
              // Tentar encontrar por padrão "Mês 2024"
              if (f.nome?.toLowerCase().includes(nomeMes.toLowerCase()) && f.nome?.includes('2024')) return true;
            }
            
            return false;
          });
          
          if (faturamento) {
            total += faturamento.valor || 0;
            console.log(`  ✅ ${mes}/${ano}: R$ ${(faturamento.valor || 0).toFixed(2)} (${faturamento.nome})`);
          } else {
            console.log(`  ❌ ${mes}/${ano}: NÃO ENCONTRADO`);
            debugNaoEncontrado(mes, ano, mesAbsoluto, tipo);
          }
        } else if (tipo === 'despesas') {
          // Buscar por mesAbsoluto OU por mes+ano no nome OU por nome contendo o mês
          const despesa = despesasMensais?.find(d => {
            // Prioridade 1: mesAbsoluto exato
            if (d.mesAbsoluto === mesAbsoluto) return true;
            
            // Prioridade 2: mes + ano no nome
            if (d.mes === mes && d.nome?.includes(ano.toString())) return true;
            
            // Prioridade 3: nome contendo o mês (fallback)
            const mesesNomes = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
            const nomeMes = mesesNomes[mes - 1];
            if (d.nome?.toLowerCase().includes(nomeMes.toLowerCase()) && d.nome?.includes(ano.toString())) return true;
            
            return false;
          });
          
          if (despesa) {
            total += despesa.valor || 0;
            console.log(`  ✅ ${mes}/${ano}: R$ ${(despesa.valor || 0).toFixed(2)} (${despesa.nome})`);
          } else {
            console.log(`  ❌ ${mes}/${ano}: NÃO ENCONTRADO`);
            debugNaoEncontrado(mes, ano, mesAbsoluto, tipo);
          }
        }
      });
      
    } else if (periodo === 'projetado') {
      // Período projetado: Outubro/2025 até Agosto/2027 (23 meses)
      const mesesProjetado = [
        { ano: 2025, mes: 10 }, // Outubro 2025
        { ano: 2025, mes: 11 }, // Novembro 2025
        { ano: 2025, mes: 12 }, // Dezembro 2025
        { ano: 2026, mes: 1 },  // Janeiro 2026
        { ano: 2026, mes: 2 },   // Fevereiro 2026
        { ano: 2026, mes: 3 },   // Março 2026
        { ano: 2026, mes: 4 },   // Abril 2026
        { ano: 2026, mes: 5 },   // Maio 2026
        { ano: 2026, mes: 6 },   // Junho 2026
        { ano: 2026, mes: 7 },   // Julho 2026
        { ano: 2026, mes: 8 },   // Agosto 2026
        { ano: 2026, mes: 9 },   // Setembro 2026
        { ano: 2026, mes: 10 },  // Outubro 2026
        { ano: 2026, mes: 11 },  // Novembro 2026
        { ano: 2026, mes: 12 },  // Dezembro 2026
        { ano: 2027, mes: 1 },   // Janeiro 2027
        { ano: 2027, mes: 2 },   // Fevereiro 2027
        { ano: 2027, mes: 3 },   // Março 2027
        { ano: 2027, mes: 4 },   // Abril 2027
        { ano: 2027, mes: 5 },   // Maio 2027
        { ano: 2027, mes: 6 },   // Junho 2027
        { ano: 2027, mes: 7 },   // Julho 2027
        { ano: 2027, mes: 8 }    // Agosto 2027
      ];
      
      console.log(`📅 Processando ${mesesProjetado.length} meses do período projetado:`);
      
      mesesProjetado.forEach(({ ano, mes }) => {
        const mesAbsoluto = ano * 12 + mes;
        
        if (tipo === 'faturamento') {
          // Buscar por mesAbsoluto OU por mes+ano no nome OU por nome contendo o mês
          const faturamento = faturamentoMensal?.find(f => {
            // Prioridade 1: mesAbsoluto exato
            if (f.mesAbsoluto === mesAbsoluto) return true;
            
            // Prioridade 2: mes + ano no nome
            if (f.mes === mes && f.nome?.includes(ano.toString())) return true;
            
            // Prioridade 3: nome contendo o mês (fallback)
            const mesesNomes = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
            const nomeMes = mesesNomes[mes - 1];
            if (f.nome?.toLowerCase().includes(nomeMes.toLowerCase()) && f.nome?.includes(ano.toString())) return true;
            
            return false;
          });
          
          if (faturamento) {
            total += faturamento.valor || 0;
            console.log(`  ✅ ${mes}/${ano}: R$ ${(faturamento.valor || 0).toFixed(2)} (${faturamento.nome})`);
          } else {
            console.log(`  ❌ ${mes}/${ano}: NÃO ENCONTRADO`);
            debugNaoEncontrado(mes, ano, mesAbsoluto, tipo);
          }
        } else if (tipo === 'despesas') {
          // Buscar por mesAbsoluto OU por mes+ano no nome OU por nome contendo o mês
          const despesa = despesasMensais?.find(d => {
            // Prioridade 1: mesAbsoluto exato
            if (d.mesAbsoluto === mesAbsoluto) return true;
            
            // Prioridade 2: mes + ano no nome
            if (d.mes === mes && d.nome?.includes(ano.toString())) return true;
            
            // Prioridade 3: nome contendo o mês (fallback)
            const mesesNomes = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
            const nomeMes = mesesNomes[mes - 1];
            if (d.nome?.toLowerCase().includes(nomeMes.toLowerCase()) && d.nome?.includes(ano.toString())) return true;
            
            return false;
          });
          
          if (despesa) {
            total += despesa.valor || 0;
            console.log(`  ✅ ${mes}/${ano}: R$ ${(despesa.valor || 0).toFixed(2)} (${despesa.nome})`);
          } else {
            console.log(`  ❌ ${mes}/${ano}: NÃO ENCONTRADO`);
            debugNaoEncontrado(mes, ano, mesAbsoluto, tipo);
          }
        }
      });
    }
    
    console.log(`💰 Total ${tipo} (${periodo}): R$ ${total.toFixed(2)}`);
    return total;
  };

  // Função para calcular resultado de um período
  const calcularResultadoPeriodo = (periodo: 'realizado' | 'projetado'): number => {
    const faturamento = calcularTotalPeriodo(periodo, 'faturamento');
    const despesas = calcularTotalPeriodo(periodo, 'despesas');
    return faturamento - despesas;
  };

  // Função para calcular margem de um período
  const calcularMargemPeriodo = (periodo: 'realizado' | 'projetado'): number => {
    const faturamento = calcularTotalPeriodo(periodo, 'faturamento');
    const resultado = calcularResultadoPeriodo(periodo);
    return faturamento > 0 ? (resultado / faturamento) * 100 : 0;
  };

  // Função para calcular margem geral
  const calcularMargemGeral = (): number => {
    const faturamentoTotal = calcularTotalPeriodo('realizado', 'faturamento') + calcularTotalPeriodo('projetado', 'faturamento');
    const resultadoTotal = calcularResultadoPeriodo('realizado') + calcularResultadoPeriodo('projetado');
    return faturamentoTotal > 0 ? (resultadoTotal / faturamentoTotal) * 100 : 0;
  };

  return (
    <Card className="shadow-professional">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Análise Financeira Multi-Anual
          </CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onAbrirFaturamento}
                  className="text-xs"
                >
                  <DollarSign className="h-3 w-3 mr-1" />
                  Faturamento
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onAbrirTimeline}
                  className="text-xs"
                >
                  <Minus className="h-3 w-3 mr-1" />
                  Despesas
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={gerarFaturamento2024}
                  className="text-xs"
                  title="Gerar dados de faturamento para 2024"
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Gerar 2024
                </Button>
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
          {/* MODAL COMPLETAMENTE NOVO - Análise Financeira Multi-Anual */}
          <div className="space-y-6">
            {/* Cabeçalho */}
            <div className="text-center">
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-2">Análise Financeira Multi-Anual</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Análise detalhada por períodos realizados e projetados</p>
            </div>

            {/* Cards de Períodos */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Card Período Realizado */}
              <Card className="border-l-4 border-l-emerald-500 shadow-lg">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                      <CheckCircle className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <div className="font-semibold">Período Realizado</div>
                      <div className="text-xs font-normal text-muted-foreground">Setembro 2024 a Setembro 2025</div>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Métricas Principais */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-3 text-center border border-emerald-200 dark:border-emerald-700">
                      <div className="text-xs text-emerald-700 dark:text-emerald-300 mb-1">Faturamento</div>
                      <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(calcularTotalPeriodo('realizado', 'faturamento'))}
                      </div>
                    </div>
                    <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-3 text-center border border-orange-200 dark:border-orange-700">
                      <div className="text-xs text-orange-700 dark:text-orange-300 mb-1">Despesas</div>
                      <div className="text-lg font-bold text-orange-600 dark:text-orange-400">
                        {formatCurrency(calcularTotalPeriodo('realizado', 'despesas'))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Resultado */}
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3 text-center border border-slate-200 dark:border-slate-600">
                    <div className="text-xs text-muted-foreground mb-1">Resultado Líquido</div>
                    <div className={`text-xl font-bold ${calcularResultadoPeriodo('realizado') >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {formatCurrency(calcularResultadoPeriodo('realizado'))}
                    </div>
                    <div className={`text-xs mt-1 ${calcularMargemPeriodo('realizado') >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {formatPercent(calcularMargemPeriodo('realizado'))} de margem
                    </div>
                  </div>
                  
                  {/* Status */}
                  <div className="flex justify-center">
                    <Badge variant="secondary" className={`${calcularResultadoPeriodo('realizado') >= 0 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'}`}>
                      <CheckCircle className="h-3 w-3 mr-1" />
                      {calcularResultadoPeriodo('realizado') >= 0 ? 'Performance Positiva' : 'Performance Negativa'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Card Período Projetado */}
              <Card className="border-l-4 border-l-blue-500 shadow-lg">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                      <BarChart3 className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-semibold">Período Projetado</div>
                      <div className="text-xs font-normal text-muted-foreground">Outubro 2025 a Agosto 2027</div>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Métricas Principais */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 text-center border border-blue-200 dark:border-blue-700">
                      <div className="text-xs text-blue-700 dark:text-blue-300 mb-1">Faturamento</div>
                      <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                        {formatCurrency(calcularTotalPeriodo('projetado', 'faturamento'))}
                      </div>
                    </div>
                    <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-3 text-center border border-orange-200 dark:border-orange-700">
                      <div className="text-xs text-orange-700 dark:text-orange-300 mb-1">Despesas</div>
                      <div className="text-lg font-bold text-orange-600 dark:text-orange-400">
                        {formatCurrency(calcularTotalPeriodo('projetado', 'despesas'))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Resultado */}
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3 text-center border border-slate-200 dark:border-slate-600">
                    <div className="text-xs text-muted-foreground mb-1">Projeção</div>
                    <div className={`text-xl font-bold ${calcularResultadoPeriodo('projetado') >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {formatCurrency(calcularResultadoPeriodo('projetado'))}
                    </div>
                    <div className={`text-xs mt-1 ${calcularMargemPeriodo('projetado') >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {formatPercent(calcularMargemPeriodo('projetado'))} de margem
                    </div>
                  </div>
                  
                  {/* Status */}
                  <div className="flex justify-center">
                    <Badge variant="secondary" className={`${calcularResultadoPeriodo('projetado') >= 0 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'}`}>
                      <CheckCircle className="h-3 w-3 mr-1" />
                      {calcularResultadoPeriodo('projetado') >= 0 ? 'Projeção Positiva' : 'Projeção Negativa'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Resumo Geral */}
            <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-700 rounded-xl p-6 border border-slate-200 dark:border-slate-600">
              <h4 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4 text-center">Resumo Geral do Projeto</h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-xs text-muted-foreground mb-1">Total Faturamento</div>
                  <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    {formatCurrency(calcularTotalPeriodo('realizado', 'faturamento') + calcularTotalPeriodo('projetado', 'faturamento'))}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-muted-foreground mb-1">Total Despesas</div>
                  <div className="text-lg font-bold text-orange-600 dark:text-orange-400">
                    {formatCurrency(calcularTotalPeriodo('realizado', 'despesas') + calcularTotalPeriodo('projetado', 'despesas'))}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-muted-foreground mb-1">Resultado Total</div>
                  <div className={`text-lg font-bold ${(calcularResultadoPeriodo('realizado') + calcularResultadoPeriodo('projetado')) >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                    {formatCurrency(calcularResultadoPeriodo('realizado') + calcularResultadoPeriodo('projetado'))}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-muted-foreground mb-1">Margem Geral</div>
                  <div className={`text-lg font-bold ${calcularMargemGeral() >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                    {formatPercent(calcularMargemGeral())}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
};

export default TimelineExecutivoNovo;
