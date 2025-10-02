// MSP-FTE Professional Financeiro Tab Component

import React, { useState, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { 
  Calculator, 
  TrendingUp, 
  Users, 
  DollarSign,
  FileText,
  Activity,
  Edit3,
  Calendar,
  TrendingDown,
  Minus,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { Perfil, CustoCalculado, PlanilhaInterna, VariaveisGlobais, DespesaMensal, FaturamentoMensal, Empresa } from '../types';
import { calcularCustoPerfil, calcularCustoUnitarioPlanilha } from '../utils/calculations';
import TimelineExecutivoNovo from './TimelineExecutivoNovo';
import { TimelineModal } from './TimelineModal';
import FaturamentoModal from './FaturamentoModal';

interface ResumoTabProps {
  perfis: Perfil[];
  custosCalculados: Record<string, CustoCalculado>;
  planilhas: Record<string, PlanilhaInterna>;
  variaveisGlobais: VariaveisGlobais;
  empresaAtual: Empresa;
  onSalvarVariaveis: (variaveis: VariaveisGlobais) => void;
  onSalvarEmpresa: (empresa: Empresa) => void;
  onAbrirTimeline?: () => void;
  onAbrirOutrasDespesas?: () => void;
  custoTotalPorMes?: Record<number, number>;
  custoBasePorMes?: Record<number, number>;
  lucroPorMes?: Record<number, number>;
  ajustesPorMes?: Record<number, number>;
  mesReferencia?: number;
  anoReferencia?: number; // ✨ NOVO
  onMesChange?: (mes: number) => void;
  // ✨ NOVO: Para calcular corretamente cada mês
  ftesPorMes?: Record<number, number>;
  perfisAtivosPorMes?: Record<number, number>;
  valorVendaPorMes?: Record<number, number>;
}

export const ResumoTab: React.FC<ResumoTabProps> = ({
  perfis,
  custosCalculados,
  planilhas,
  variaveisGlobais,
  empresaAtual,
  onSalvarVariaveis,
  onSalvarEmpresa,
  onAbrirTimeline,
  onAbrirOutrasDespesas,
  custoTotalPorMes,
  custoBasePorMes: custoBasePorMesProp,
  lucroPorMes: lucroPorMesProp,
  ajustesPorMes: ajustesPorMesProp,
  ftesPorMes: ftesPorMesProp,
  perfisAtivosPorMes: perfisAtivosPorMesProp,
  valorVendaPorMes: valorVendaPorMesProp,
  mesReferencia = new Date().getMonth() + 1,
  anoReferencia, // ✨ NOVO
  onMesChange
}) => {
  console.log('📊 ResumoTab: Props recebidas:', {
    custoTotalPorMes,
    custoBasePorMesProp,
    lucroPorMesProp,
    ajustesPorMesProp,
    ftesPorMesProp,
    perfisAtivosPorMesProp,
    valorVendaPorMesProp
  });
  const getPlanilhasDoMesInterno = useCallback((mes: number): Record<string, PlanilhaInterna> => {
    // Usa as planilhas recebidas para o mês atual quando possível; como fallback, usa o prop planilhas
    // Neste contexto não temos todas as cópias por mês, então o MSPApp envia os valores pré-calculados.
    // Esta função existe apenas para cálculo do custo base por mês abaixo, reutilizando o prop planilhas.
    return planilhas || {};
  }, [planilhas]);
  const [valorContrato, setValorContrato] = useState<number>(variaveisGlobais.valorContrato || 0);
  const [editandoValorContrato, setEditandoValorContrato] = useState(false);
  const [timelineAberto, setTimelineAberto] = useState(false);
  const [faturamentoAberto, setFaturamentoAberto] = useState(false);
  const [perfisExpandidos, setPerfisExpandidos] = useState<string[]>([]);
  const [resumoPerfilColapsado, setResumoPerfilColapsado] = useState(true);
  const [resumoLocalidadeColapsado, setResumoLocalidadeColapsado] = useState(true);

  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  const handleSalvarValorContrato = () => {
    const novasVariaveis = {
      ...variaveisGlobais,
      valorContrato: valorContrato
    };
    onSalvarVariaveis(novasVariaveis);
    setEditandoValorContrato(false);
  };

  const handleCancelarEdicao = () => {
    setValorContrato(variaveisGlobais.valorContrato || 0);
    setEditandoValorContrato(false);
  };

  const handleAbrirTimeline = () => {
    if (onAbrirTimeline) {
      onAbrirTimeline();
    } else {
      setTimelineAberto(true);
    }
  };

  const handleAbrirFaturamento = () => {
    setFaturamentoAberto(true);
  };

  const handleSalvarDespesas = (despesas: DespesaMensal[]) => {
    console.log('🔧 ResumoTab: handleSalvarDespesas recebido:', despesas);
    const novaEmpresa = {
      ...empresaAtual,
      despesasMensais: despesas
    };
    console.log('🔧 ResumoTab: Nova empresa (despesas):', novaEmpresa);
    onSalvarEmpresa(novaEmpresa);
    console.log('🔧 ResumoTab: Fechando modal timeline');
    setTimelineAberto(false);
  };

  const handleSalvarFaturamento = (faturamento: FaturamentoMensal[]) => {
    console.log('🔧 ResumoTab: handleSalvarFaturamento recebido:', faturamento); // Debug
    const novaEmpresa = {
      ...empresaAtual,
      faturamentoMensal: faturamento
    };
    console.log('🔧 ResumoTab: Nova empresa (faturamento):', novaEmpresa); // Debug
    onSalvarEmpresa(novaEmpresa);
    console.log('🔧 ResumoTab: Fechando modal faturamento');
    setFaturamentoAberto(false);
  };

  const togglePerfil = (perfilId: string) => {
    setPerfisExpandidos(prev => 
      prev.includes(perfilId) 
        ? prev.filter(id => id !== perfilId)
        : [...prev, perfilId]
    );
  };

  const expandirTodos = () => {
    setPerfisExpandidos(perfisAtivos.map(p => p.id));
  };

  const colapsarTodos = () => {
    setPerfisExpandidos([]);
  };

  const toggleResumoPerfil = () => {
    setResumoPerfilColapsado(prev => !prev);
  };

  const toggleResumoLocalidade = () => {
    setResumoLocalidadeColapsado(prev => !prev);
  };

  // ✨ NOVO: Preencher automaticamente faturamento quando planilhas/perfis mudam
  useEffect(() => {
    // Só preencher se houver planilhas configuradas
    const planilhasArray = Object.values(planilhas || {});
    if (planilhasArray.length === 0) return;

    // Verificar se há alguma planilha com período configurado
    const planilhaComProjeto = planilhasArray.find(p => 
      p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
      p.projetoInicioMes && p.projetoInicioMes > 0
    );

    if (!planilhaComProjeto) return;

    const inicioProjetoMes = planilhaComProjeto.projetoInicioMes!;
    const inicioProjetoAno = planilhaComProjeto.projetoInicioAno || new Date().getFullYear();
    const duracaoProjeto = planilhaComProjeto.projetoDuracaoMeses!;

    const hoje = new Date();
    const anoAtual = hoje.getFullYear();
    const mesAtual = hoje.getMonth() + 1;

    // Gerar faturamento para todos os meses do projeto
    const faturamentoAtualizado: FaturamentoMensal[] = [];
    const faturamentoExistente = empresaAtual.faturamentoMensal || [];

    for (let i = 0; i < duracaoProjeto; i++) {
      const mesAbsoluto = inicioProjetoMes + i;
      const mes = ((mesAbsoluto - 1) % 12) + 1;
      const ano = inicioProjetoAno + Math.floor((mesAbsoluto - 1) / 12);
      const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
      const nome = `${MESES[mes - 1]} ${ano}`;

      // Verificar se já existe faturamento para este mesAbsoluto
      const existente = faturamentoExistente.find(f => 
        f.mesAbsoluto === mesAbsoluto || 
        (f.mes === mes && f.ano === ano)
      );

      if (existente && existente.valor > 0) {
        // Manter faturamento manual
        faturamentoAtualizado.push(existente);
      } else {
        // Calcular valor de venda para este mês
        const planilhasMes = getPlanilhasDoMesInterno(mes);
        const valorVenda = (perfis || []).reduce((acc, p) => {
          const ativoNoMes = (empresaAtual?.perfisAtivosMensais?.[mes]?.[p.id]) ?? p.ativo;
          if (!ativoNoMes) return acc;
          try {
            const custoUnitarioFinal = calcularCustoUnitarioPlanilha(planilhasMes[p.planilhaInterna], variaveisGlobais) || 0;
            return acc + (custoUnitarioFinal * p.ftes);
          } catch {
            return acc;
          }
        }, 0);

        // ✅ NOVO: Sempre marcar como "Previsto" quando gerado automaticamente
        // Só vira "Real" quando o usuário editar manualmente
        faturamentoAtualizado.push({
          mes,
          ano,
          mesAbsoluto,
          nome,
          valor: valorVenda,
          observacoes: existente?.observacoes || `Previsto - Gerado automaticamente`
        });
      }
    }

    // Verificar se há diferenças significativas
    const temDiferencas = faturamentoAtualizado.some((fatNovo, index) => {
      const fatExistente = faturamentoExistente[index];
      if (!fatExistente) return true; // Novo mês
      if (Math.abs(fatNovo.valor - (fatExistente.valor || 0)) > 0.01) return true; // Valor mudou
      return false;
    });

    // Verificar se o tamanho mudou (novo período de projeto)
    const tamanhoMudou = faturamentoAtualizado.length !== faturamentoExistente.length;

    if (temDiferencas || tamanhoMudou) {
      console.log(`🤖 ResumoTab: Atualizando faturamento automaticamente`, {
        mesesGerados: faturamentoAtualizado.length,
        mesesExistentes: faturamentoExistente.length,
        temDiferencas,
        tamanhoMudou,
        amostra: faturamentoAtualizado.slice(0, 3).map(f => ({ 
          mes: f.mes, 
          ano: f.ano, 
          valor: f.valor.toFixed(2),
          tipo: f.observacoes?.includes('Real') ? 'Real' : 'Previsto'
        }))
      });

      const novaEmpresa = {
        ...empresaAtual,
        faturamentoMensal: faturamentoAtualizado
      };
      onSalvarEmpresa(novaEmpresa);
    } else {
      console.log('🔒 ResumoTab: Faturamento não mudou - mantendo dados existentes');
    }
  }, [planilhas, perfis, empresaAtual?.perfisAtivosMensais]);

  // Função para resolver o nome do perfil baseado na planilha
  const resolverNomePerfil = (perfil: Perfil) => {
    const planilha = planilhas[perfil.planilhaInterna];
    return planilha?.nome || perfil.perfil;
  };

  const perfisAtivos = perfis.filter(p => p.ativo);
  
  const totalFTEs = perfisAtivos.reduce((total, perfil) => total + perfil.ftes, 0);
  const custoTotalGeral = perfisAtivos.reduce((total, perfil) => {
    const custo = custosCalculados[perfil.id];
    return total + (custo?.custoTotal || 0);
  }, 0);
  const custoMedioPorFTE = totalFTEs > 0 ? custoTotalGeral / totalFTEs : 0;
  
  // Cálculo do lucro total (soma dos lucros das planilhas)
  const lucroTotal = perfisAtivos.reduce((total, perfil) => {
    const custo = custosCalculados[perfil.id];
    const lucroUnitario = custo?.detalhes?.lucro || 0;
    return total + (lucroUnitario * perfil.ftes);
  }, 0);
  
  // Cálculo da margem percentual baseada no valor do contrato
  const valorContratoAtual = variaveisGlobais.valorContrato || 0;
  const margemPercentual = valorContratoAtual > 0 ? (lucroTotal / valorContratoAtual) * 100 : 0;

  // Cálculos de diferença baseados nas despesas mensais da empresa atual
  const despesasMensais = empresaAtual.despesasMensais || [];
  const totalDespesas = despesasMensais.reduce((total, despesa) => total + despesa.valor, 0);
  const diferencaContrato = valorContratoAtual - totalDespesas;
  const margemAposDespesas = valorContratoAtual > 0 ? (diferencaContrato / valorContratoAtual) * 100 : 0;

  // Agrupar por localidade
  const porLocalidade = perfisAtivos.reduce((acc, perfil) => {
    const custo = custosCalculados[perfil.id];
    if (!acc[perfil.localidade]) {
      acc[perfil.localidade] = {
        ftes: 0,
        custoTotal: 0,
        perfis: []
      };
    }
    acc[perfil.localidade].ftes += perfil.ftes;
    acc[perfil.localidade].custoTotal += custo?.custoTotal || 0;
    acc[perfil.localidade].perfis.push(perfil);
    return acc;
  }, {} as Record<string, { ftes: number; custoTotal: number; perfis: Perfil[] }>);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Timeline Executivo */}
      
      <TimelineExecutivoNovo
        totalFTEs={totalFTEs}
        perfisAtivos={perfisAtivos.length}
        custoMedioPorFTE={custoMedioPorFTE}
        custoTotalGeral={custoTotalGeral}
        valorContrato={valorContratoAtual}
        lucroTotal={lucroTotal}
        despesasMensais={despesasMensais}
        faturamentoMensal={empresaAtual.faturamentoMensal || []}
        perfisAtivosLista={perfisAtivos}
        custoTotalPorMes={custoTotalPorMes}
        custoBasePorMes={custoBasePorMesProp || (() => {
          // Fallback: recalcular se não foi passado
          console.warn('⚠️ ResumoTab: custoBasePorMes não foi passado, recalculando localmente (pode estar incorreto para planilhas mensais)');
          const mapa: Record<number, number> = {};
          for (let m = 1; m <= 12; m++) {
            const planilhasMes = getPlanilhasDoMesInterno(m);
            const totalBase = (perfis || []).reduce((acc, p) => {
              const ativoNoMes = (empresaAtual?.perfisAtivosMensais?.[m]?.[p.id]) ?? p.ativo;
              if (!ativoNoMes) return acc;
              try {
                const calc = calcularCustoPerfil(p, planilhasMes || {}, variaveisGlobais);
                const detalhes: any = calc?.detalhes || {};
                const lucro = (detalhes.lucro || 0) * (p.ftes || 0);
                const valorAdicional = detalhes.valorAdicional || 0;
                const fatorAjuste = detalhes.fatorAjuste || 1;
                const desconto = detalhes.desconto || 0;
                const ajusteFator = (calc?.custoTotal || 0) * (fatorAjuste - 1);
                const ajustesComerciais = (valorAdicional + ajusteFator + desconto) * (p.ftes || 0);
                const base = (calc?.custoTotal || 0) - lucro - ajustesComerciais;
                return acc + Math.max(base, 0);
              } catch {
                return acc;
              }
            }, 0);
            mapa[m] = totalBase;
          }
          return mapa;
        })()}
        lucroPorMes={lucroPorMesProp || (() => {
          // Fallback: recalcular se não foi passado
          console.warn('⚠️ ResumoTab: lucroPorMes não foi passado, recalculando localmente (pode estar incorreto para planilhas mensais)');
          const mapa: Record<number, number> = {};
          for (let m = 1; m <= 12; m++) {
            const planilhasMes = getPlanilhasDoMesInterno(m);
            const total = (perfis || []).reduce((acc, p) => {
              const ativoNoMes = (empresaAtual?.perfisAtivosMensais?.[m]?.[p.id]) ?? p.ativo;
              if (!ativoNoMes) return acc;
              try {
                const calc = calcularCustoPerfil(p, planilhasMes || {}, variaveisGlobais);
                const detalhes: any = calc?.detalhes || {};
                return acc + (detalhes.lucro || 0) * (p.ftes || 0);
              } catch { return acc; }
            }, 0);
            mapa[m] = total;
          }
          return mapa;
        })()}
        ajustesPorMes={ajustesPorMesProp || (() => {
          // Fallback: recalcular se não foi passado
          console.warn('⚠️ ResumoTab: ajustesPorMes não foi passado, recalculando localmente (pode estar incorreto para planilhas mensais)');
          const mapa: Record<number, number> = {};
          for (let m = 1; m <= 12; m++) {
            const planilhasMes = getPlanilhasDoMesInterno(m);
            const total = (perfis || []).reduce((acc, p) => {
              const ativoNoMes = (empresaAtual?.perfisAtivosMensais?.[m]?.[p.id]) ?? p.ativo;
              if (!ativoNoMes) return acc;
              try {
                const calc = calcularCustoPerfil(p, planilhasMes || {}, variaveisGlobais);
                const detalhes: any = calc?.detalhes || {};
                const valorAdicional = detalhes.valorAdicional || 0;
                const fatorAjuste = detalhes.fatorAjuste || 1;
                const desconto = detalhes.desconto || 0;
                const ajusteFator = (calc?.custoTotal || 0) * (fatorAjuste - 1);
                const ajustesComerciais = (valorAdicional + ajusteFator + desconto) * (p.ftes || 0);
                return acc + ajustesComerciais;
              } catch { return acc; }
            }, 0);
            mapa[m] = total;
          }
          return mapa;
        })()}
        ftesPorMes={ftesPorMesProp || (() => {
          // Fallback: recalcular se não foi passado
          console.warn('⚠️ ResumoTab: ftesPorMes não foi passado, recalculando localmente');
          const mapa: Record<number, number> = {};
          for (let m = 1; m <= 12; m++) {
            mapa[m] = perfis
              .filter(p => (empresaAtual?.perfisAtivosMensais?.[m]?.[p.id]) ?? p.ativo)
              .reduce((acc, p) => acc + (p.ftes || 0), 0);
          }
          return mapa;
        })()}
        perfisAtivosPorMes={perfisAtivosPorMesProp || (() => {
          // Fallback: recalcular se não foi passado
          console.warn('⚠️ ResumoTab: perfisAtivosPorMes não foi passado, recalculando localmente');
          const mapa: Record<number, number> = {};
          for (let m = 1; m <= 12; m++) {
            mapa[m] = perfis.filter(p => (empresaAtual?.perfisAtivosMensais?.[m]?.[p.id]) ?? p.ativo).length;
          }
          return mapa;
        })()}
        onEditarValorContrato={() => setEditandoValorContrato(true)}
        onAbrirTimeline={handleAbrirTimeline}
        onAbrirFaturamento={handleAbrirFaturamento}
        onAbrirOutrasDespesas={onAbrirOutrasDespesas}
        onSalvarDespesas={handleSalvarDespesas}
        onSalvarFaturamento={handleSalvarFaturamento}
        mesAtualProp={mesReferencia}
        anoReferencia={anoReferencia}
        onChangeMes={(novo) => {
          if (onMesChange) onMesChange(novo);
        }}
        planilhasInternas={empresaAtual?.planilhasInternas || {}}
        valorVendaPorMes={valorVendaPorMesProp || (() => {
          // Fallback: recalcular se não foi passado
          console.warn('⚠️ ResumoTab: valorVendaPorMes não foi passado, recalculando localmente (pode estar incorreto para planilhas mensais)');
          const mapa: Record<number, number> = {};
          for (let m = 1; m <= 12; m++) {
            const planilhasMes = getPlanilhasDoMesInterno(m);
            const totalVendaDoMes = (perfis || []).reduce((acc, p) => {
              const ativoNoMes = (empresaAtual?.perfisAtivosMensais?.[m]?.[p.id]) ?? p.ativo;
              if (!ativoNoMes) return acc;
              try {
                // Usar a mesma função que PlanilhasTab para garantir consistência
                const custoUnitarioFinal = calcularCustoUnitarioPlanilha(planilhasMes[p.planilhaInterna], variaveisGlobais) || 0;
                const valorVendaTotal = custoUnitarioFinal * (p.ftes || 0);
                return acc + valorVendaTotal;
              } catch {
                return acc;
              }
            }, 0);
            mapa[m] = totalVendaDoMes;
          }
          return mapa;
        })()}
      />

      {/* Botão para abrir timeline quando não há despesas */}
      {totalDespesas === 0 && (
        <Card className="shadow-professional border-dashed">
          <CardContent className="p-6 text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Timeline de Despesas Mensais</h3>
            <p className="text-muted-foreground mb-4">
              Configure as despesas do contrato mês a mês para análise detalhada
            </p>
            <Button 
              onClick={handleAbrirTimeline}
              className="flex items-center gap-2"
            >
              <Calendar className="h-4 w-4" />
              Configurar Timeline
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Resumo por Perfil - Accordion */}
      <Card className="shadow-professional">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleResumoPerfil}
                className="p-1 h-auto hover:bg-muted/50"
              >
                {resumoPerfilColapsado ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Resumo por Perfil
                <Badge variant="secondary" className="ml-2">
                  {perfisAtivos.length} perfis
                </Badge>
              </CardTitle>
            </div>
            {!resumoPerfilColapsado && (
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={expandirTodos}
                  className="flex items-center gap-1"
                >
                  <ChevronDown className="h-4 w-4" />
                  Expandir Todos
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={colapsarTodos}
                  className="flex items-center gap-1"
                >
                  <ChevronRight className="h-4 w-4" />
                  Colapsar Todos
                </Button>
              </div>
                )}
              </div>
        </CardHeader>
        {!resumoPerfilColapsado && (
        <CardContent>
          {perfisAtivos.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Nenhum perfil ativo encontrado</p>
            </div>
          ) : (
              <div className="space-y-4">
                <Accordion type="multiple" value={perfisExpandidos} onValueChange={setPerfisExpandidos}>
                  {perfisAtivos.map((perfil) => {
                    const custo = custosCalculados[perfil.id];
                    const isExpanded = perfisExpandidos.includes(perfil.id);
                    const ativoNoMes = (empresaAtual?.perfisAtivosMensais?.[mesReferencia]?.[perfil.id]) ?? perfil.ativo;
                    
                    return (
                      <AccordionItem key={perfil.id} value={perfil.id} className="border border-border rounded-lg">
                        <AccordionTrigger className="px-4 py-3 hover:no-underline">
                          <div className="flex items-center justify-between w-full pr-4">
                            <div className="flex items-center gap-4">
                              <div className="text-left">
                            <p className="font-medium text-foreground">{resolverNomePerfil(perfil)}</p>
                                <p className="text-sm text-muted-foreground">{perfil.localidade}</p>
                          </div>
                          {ativoNoMes ? (
                            <Badge className="bg-success text-success-foreground">Ativo</Badge>
                          ) : (
                            <Badge className="bg-yellow-200 text-yellow-800">Inativa</Badge>
                          )}
                            </div>
                            <div className="flex items-center gap-6 text-right">
                              <div>
                                <p className="text-sm text-muted-foreground">FTEs</p>
                                <p className="font-medium">{perfil.ftes.toFixed(1)}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Custo Unitário</p>
                                <p className="font-medium">{formatCurrency(custo?.custoUnitario || 0)}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Custo Total</p>
                                <p className="font-bold text-success text-lg">{formatCurrency(custo?.custoTotal || 0)}</p>
                              </div>
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-4 pb-4">
                          <div className="bg-muted/30 rounded-lg p-4 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              <div className="space-y-2">
                                <h4 className="font-semibold text-sm text-muted-foreground">Informações Básicas</h4>
                                <div className="space-y-1 text-sm">
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Perfil:</span>
                                    <span className="font-medium">{resolverNomePerfil(perfil)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Localidade:</span>
                                    <span className="font-medium">{perfil.localidade}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Planilha:</span>
                                    <span className="font-medium">{perfil.planilhaInterna}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">FTEs:</span>
                                    <span className="font-medium">{perfil.ftes.toFixed(1)}</span>
                                  </div>
                                </div>
                              </div>
                              
                              <div className="space-y-2">
                                <h4 className="font-semibold text-sm text-muted-foreground">Custos</h4>
                                <div className="space-y-1 text-sm">
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Custo Unitário:</span>
                                    <span className="font-medium">{formatCurrency(custo?.custoUnitario || 0)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Custo Total:</span>
                                    <span className="font-bold text-success">{formatCurrency(custo?.custoTotal || 0)}</span>
                                  </div>
                                </div>
                              </div>
                              
                              <div className="space-y-2">
                                <h4 className="font-semibold text-sm text-muted-foreground">Detalhamento</h4>
                                <div className="space-y-1 text-sm">
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Salário Base:</span>
                                    <span className="font-medium">{formatCurrency(custo?.detalhes?.salarioBase || 0)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Encargos:</span>
                                    <span className="font-medium">{formatCurrency(custo?.detalhes?.encargos || 0)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Benefícios:</span>
                                    <span className="font-medium">{formatCurrency(custo?.detalhes?.beneficios || 0)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Lucro:</span>
                                    <span className="font-medium text-green-600">{formatCurrency(custo?.detalhes?.lucro || 0)}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
                
                {/* Resumo Total */}
                <Card className="border-t-2 border-primary bg-primary/5">
                  <CardContent className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
                      <div>
                        <p className="text-sm text-muted-foreground">Total FTEs</p>
                        <p className="text-xl font-bold text-primary">{totalFTEs.toFixed(1)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Custo Médio/FTE</p>
                        <p className="text-xl font-bold text-primary">{formatCurrency(custoMedioPorFTE)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Custo Total</p>
                        <p className="text-2xl font-bold text-primary">{formatCurrency(custoTotalGeral)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Perfis Ativos</p>
                        <p className="text-xl font-bold text-primary">{perfisAtivos.length}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
            </div>
          )}
        </CardContent>
        )}
      </Card>

      {/* Resumo por Localidade */}
      {Object.keys(porLocalidade).length > 1 && (
        <Card className="shadow-professional">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleResumoLocalidade}
                  className="p-1 h-auto hover:bg-muted/50"
                >
                  {resumoLocalidadeColapsado ? (
                    <ChevronRight className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </Button>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Resumo por Localidade
                  <Badge variant="secondary" className="ml-2">
                    {Object.keys(porLocalidade).length} localidades
                  </Badge>
            </CardTitle>
              </div>
            </div>
          </CardHeader>
          {!resumoLocalidadeColapsado && (
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(porLocalidade).map(([localidade, dados]) => (
                <Card key={localidade} className="border border-border/50">
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-foreground mb-2">{localidade}</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Perfis:</span>
                        <span className="font-medium">{dados.perfis.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">FTEs:</span>
                        <span className="font-medium">{dados.ftes.toFixed(1)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Custo Total:</span>
                        <span className="font-bold text-success">{formatCurrency(dados.custoTotal)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
          )}
        </Card>
      )}

      {/* Modal do Timeline */}
      <TimelineModal
        aberto={timelineAberto}
        onClose={() => setTimelineAberto(false)}
        valorContrato={valorContratoAtual}
        custoTotal={custoTotalGeral}
        custoTotalPorMes={custoTotalPorMes}
        custoBasePorMes={custoBasePorMesProp}
        onSalvarDespesas={handleSalvarDespesas}
        despesasExistentes={despesasMensais}
        planilhasInternas={empresaAtual?.planilhasInternas || {}}
      />

      {/* Modal do Faturamento */}
      <FaturamentoModal
        aberto={faturamentoAberto}
        onClose={() => setFaturamentoAberto(false)}
        onSalvarFaturamento={handleSalvarFaturamento}
        faturamentoExistentes={empresaAtual.faturamentoMensal || []}
        planilhasInternas={empresaAtual?.planilhasInternas || {}}
        valorVendaPorMes={valorVendaPorMesProp || (() => {
          // ✨ Fallback: Calcular valor de venda por mês para preenchimento automático
          console.warn('⚠️ ResumoTab: valorVendaPorMes não foi passado para FaturamentoModal, recalculando localmente');
          const mapa: Record<number, number> = {};
          for (let m = 1; m <= 12; m++) {
            const planilhasMes = getPlanilhasDoMesInterno(m);
            const totalVendaDoMes = (perfis || []).reduce((acc, p) => {
              const ativoNoMes = (empresaAtual?.perfisAtivosMensais?.[m]?.[p.id]) ?? p.ativo;
              if (!ativoNoMes) return acc;
              try {
                const custoUnitarioFinal = calcularCustoUnitarioPlanilha(planilhasMes[p.planilhaInterna], variaveisGlobais) || 0;
                const valorVendaTotal = custoUnitarioFinal * (p.ftes || 0);
                return acc + valorVendaTotal;
              } catch {
                return acc;
              }
            }, 0);
            mapa[m] = totalVendaDoMes;
          }
          return mapa;
        })()}
      />
    </div>
  );
};