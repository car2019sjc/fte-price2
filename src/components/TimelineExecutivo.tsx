import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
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
  BarChart3,
  Target,
  Calculator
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
}

interface IndicadorMensal {
  mes: number;
  nome: string;
  ftes: number;
  perfis: number;
  custoMedio: number;
  custoTotal: number;
  valorContrato: number;
  lucro: number;
  despesas: number;
  diferenca: number;
  margem: number;
  mesesComDespesas: number;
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
  onSalvarFaturamento
}) => {
  const [mesAtual, setMesAtual] = useState(new Date().getMonth() + 1); // 1-12

  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  const formatPercent = (value: number) => 
    `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;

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
        const faturamento = (faturamentoMensal || []).find(f => f && f.mes === mes);
        
        const despesaValor = despesa?.valor || 0;
        const faturamentoValor = faturamento?.valor || 0;
        
        const diferenca = faturamentoValor - despesaValor;
        const margem = faturamentoValor > 0 ? (diferenca / faturamentoValor) * 100 : 0;
        const mesesComDespesas = (despesasMensais || []).filter(d => d && d.valor > 0).length;

        return {
          mes,
          nome,
          ftes: totalFTEs || 0,
          perfis: perfisAtivos || 0,
          custoMedio: custoMedioPorFTE || 0,
          custoTotal: custoTotalGeral || 0,
          valorContrato: faturamentoValor,
          lucro: lucroTotal || 0,
          despesas: despesaValor,
          diferenca,
          margem,
          mesesComDespesas
        };
      });
    } catch (error) {
      console.error('Erro ao calcular indicadores mensais:', error);
      return [];
    }
  }, [totalFTEs, perfisAtivos, custoMedioPorFTE, custoTotalGeral, lucroTotal, despesasMensais, faturamentoMensal]);

  const indicadorAtual = indicadoresMensais[mesAtual - 1] || {
    mes: mesAtual,
    nome: 'Janeiro',
    ftes: 0,
    perfis: 0,
    custoMedio: 0,
    custoTotal: 0,
    valorContrato: 0,
    lucro: 0,
    despesas: 0,
    diferenca: 0,
    margem: 0,
    mesesComDespesas: 0
  };
  const totalDespesas = (despesasMensais || []).reduce((total, d) => total + d.valor, 0);
  const totalFaturamento = (faturamentoMensal || []).reduce((total, f) => total + f.valor, 0);
  const mesesComDespesas = (despesasMensais || []).filter(d => d.valor > 0).length;
  const mesesComFaturamento = (faturamentoMensal || []).filter(f => f.valor > 0).length;
  const diferencaGeral = totalFaturamento - totalDespesas;
  const margemGeral = totalFaturamento > 0 ? (diferencaGeral / totalFaturamento) * 100 : 0;

  const navegarMes = (direcao: 'anterior' | 'proximo') => {
    if (direcao === 'anterior') {
      setMesAtual(prev => prev > 1 ? prev - 1 : 12);
    } else {
      setMesAtual(prev => prev < 12 ? prev + 1 : 1);
    }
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
        <div>
          <h2 className="text-2xl font-bold text-foreground">Resumo Executivo</h2>
          <p className="text-muted-foreground">
            Acompanhamento mensal - {indicadorAtual.nome}
          </p>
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
              variant="outline"
              onClick={onAbrirOutrasDespesas}
              className="flex items-center gap-2"
            >
              <Calculator className="h-4 w-4" />
              Outras Despesas
            </Button>
          )}
        </div>
      </div>

      {/* Timeline Mensal */}
      <div className="space-y-6">
        {/* Navegação do Mês */}
        <Card className="shadow-professional">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Acompanhamento Mensal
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
                <Badge variant="secondary" className="px-3 py-1">
                  {indicadorAtual.nome}
                </Badge>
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Indicadores do Mês */}
              <div className="text-center">
                <p className="text-sm text-muted-foreground">FTEs</p>
                <p className="text-2xl font-bold text-blue-600">{indicadorAtual.ftes.toFixed(1)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Perfis Ativos</p>
                <p className="text-2xl font-bold text-green-600">{indicadorAtual.perfis}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Custo Total</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(indicadorAtual.custoTotal)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Faturamento</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(indicadorAtual.valorContrato)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Análise Financeira do Mês */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Despesas do Mês */}
          <Card className="border-l-4 border-l-orange-500 shadow-professional">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Despesas do Mês</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {formatCurrency(indicadorAtual.despesas)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {indicadorAtual.despesas > 0 ? 'Com despesas' : 'Sem despesas'}
                  </p>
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
                  <p className={`text-2xl font-bold ${getStatusColor(indicadorAtual.diferenca, 'diferenca')}`}>
                    {formatCurrency(indicadorAtual.diferenca)}
                  </p>
                  <Badge className={`text-xs mt-1 ${getStatusBadge(indicadorAtual.diferenca, 'diferenca')}`}>
                    {indicadorAtual.diferenca > 0 ? 'Saldo positivo' : 
                     indicadorAtual.diferenca === 0 ? 'Equilibrado' : 'Saldo negativo'}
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
                  <p className={`text-2xl font-bold ${getStatusColor(indicadorAtual.margem, 'margem')}`}>
                    {formatPercent(indicadorAtual.margem)}
                  </p>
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
                Análise Financeira Mensal
              </CardTitle>
              <div className="flex gap-2">
                <Button onClick={onAbrirFaturamento} variant="outline" className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Faturamento
                </Button>
                <Button onClick={onAbrirTimeline} className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Despesas
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Total Faturamento</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(totalFaturamento)}</p>
                <p className="text-xs text-muted-foreground">{mesesComFaturamento} meses com faturamento</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Total Despesas</p>
                <p className="text-2xl font-bold text-orange-600">{formatCurrency(totalDespesas)}</p>
                <p className="text-xs text-muted-foreground">{mesesComDespesas} meses com despesas</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Diferença Geral</p>
                <p className={`text-2xl font-bold ${getStatusColor(diferencaGeral, 'diferenca')}`}>
                  {formatCurrency(diferencaGeral)}
                </p>
                <Badge className={`text-xs mt-1 ${getStatusBadge(diferencaGeral, 'diferenca')}`}>
                  {diferencaGeral > 0 ? 'Saldo positivo' : 'Saldo negativo'}
                </Badge>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Margem Final</p>
                <p className={`text-2xl font-bold ${getStatusColor(margemGeral, 'margem')}`}>
                  {formatPercent(margemGeral)}
                </p>
                <p className="text-xs text-muted-foreground">Após despesas</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Meses Ativos</p>
                <p className="text-2xl font-bold text-purple-600">{Math.max(mesesComFaturamento, mesesComDespesas)}/12</p>
                <p className="text-xs text-muted-foreground">Com movimentação</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TimelineExecutivo;
