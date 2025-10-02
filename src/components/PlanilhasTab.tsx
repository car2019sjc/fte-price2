// MSP-FTE Professional Planilhas Tab Component

import React, { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileSpreadsheet, 
  Edit3, 
  Plus, 
  Calculator, 
  Clock, 
  TrendingUp,
  Users,
  DollarSign 
} from 'lucide-react';
import { PlanilhaInterna, VariaveisGlobais, Perfil } from '../types';
import { calcularCustoUnitarioPlanilha, calcularDetalhesPlanilha } from '../utils/calculations';

interface PlanilhasTabProps {
  planilhas: Record<string, PlanilhaInterna>;
  variaveisGlobais: VariaveisGlobais;
  perfis?: Perfil[];
  mesReferencia?: number;
  anoReferencia?: number; // ✨ NOVO: Ano de referência do AppState
  onMesChange?: (mes: number) => void;
  perfisAtivosMensais?: Record<number, Record<string, boolean>>;
  onSalvarTimelineMes?: (mes: number, valor: number) => void;
  faturamentoMensal?: { mes: number; nome: string; valor: number }[];
  onEditarPlanilha: (key: string, planilha: PlanilhaInterna) => void;
  onNovaPlanilha: () => void;
  onAlternarPerfisDaPlanilha?: (planilhaKey: string, ativo: boolean) => void;
  onExcluirPlanilha?: (planilhaKey: string) => void;
  onClonarPlanilha?: (planilhaKey: string) => void;
  onCriarPerfilAtivo?: (planilhaKey: string) => void;
}

