// MSP-FTE Professional Global Tab Component

import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Building2, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="heading-lg">Consolidado Global - Análise Mensal</h2>
      </div>

      {Object.entries(dadosPorEmpresa).map(([empresaId, dadosEmpresa]) => (
        <Card key={empresaId} className="shadow-professional">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <Building2 className="h-5 w-5" />
              {dadosEmpresa[0]?.empresaNome}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table className="table-fixed">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-20 px-2">Mês</TableHead>
                    <TableHead className="text-right w-28 px-2">Faturamento</TableHead>
                    <TableHead className="text-right w-24 px-2">Despesas</TableHead>
                    <TableHead className="text-right w-24 px-2">Diferença</TableHead>
                    <TableHead className="text-right w-24 px-2">Margem</TableHead>
                    <TableHead className="text-right w-20 px-2">% Margem</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dadosEmpresa.map((dado) => (
                    <TableRow key={`${dado.empresaId}-${dado.mes}`}>
                      <TableCell className="font-medium px-2">{dado.nomeMes}</TableCell>
                      <TableCell className="text-right px-2">
                        <span className={dado.faturamento > 0 ? 'text-green-600 font-semibold' : 'text-muted-foreground'}>
                          {dado.faturamento > 0 ? formatCurrency(dado.faturamento) : '-'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right px-2">
                        <span className={dado.despesas > 0 ? 'text-red-600 font-semibold' : 'text-muted-foreground'}>
                          {dado.despesas > 0 ? formatCurrency(dado.despesas) : '-'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right px-2">
                        <span className={`font-semibold ${dado.diferenca >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {dado.diferenca !== 0 ? formatCurrency(dado.diferenca) : '-'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right px-2">
                        <span className={`font-semibold ${dado.margem >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {dado.margem !== 0 ? formatCurrency(dado.margem) : '-'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right px-2">
                        <span className={`font-semibold flex items-center justify-end gap-1 ${dado.percentualMargem >= 0 ? 'text-green-600' : 'text-red-600'}`}>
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
      ))}

      {empresas.length === 0 && (
        <Card className="shadow-professional">
          <CardContent className="p-8 text-center">
            <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhuma empresa encontrada</h3>
            <p className="text-muted-foreground">
              Crie uma empresa para visualizar os dados mensais consolidados.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
