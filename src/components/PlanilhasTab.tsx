// MSP-FTE Professional Planilhas Tab Component

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileSpreadsheet, 
  Edit3, 
  Plus, 
  Calculator, 
  Clock, 
  TrendingUp 
} from 'lucide-react';
import { PlanilhaInterna, VariaveisGlobais, Perfil } from '../types';
import { calcularCustoUnitarioPlanilha, calcularDetalhesPlanilha } from '../utils/calculations';

interface PlanilhasTabProps {
  planilhas: Record<string, PlanilhaInterna>;
  variaveisGlobais: VariaveisGlobais;
  perfis?: Perfil[];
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
        
        <Button 
          onClick={onNovaPlanilha}
          className="bg-gradient-primary hover:opacity-90 transition-professional shadow-elevated"
        >
          <Plus className="mr-2 h-4 w-4" />
          Nova Planilha
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            const qtdAtivos = perfisVinculados.filter(p => p.ativo).length;
            const todosAtivos = qtdPerfis > 0 && qtdAtivos === qtdPerfis;
            const detalhes = calcularDetalhesPlanilha(planilha, variaveisGlobais);
            // Margem efetiva = lucro (R$) / custo unitário final (por FTE)
            const margemPercentual = (() => {
              if (!custoUnitario || custoUnitario <= 0) return planilha.lucroPercentual || 0;
              return (detalhes.lucro / custoUnitario) * 100;
            })();
            
            return (
              <Card 
                key={key} 
                className="shadow-professional hover:shadow-elevated transition-professional cursor-pointer group"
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
                      {qtdPerfis > 0 && (
                        <div className="mt-1 text-xs text-muted-foreground">
                          {qtdPerfis} perfil(is) vinculados — {qtdAtivos} ativo(s)
                        </div>
                      )}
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
                      {todosAtivos ? 'Desativar perfis vinculados' : 'Ativar perfis vinculados'}
                    </Button>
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