export const PlanilhasTab: React.FC<PlanilhasTabProps> = ({
  planilhas,
  variaveisGlobais,
  perfis,
  mesReferencia = new Date().getMonth() + 1,
  anoReferencia, // ✨ NOVO
  onMesChange,
  perfisAtivosMensais,
  onSalvarTimelineMes,
  faturamentoMensal,
  onEditarPlanilha,
  onNovaPlanilha,
  onAlternarPerfisDaPlanilha,
  onExcluirPlanilha,
  onClonarPlanilha,
  onCriarPerfilAtivo
}) => {
  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Não definido';
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateString));
  };

  const planilhasArray = Object.entries(planilhas);

  const MESES = [
    'Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'
  ];

  const hojeMes = new Date().getMonth() + 1;
  const hojeAno = new Date().getFullYear();

  // Função para gerar os meses do projeto
  const gerarMesesDoProjeto = () => {
    const planilhasArray = Object.values(planilhas);
    
    // Se não há planilhas, mostrar meses padrão do ano
    if (planilhasArray.length === 0) {
      return MESES.map((nome, idx) => ({
        numero: idx + 1,
        nome,
        ano: variaveisGlobais.anoReferencia || hojeAno,
        isPrevisto: (idx + 1) > hojeMes
      }));
    }

    // Pegar a primeira planilha com configuração de projeto
    const planilhaComProjeto = planilhasArray.find(p => 
      p.projetoInicioMes && p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0
    );

    // Se não há projeto configurado, mostrar meses padrão
    if (!planilhaComProjeto) {
      return MESES.map((nome, idx) => ({
        numero: idx + 1,
        nome,
        ano: variaveisGlobais.anoReferencia || hojeAno,
        isPrevisto: (idx + 1) > hojeMes
      }));
    }

    const inicioProjetoMes = planilhaComProjeto.projetoInicioMes!;
    const inicioProjetoAno = planilhaComProjeto.projetoInicioAno || variaveisGlobais.anoReferencia || hojeAno;
    const duracaoProjeto = planilhaComProjeto.projetoDuracaoMeses!;
    
    // Gerar lista de meses do projeto
    const mesesProjeto = [];
    
    for (let i = 0; i < duracaoProjeto; i++) {
      const mesAbsoluto = inicioProjetoMes + i;
      const mesNumero = ((mesAbsoluto - 1) % 12) + 1;
      const anoReal = inicioProjetoAno + Math.floor((mesAbsoluto - 1) / 12);
      const nomeMes = MESES[mesNumero - 1];
      
      // Verificar se é previsto (futuro)
      const isPrevisto = anoReal > hojeAno || (anoReal === hojeAno && mesNumero > hojeMes);
      
      mesesProjeto.push({
        numero: mesNumero,
        nome: nomeMes,
        ano: anoReal,
        isPrevisto,
        mesAbsoluto: inicioProjetoMes + i, // Para identificação única
        posicaoNoProjeto: i + 1 // Posição sequencial no projeto (1, 2, 3, ...)
      });
    }
    
    return mesesProjeto;
  };

  const mesesDoProjeto = gerarMesesDoProjeto();

  // Calcular mesAbsoluto atual baseado em mesReferencia e anoReferencia
  const mesAbsolutoAtual = useMemo(() => {
    console.log(`🔍 PlanilhasTab: Calculando mesAbsolutoAtual - mesReferencia: ${mesReferencia}, anoReferencia: ${anoReferencia}`);
    console.log(`🔍 PlanilhasTab: Meses disponíveis:`, mesesDoProjeto.map(m => ({ mes: m.numero, ano: m.ano, mesAbsoluto: m.mesAbsoluto })));
    
    // Encontrar todos os meses que correspondem ao mesReferencia
    const ocorrencias = mesesDoProjeto.filter(m => m.numero === mesReferencia);
    
    console.log(`🔍 PlanilhasTab: Ocorrências do mês ${mesReferencia}:`, ocorrencias);
    
    // ✅ PRIORIDADE 1: Usar anoReferencia do AppState (prop)
    if (ocorrencias.length > 1 && anoReferencia) {
      const comAnoCorreto = ocorrencias.find(m => m.ano === anoReferencia);
      if (comAnoCorreto) {
        console.log(`✅ PlanilhasTab: Usando mês com ano correto (AppState): ${comAnoCorreto.mesAbsoluto} (${comAnoCorreto.nome} ${comAnoCorreto.ano})`);
        return comAnoCorreto.mesAbsoluto;
      }
    }
    
    // ✅ PRIORIDADE 2: Usar anoReferencia das variáveis globais
    if (ocorrencias.length > 1 && variaveisGlobais.anoReferencia) {
      const comAnoCorreto = ocorrencias.find(m => m.ano === variaveisGlobais.anoReferencia);
      if (comAnoCorreto) {
        console.log(`✅ PlanilhasTab: Usando mês com ano correto (VariaveisGlobais): ${comAnoCorreto.mesAbsoluto}`);
        return comAnoCorreto.mesAbsoluto;
      }
    }
    
    // Se não há ano definido ou não encontrou, usar a primeira ocorrência
    if (ocorrencias.length > 0) {
      console.log(`✅ PlanilhasTab: Usando primeira ocorrência: ${ocorrencias[0].mesAbsoluto} (${ocorrencias[0].nome} ${ocorrencias[0].ano})`);
      return ocorrencias[0].mesAbsoluto;
    }
    
    // Fallback completo
    console.log(`⚠️ PlanilhasTab: Fallback - usando mesReferencia: ${mesReferencia}`);
    return mesReferencia;
  }, [mesesDoProjeto, mesReferencia, anoReferencia, variaveisGlobais.anoReferencia]);

  const calcularTotalMesAtual = (): number => {
    const perfisLista = perfis || [];
    const ativosNoMes = perfisLista.filter(p => (perfisAtivosMensais?.[mesReferencia]?.[p.id]) ?? p.ativo);
    return ativosNoMes.reduce((acc, p) => {
      try {
        const detalhes = calcularDetalhesPlanilha(planilhas[p.planilhaInterna], variaveisGlobais);
        const custoUnitarioFinal = calcularCustoUnitarioPlanilha(planilhas[p.planilhaInterna], variaveisGlobais) || 0;
        const lucro = detalhes?.lucro || 0;
        const valorAdicional = detalhes?.valorAdicional || 0;
        const fatorAjuste = detalhes?.fatorAjuste || 1;
        const desconto = detalhes?.desconto || 0;
        const ajusteFator = custoUnitarioFinal * (fatorAjuste - 1);
        const ajustesComerciais = valorAdicional + ajusteFator + desconto;
        const baseSemLucroEAjustes = Math.max(custoUnitarioFinal - lucro - ajustesComerciais, 0);
        const total = baseSemLucroEAjustes * (p.ftes || 0);
        return acc + total;
      } catch {
        return acc;
      }
    }, 0);
  };

  const calcularFTEsMesAtual = (): number => {
    const perfisLista = perfis || [];
    return perfisLista
      .filter(p => (perfisAtivosMensais?.[mesReferencia]?.[p.id]) ?? p.ativo)
      .reduce((acc, p) => acc + (p.ftes || 0), 0);
  };

  const obterFaturamentoMesAtual = (): number => {
    const item = (faturamentoMensal || []).find(f => f.mes === mesReferencia);
    const faturamentoManual = item?.valor || 0;
    
    // ✅ CORRIGIDO: Se não há faturamento manual configurado, usar o Valor de Venda (soma de todas as planilhas)
    if (faturamentoManual === 0) {
      console.log(`⚠️ PlanilhasTab: Faturamento não configurado para mês ${mesReferencia}, usando Valor de Venda como fallback`);
      return calcularValorVendaMesAtual();
    }
    
    return faturamentoManual;
  };

  const calcularValorVendaMesAtual = (): number => {
    const perfisLista = perfis || [];
    const ativosNoMes = perfisLista.filter(p => (perfisAtivosMensais?.[mesReferencia]?.[p.id]) ?? p.ativo);
    return ativosNoMes.reduce((acc, p) => {
      try {
        const custoUnitarioFinal = calcularCustoUnitarioPlanilha(planilhas[p.planilhaInterna], variaveisGlobais) || 0;
        const valorVendaTotal = custoUnitarioFinal * (p.ftes || 0);
        return acc + valorVendaTotal;
      } catch {
        return acc;
      }
    }, 0);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="heading-lg">Planilhas de Custos</h2>
          <p className="text-muted-foreground">
            Gerencie as planilhas base para cálculo de custos profissionais
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-orange-200 px-3 py-2 rounded-md">
            <span className="text-sm text-muted-foreground font-bold">Mês de Referência</span>
            <select
              aria-label="Mês de Referência"
              className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={mesAbsolutoAtual}
              onChange={(e) => {
                const mesAbsolutoSelecionado = parseInt(e.target.value);
                if (onMesChange) {
                  onMesChange(mesAbsolutoSelecionado);
                }
              }}
            >
              {mesesDoProjeto.map((mes, idx) => (
                <option key={`${mes.numero}-${mes.ano}-${idx}`} value={mes.mesAbsoluto}>
                  {mes.nome} {mes.ano}{mes.isPrevisto ? ' — Previsto' : ''}
                </option>
              ))}
            </select>
          </div>
          {onSalvarTimelineMes && (
            <Button
              variant="outline"
              onClick={() => {
                const total = calcularTotalMesAtual();
                onSalvarTimelineMes(mesReferencia, total);
              }}
            >
              Salvar mês na Timeline
            </Button>
          )}
        <Button 
          onClick={onNovaPlanilha}
          className="bg-gradient-primary hover:opacity-90 transition-professional shadow-elevated"
        >
          <Plus className="mr-2 h-4 w-4" />
          Nova Planilha
        </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="shadow-professional border-l-4 border-l-primary">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-lg">
                <FileSpreadsheet className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{planilhasArray.length}</p>
                <p className="text-sm text-muted-foreground">Total de Planilhas</p>
              </div>
            </div>
          </CardContent>
        </Card>
        {/* FTEs do mês */}
        <Card className="shadow-professional border-l-4 border-l-success">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-success/10 p-2 rounded-lg">
                <Users className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{calcularFTEsMesAtual().toFixed(1)}</p>
                <p className="text-sm text-muted-foreground">FTEs ({MESES[mesReferencia-1]})</p>
              </div>
            </div>
          </CardContent>
        </Card>
        {/* Custo Total do mês */}
        <Card className="shadow-professional border-l-4 border-l-warning">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-warning/10 p-2 rounded-lg">
                <Calculator className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{formatCurrency(calcularTotalMesAtual())}</p>
                <p className="text-sm text-muted-foreground">Custo Total ({MESES[mesReferencia-1]})</p>
                {/* Detalhe das exclusões: Lucro e Ajustes */}
                {(() => {
                  try {
                    const perfisLista = perfis || [];
                    const ativosNoMes = perfisLista.filter(p => (perfisAtivosMensais?.[mesReferencia]?.[p.id]) ?? p.ativo);
                    let totalLucro = 0; let totalAjustes = 0;
                    ativosNoMes.forEach(p => {
                      const det = calcularDetalhesPlanilha(planilhas[p.planilhaInterna], variaveisGlobais);
                      const custoUnitario = calcularCustoUnitarioPlanilha(planilhas[p.planilhaInterna], variaveisGlobais) || 0;
                      const lucro = (det?.lucro || 0) * (p.ftes || 0);
                      const valorAdicional = det?.valorAdicional || 0;
                      const fatorAjuste = det?.fatorAjuste || 1;
                      const desconto = det?.desconto || 0;
                      const ajusteFator = custoUnitario * (fatorAjuste - 1);
                      const ajustes = (valorAdicional + ajusteFator + desconto) * (p.ftes || 0);
                      totalLucro += Math.max(lucro, 0);
                      totalAjustes += Math.max(ajustes, 0);
                    });
                    const totalExcluidos = totalLucro + totalAjustes;
                    return (
                      <p className="text-xs text-muted-foreground">
                        Base (sem Lucro/Ajustes) • Excluídos: {formatCurrency(totalExcluidos)} — Lucro: {formatCurrency(totalLucro)} • Ajustes: {formatCurrency(totalAjustes)}
                      </p>
                    );
                  } catch {
                    return null;
                  }
                })()}
              </div>
            </div>
          </CardContent>
        </Card>
        {/* Faturamento do mês */}
        <Card className="shadow-professional border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-500/10 p-2 rounded-lg">
                <TrendingUp className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{formatCurrency(obterFaturamentoMesAtual())}</p>
                <p className="text-sm text-muted-foreground">Faturamento ({MESES[mesReferencia-1]})</p>
              </div>
            </div>
          </CardContent>
        </Card>
        {/* Valor de Venda do mês */}
        <Card className="shadow-professional border-l-4 border-l-green-600">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-green-600/10 p-2 rounded-lg">
                <DollarSign className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{formatCurrency(calcularValorVendaMesAtual())}</p>
                <p className="text-sm text-muted-foreground">Valor de Venda ({MESES[mesReferencia-1]})</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Planilhas Grid */}
      {planilhasArray.length === 0 ? (
        <Card className="shadow-professional">
          <CardContent className="p-12 text-center">
            <div className="bg-muted/50 p-6 rounded-full w-24 h-24 mx-auto mb-4 flex items-center justify-center">
              <FileSpreadsheet className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="heading-md mb-2">Nenhuma planilha encontrada</h3>
            <p className="text-muted-foreground mb-6">
              Crie sua primeira planilha de custos para começar a calcular valores profissionais
            </p>
            <Button onClick={onNovaPlanilha} className="bg-gradient-primary">
              <Plus className="mr-2 h-4 w-4" />
              Criar Primeira Planilha
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {planilhasArray.map(([key, planilha]) => {
            const custoUnitario = calcularCustoUnitarioPlanilha(planilha, variaveisGlobais);
            const perfisVinculados = (perfis || []).filter(p => p.planilhaInterna === key);
            const qtdPerfis = perfisVinculados.length;
            const qtdAtivosNoMes = perfisVinculados.filter(p => (perfisAtivosMensais?.[mesReferencia]?.[p.id]) ?? p.ativo).length;
            const todosAtivos = qtdPerfis > 0 && qtdAtivosNoMes === qtdPerfis;
            
            // Calcular período do projeto (específico da planilha)
            const duracaoProjeto = planilha.projetoDuracaoMeses ?? 0;
            const inicioProjeto = planilha.projetoInicioMes ?? 0;
            const inicioProjetoAno = planilha.projetoInicioAno || variaveisGlobais.anoReferencia || new Date().getFullYear();
            
            // Se período não foi definido, considerar fora do período
            const periodoDefinido = duracaoProjeto > 0 && inicioProjeto > 0;
            
            // Verificar se o mês atual está dentro do período do projeto (considerando anos múltiplos)
            const mesDentroDoPeriodo = (() => {
              if (!periodoDefinido) return false;
              
              // Encontrar o mês atual na lista de meses do projeto
              const mesAtualNoProjeto = mesesDoProjeto.find(m => m.numero === mesReferencia);
              return !!mesAtualNoProjeto;
            })();
            
            const detalhes = calcularDetalhesPlanilha(planilha, variaveisGlobais);
            // Margem efetiva = lucro (R$) / custo unitário final (por FTE)
            const margemPercentual = (() => {
              if (!custoUnitario || custoUnitario <= 0) return planilha.lucroPercentual || 0;
              return (detalhes.lucro / custoUnitario) * 100;
            })();
            
            return (
              <Card 
                key={key} 
                className={`shadow-professional hover:shadow-elevated transition-professional cursor-pointer group ${
                  !periodoDefinido
                    ? 'animate-pulse border-red-500' 
                    : (qtdAtivosNoMes === 0 && qtdPerfis > 0) || !mesDentroDoPeriodo
                      ? 'animate-pulse border-orange-500' 
                      : ''
                }`}
                onClick={() => onEditarPlanilha(key, planilha)}
                data-key={key}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg group-hover:text-primary transition-professional">
                        {planilha.nome}
                      </CardTitle>
                      {planilha.titulo && (
                        <CardDescription className="mt-1">
                          {planilha.titulo}
                        </CardDescription>
                      )}
                      <div className="mt-1 text-xs text-muted-foreground">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-blue-600 font-medium">
                            📅 Período: {duracaoProjeto} meses a partir de {MESES[inicioProjeto - 1]}
                          </span>
                          {!mesDentroDoPeriodo && (
                            <Badge variant="outline" className="text-orange-600 border-orange-300">
                              Fora do Período
                            </Badge>
                          )}
                        </div>
                        {qtdPerfis > 0 && (
                          <div>
                            {qtdPerfis} perfil(is) vinculados — {qtdAtivosNoMes} ativo(s)
                            {qtdAtivosNoMes === 0 && qtdPerfis > 0 && (
                              <Badge variant="destructive" className="ml-2 animate-pulse">
                                ⚠️ Ativar Perfis
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1 transition-professional">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditarPlanilha(key, planilha);
                        }}
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      {onClonarPlanilha && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onClonarPlanilha(key);
                          }}
                        >
                          Clone
                        </Button>
                      )}
                      {onExcluirPlanilha && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onExcluirPlanilha(key);
                          }}
                        >
                          Excluir
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Custo Principal */}
                  <div className="bg-gradient-accent p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-foreground">
                        Custo Unitário
                      </span>
                      <Badge variant="secondary" className="bg-primary/10 text-primary">
                        <Calculator className="mr-1 h-3 w-3" />
                        {formatCurrency(custoUnitario)}
                      </Badge>
                    </div>
                  </div>

                  {/* Detalhes */}
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">Salário Base:</span>
                      <p className="font-medium">{formatCurrency(planilha.salarioBase || 0)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Margem:</span>
                      <p className="font-medium">{margemPercentual.toFixed(1)}%</p>
                    </div>
                    <div className="col-span-2 pt-2 border-t border-border/50">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span className="text-xs">
                          Atualizado: {formatDate(planilha.ultimaAtualizacao)}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
                {qtdPerfis > 0 && onAlternarPerfisDaPlanilha && (
                  <div className="px-6 pb-4">
                    <Button
                      variant={todosAtivos ? 'secondary' : 'default'}
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAlternarPerfisDaPlanilha(key, !todosAtivos);
                      }}
                    >
                      {todosAtivos ? 'Desativar perfis (mês atual)' : 'Ativar perfis (mês atual)'}
                    </Button>
                  </div>
                )}
           {!periodoDefinido && (
             <div className="px-6 pb-4">
               <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                 <p className="text-sm text-red-800 mb-2 flex items-center gap-2">
                   <span className="animate-pulse">⚠️</span>
                   Período do projeto não definido. Configure na aba Básico da planilha.
                 </p>
               </div>
             </div>
           )}
                {periodoDefinido && !mesDentroDoPeriodo && (
                  <div className="px-6 pb-4">
                    <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                      <p className="text-sm text-orange-800 mb-2 flex items-center gap-2">
                        <span className="animate-pulse">📅</span>
                        Este mês está fora do período do projeto (iniciado em {MESES[inicioProjeto - 1]}).
                      </p>
                    </div>
                  </div>
                )}
                {qtdPerfis > 0 && qtdAtivosNoMes === 0 && mesDentroDoPeriodo && (
                  <div className="px-6 pb-4">
                    <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                      <p className="text-sm text-orange-800 mb-2 flex items-center gap-2">
                        <span className="animate-pulse">⚠️</span>
                        Nenhum perfil está ativo neste mês. Ative os perfis para incluir nos cálculos.
                      </p>
                    </div>
                  </div>
                )}
                {qtdPerfis === 0 && onCriarPerfilAtivo && (
                  <div className="px-6 pb-4">
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCriarPerfilAtivo(key);
                      }}
                    >
                      Criar perfil ativo desta planilha
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};