// MSP-FTE Professional Resumo Tab Component

import React, { useState } from 'react';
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
import TimelineExecutivo from './TimelineExecutivo';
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
  onAbrirOutrasDespesas
}) => {
  const [valorContrato, setValorContrato] = useState<number>(variaveisGlobais.valorContrato || 0);
  const [editandoValorContrato, setEditandoValorContrato] = useState(false);
  const [timelineAberto, setTimelineAberto] = useState(false);
  const [faturamentoAberto, setFaturamentoAberto] = useState(false);
  const [perfisExpandidos, setPerfisExpandidos] = useState<string[]>([]);
  const [resumoPerfilColapsado, setResumoPerfilColapsado] = useState(false);
  const [resumoLocalidadeColapsado, setResumoLocalidadeColapsado] = useState(false);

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
      <TimelineExecutivo
        totalFTEs={totalFTEs}
        perfisAtivos={perfisAtivos.length}
        custoMedioPorFTE={custoMedioPorFTE}
        custoTotalGeral={custoTotalGeral}
        valorContrato={valorContratoAtual}
        lucroTotal={lucroTotal}
        despesasMensais={despesasMensais}
        faturamentoMensal={empresaAtual.faturamentoMensal || []}
        onEditarValorContrato={() => setEditandoValorContrato(true)}
        onAbrirTimeline={handleAbrirTimeline}
        onAbrirFaturamento={handleAbrirFaturamento}
        onAbrirOutrasDespesas={onAbrirOutrasDespesas}
        onSalvarDespesas={handleSalvarDespesas}
        onSalvarFaturamento={handleSalvarFaturamento}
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
                    
                    return (
                      <AccordionItem key={perfil.id} value={perfil.id} className="border border-border rounded-lg">
                        <AccordionTrigger className="px-4 py-3 hover:no-underline">
                          <div className="flex items-center justify-between w-full pr-4">
                            <div className="flex items-center gap-4">
                              <div className="text-left">
                            <p className="font-medium text-foreground">{resolverNomePerfil(perfil)}</p>
                                <p className="text-sm text-muted-foreground">{perfil.localidade}</p>
                          </div>
                          <Badge className="bg-success text-success-foreground">
                            Ativo
                          </Badge>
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
        onSalvarDespesas={handleSalvarDespesas}
        despesasExistentes={despesasMensais}
      />

      {/* Modal do Faturamento */}
      <FaturamentoModal
        aberto={faturamentoAberto}
        onClose={() => setFaturamentoAberto(false)}
        onSalvarFaturamento={handleSalvarFaturamento}
        faturamentoExistentes={empresaAtual.faturamentoMensal || []}
      />
    </div>
  );
};