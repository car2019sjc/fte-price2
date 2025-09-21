// MSP-FTE Professional Global Tab Component

import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Building2, TrendingUp, TrendingDown, DollarSign, BarChart3, Calendar, Target, Zap } from 'lucide-react';
import { Empresa } from '../types';

interface GlobalTabProps {
  empresas: Empresa[];
}

interface DadosMensaisEmpresa {
  empresaId: string;
  empresaNome: string;
  mes: number;
  nomeMes: string;
  faturamento: number;
  despesas: number;
  diferenca: number;
  margem: number;
  percentualMargem: number;
}

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export const GlobalTab: React.FC<GlobalTabProps> = ({ empresas }) => {
  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { 
      style: 'currency', 
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);

  const formatPercent = (value: number) => 
    `${value.toFixed(1)}%`;

  const dadosMensais = useMemo((): DadosMensaisEmpresa[] => {
    const dados: DadosMensaisEmpresa[] = [];

    empresas.forEach(empresa => {
      MESES.forEach((nomeMes, index) => {
        const mes = index + 1;
        
        // Buscar faturamento do mês
        const faturamentoMensal = empresa.faturamentoMensal?.find(f => f.mes === mes);
        const faturamento = faturamentoMensal?.valor || 0;
        
        // Buscar despesas do mês
        const despesaMensal = empresa.despesasMensais?.find(d => d.mes === mes);
        const despesas = despesaMensal?.valor || 0;
        
        // Calcular diferença e margem
        const diferenca = faturamento - despesas;
        const margem = faturamento > 0 ? (diferenca / faturamento) * 100 : 0;
        const percentualMargem = faturamento > 0 ? margem : 0;

        dados.push({
          empresaId: empresa.id,
          empresaNome: empresa.nome,
          mes,
          nomeMes,
          faturamento,
          despesas,
          diferenca,
          margem,
          percentualMargem
        });
      });
    });

    return dados;
  }, [empresas]);

  // Agrupar dados por empresa para exibição
  const dadosPorEmpresa = useMemo(() => {
    const agrupados: Record<string, DadosMensaisEmpresa[]> = {};
    
    dadosMensais.forEach(dado => {
      if (!agrupados[dado.empresaId]) {
        agrupados[dado.empresaId] = [];
      }
      agrupados[dado.empresaId].push(dado);
    });

    return agrupados;
  }, [dadosMensais]);

  return (
    <div className="space-y-8">
      {/* Header Profissional */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-accent/10 p-8 border border-primary/20">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="relative">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-xl bg-primary/20 backdrop-blur-sm">
              <BarChart3 className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Consolidado Global
              </h1>
              <p className="text-muted-foreground text-lg">Análise Mensal Detalhada</p>
            </div>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>Análise por Período</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              <span>Margem de Lucro</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              <span>Performance Financeira</span>
            </div>
          </div>
        </div>
      </div>

      {Object.entries(dadosPorEmpresa).map(([empresaId, dadosEmpresa]) => {
        // Calcular estatísticas da empresa
        const totalFaturamento = dadosEmpresa.reduce((sum, d) => sum + d.faturamento, 0);
        const totalDespesas = dadosEmpresa.reduce((sum, d) => sum + d.despesas, 0);
        const totalDiferenca = totalFaturamento - totalDespesas;
        const margemMedia = totalFaturamento > 0 ? (totalDiferenca / totalFaturamento) * 100 : 0;
        const mesesComDados = dadosEmpresa.filter(d => d.faturamento > 0 || d.despesas > 0).length;

        return (
          <Card key={empresaId} className="shadow-professional border-0 bg-gradient-to-br from-card to-card/50 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3 text-2xl">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Building2 className="h-6 w-6 text-primary" />
                  </div>
                  <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    {dadosEmpresa[0]?.empresaNome}
                  </span>
                </CardTitle>
                <div className="flex gap-2">
                  <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                    {mesesComDados} meses ativos
                  </Badge>
                  <Badge variant={margemMedia >= 0 ? "default" : "destructive"} className="font-semibold">
                    {margemMedia >= 0 ? '+' : ''}{margemMedia.toFixed(1)}% margem
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
            <div className="overflow-x-auto rounded-lg border border-border/50">
              <Table className="table-fixed">
                <TableHeader>
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableHead className="w-20 px-4 py-3 font-semibold text-foreground">Mês</TableHead>
                    <TableHead className="text-right w-28 px-4 py-3 font-semibold text-foreground">Faturamento</TableHead>
                    <TableHead className="text-right w-24 px-4 py-3 font-semibold text-foreground">Despesas</TableHead>
                    <TableHead className="text-right w-24 px-4 py-3 font-semibold text-foreground">Diferença</TableHead>
                    <TableHead className="text-right w-20 px-4 py-3 font-semibold text-foreground">% Margem</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dadosEmpresa.map((dado, index) => (
                    <TableRow 
                      key={`${dado.empresaId}-${dado.mes}`}
                      className={`hover:bg-muted/50 transition-colors ${index % 2 === 0 ? 'bg-background' : 'bg-muted/20'}`}
                    >
                      <TableCell className="font-medium px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-primary/60"></div>
                          <span className="text-sm font-semibold">{dado.nomeMes}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right px-4 py-3">
                        <span className={`font-semibold text-sm ${dado.faturamento > 0 ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'}`}>
                          {dado.faturamento > 0 ? formatCurrency(dado.faturamento) : '-'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right px-4 py-3">
                        <span className={`font-semibold text-sm ${dado.despesas > 0 ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground'}`}>
                          {dado.despesas > 0 ? formatCurrency(dado.despesas) : '-'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right px-4 py-3">
                        <span className={`font-semibold text-sm ${dado.diferenca >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                          {dado.diferenca !== 0 ? formatCurrency(dado.diferenca) : '-'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right px-4 py-3">
                        <span className={`font-semibold text-sm flex items-center justify-end gap-1 ${dado.percentualMargem >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                          {dado.percentualMargem !== 0 ? (
                            <>
                              {dado.percentualMargem >= 0 ? (
                                <TrendingUp className="h-4 w-4" />
                              ) : (
                                <TrendingDown className="h-4 w-4" />
                              )}
                              {formatPercent(dado.percentualMargem)}
                            </>
                          ) : '-'}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
        );
      })}

      {empresas.length === 0 && (
        <Card className="shadow-professional border-0 bg-gradient-to-br from-muted/30 to-muted/10">
          <CardContent className="p-12 text-center">
            <div className="mx-auto w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center mb-6">
              <DollarSign className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-foreground">Nenhuma empresa encontrada</h3>
            <p className="text-muted-foreground text-lg max-w-md mx-auto">
              Crie uma empresa para visualizar os dados mensais consolidados e análises detalhadas.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
