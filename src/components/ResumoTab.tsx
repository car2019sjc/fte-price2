// MSP-FTE Professional Resumo Tab Component

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Calculator, 
  TrendingUp, 
  Users, 
  DollarSign,
  FileText,
  Activity,
  Edit3
} from 'lucide-react';
import { Perfil, CustoCalculado, PlanilhaInterna, VariaveisGlobais } from '../types';

interface ResumoTabProps {
  perfis: Perfil[];
  custosCalculados: Record<string, CustoCalculado>;
  planilhas: Record<string, PlanilhaInterna>;
  variaveisGlobais: VariaveisGlobais;
  onSalvarVariaveis: (variaveis: VariaveisGlobais) => void;
}

export const ResumoTab: React.FC<ResumoTabProps> = ({
  perfis,
  custosCalculados,
  planilhas,
  variaveisGlobais,
  onSalvarVariaveis
}) => {
  const [valorContrato, setValorContrato] = useState<number>(variaveisGlobais.valorContrato || 0);
  const [editandoValorContrato, setEditandoValorContrato] = useState(false);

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
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="heading-lg">Resumo Executivo</h2>
          <p className="text-muted-foreground">
            Visão consolidada de custos e métricas do projeto
          </p>
        </div>
      </div>

      {/* Cards de Métricas Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card className="shadow-professional border-l-4 border-l-primary">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-lg">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{totalFTEs.toFixed(1)}</p>
                <p className="text-sm text-muted-foreground">Total FTEs</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-professional border-l-4 border-l-success">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-success/10 p-2 rounded-lg">
                <Activity className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{perfisAtivos.length}</p>
                <p className="text-sm text-muted-foreground">Perfis Ativos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-professional border-l-4 border-l-warning">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-warning/10 p-2 rounded-lg">
                <Calculator className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">{formatCurrency(custoMedioPorFTE)}</p>
                <p className="text-sm text-muted-foreground">Custo Médio/FTE</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-professional border-l-4 border-l-destructive">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-destructive/10 p-2 rounded-lg">
                <DollarSign className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">{formatCurrency(custoTotalGeral)}</p>
                <p className="text-sm text-muted-foreground">Custo Total</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-professional border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-500/10 p-2 rounded-lg">
                <Edit3 className="h-5 w-5 text-blue-500" />
              </div>
              <div className="flex-1">
                {editandoValorContrato ? (
                  <div className="space-y-2">
                    <Label htmlFor="valorContrato" className="text-xs text-muted-foreground">
                      Valor do Contrato
                    </Label>
                    <Input
                      id="valorContrato"
                      type="number"
                      value={valorContrato || ''}
                      onChange={(e) => setValorContrato(Number(e.target.value))}
                      className="h-8 text-sm"
                      placeholder="0,00"
                      step="0.01"
                      min="0"
                    />
                    <div className="flex gap-1">
                      <button
                        onClick={handleSalvarValorContrato}
                        className="text-xs px-2 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                      >
                        Salvar
                      </button>
                      <button
                        onClick={handleCancelarEdicao}
                        className="text-xs px-2 py-1 bg-gray-500 text-white rounded hover:bg-gray-600"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-lg font-bold text-foreground">
                      {valorContrato > 0 ? formatCurrency(valorContrato) : 'Não informado'}
                    </p>
                    <p className="text-sm text-muted-foreground">Valor do Contrato</p>
                    <button
                      onClick={() => setEditandoValorContrato(true)}
                      className="text-xs text-blue-500 hover:text-blue-600 mt-1"
                    >
                      Editar
                    </button>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-professional border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-green-500/10 p-2 rounded-lg">
                <TrendingUp className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">
                  {formatCurrency(lucroTotal)}
                </p>
                <p className="text-sm text-muted-foreground">Lucro Total</p>
                {valorContratoAtual > 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {margemPercentual >= 0 ? '+' : ''}{margemPercentual.toFixed(1)}% margem
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabela Resumo por Perfil */}
      <Card className="shadow-professional">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Resumo por Perfil
          </CardTitle>
        </CardHeader>
        <CardContent>
          {perfisAtivos.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Nenhum perfil ativo encontrado</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-2 font-semibold text-foreground">Perfil</th>
                    <th className="text-left py-3 px-2 font-semibold text-foreground">Localidade</th>
                    <th className="text-right py-3 px-2 font-semibold text-foreground">FTEs</th>
                    <th className="text-right py-3 px-2 font-semibold text-foreground">Custo Unitário</th>
                    <th className="text-right py-3 px-2 font-semibold text-foreground">Custo Total</th>
                    <th className="text-center py-3 px-2 font-semibold text-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {perfisAtivos.map((perfil) => {
                    const custo = custosCalculados[perfil.id];
                    return (
                      <tr key={perfil.id} className="border-b border-border/50 hover:bg-muted/50">
                        <td className="py-3 px-2">
                          <div>
                            <p className="font-medium text-foreground">{resolverNomePerfil(perfil)}</p>
                            <p className="text-sm text-muted-foreground">{perfil.planilhaInterna}</p>
                          </div>
                        </td>
                        <td className="py-3 px-2 text-muted-foreground">
                          {perfil.localidade}
                        </td>
                        <td className="py-3 px-2 text-right font-medium">
                          {perfil.ftes.toFixed(1)}
                        </td>
                        <td className="py-3 px-2 text-right font-medium text-foreground">
                          {formatCurrency(custo?.custoUnitario || 0)}
                        </td>
                        <td className="py-3 px-2 text-right font-bold text-success">
                          {formatCurrency(custo?.custoTotal || 0)}
                        </td>
                        <td className="py-3 px-2 text-center">
                          <Badge className="bg-success text-success-foreground">
                            Ativo
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                  
                  {/* Linha Total */}
                  <tr className="border-t-2 border-primary bg-primary/5">
                    <td className="py-3 px-2 font-bold text-primary" colSpan={2}>
                      TOTAL GERAL
                    </td>
                    <td className="py-3 px-2 text-right font-bold text-primary">
                      {totalFTEs.toFixed(1)}
                    </td>
                    <td className="py-3 px-2 text-right font-bold text-primary">
                      {formatCurrency(custoMedioPorFTE)}
                    </td>
                    <td className="py-3 px-2 text-right font-bold text-primary text-lg">
                      {formatCurrency(custoTotalGeral)}
                    </td>
                    <td className="py-3 px-2"></td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Resumo por Localidade */}
      {Object.keys(porLocalidade).length > 1 && (
        <Card className="shadow-professional">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Resumo por Localidade
            </CardTitle>
          </CardHeader>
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
        </Card>
      )}
    </div>
  );
};