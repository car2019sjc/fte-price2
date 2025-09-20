// MSP-FTE Professional Perfis Tab Component

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Edit3, 
  Eye, 
  Plus, 
  MapPin, 
  Calculator,
  Activity,
  UserCheck,
  UserX
} from 'lucide-react';
import { Perfil, CustoCalculado, PlanilhaInterna } from '../types';
import { NumberInput } from './ui/number-input';

interface PerfisTabProps {
  perfis: Perfil[];
  custosCalculados: Record<string, CustoCalculado>;
  planilhas?: Record<string, PlanilhaInterna>;
  onEditarPerfil: (perfil: Perfil) => void;
  onVerDetalhes: (perfil: Perfil) => void;
  onEditarPlanilha: (perfil: Perfil) => void;
  onNovoPerfil: () => void;
  onAtualizarFTE: (perfilId: string, novoFTE: number) => void;
  onAlternarAtivo: (perfilId: string, ativo: boolean) => void;
}

export const PerfisTab: React.FC<PerfisTabProps> = ({
  perfis,
  custosCalculados,
  planilhas,
  onEditarPerfil,
  onVerDetalhes,
  onEditarPlanilha,
  onNovoPerfil,
  onAtualizarFTE,
  onAlternarAtivo
}) => {
  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  const perfisAtivos = perfis.filter(p => p.ativo);
  const perfisInativos = perfis.filter(p => !p.ativo);
  
  const totalFTEs = perfisAtivos.reduce((total, perfil) => total + perfil.ftes, 0);
  const custoTotalGeral = perfisAtivos.reduce((total, perfil) => {
    const custo = custosCalculados[perfil.id];
    return total + (custo?.custoTotal || 0);
  }, 0);

  const getDisplayName = (p: Perfil) => {
    const plan = planilhas?.[p.planilhaInterna];
    return plan?.nome || p.perfil;
  };

  const renderPerfilCard = (perfil: Perfil) => {
    const custo = custosCalculados[perfil.id];
    
    return (
      <Card 
        key={perfil.id}
        className={`shadow-professional hover:shadow-elevated transition-professional group ${
          !perfil.ativo ? 'opacity-60 bg-orange-50 dark:bg-orange-950/20 border-2 border-orange-300 dark:border-orange-700' : ''
        }`}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <CardTitle className="text-lg">{getDisplayName(perfil)}</CardTitle>
                <Badge 
                  variant={perfil.ativo ? "default" : "secondary"}
                  className={perfil.ativo ? "bg-primary text-primary-foreground" : ""}
                >
                  {perfil.ativo ? (
                    <>
                      <UserCheck className="mr-1 h-3 w-3" />
                      Ativo
                    </>
                  ) : (
                    <>
                      <UserX className="mr-1 h-3 w-3" />
                      Inativo
                    </>
                  )}
                </Badge>
              </div>
              <CardDescription className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {perfil.localidade}
              </CardDescription>
            </div>
            <div className="ml-2">
              <Button
                size="sm"
                variant={perfil.ativo ? "secondary" : "default"}
                onClick={() => onAlternarAtivo(perfil.id, !perfil.ativo)}
              >
                {perfil.ativo ? 'Desativar' : 'Ativar'}
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Métricas Principais */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-muted/20 p-3 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Custo Unitário
                </span>
                <Badge variant="outline" className="text-xs">
                  {formatCurrency(custo?.custoUnitario || 0)}
                </Badge>
              </div>
            </div>
            
            <div className="bg-muted/20 p-3 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Custo Total
                </span>
                <Badge variant="outline" className="text-xs">
                  {formatCurrency(custo?.custoTotal || 0)}
                </Badge>
              </div>
            </div>
          </div>

          {/* Detalhes do Perfil */}
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Planilha Base:</span>
              <span className="font-medium">{perfil.planilhaInterna}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">FTEs:</span>
              <NumberInput
                value={perfil.ftes}
                onChange={(novoFTE) => onAtualizarFTE(perfil.id, novoFTE)}
                min={0.1}
                max={100}
                step={0.1}
                precision={1}
                allowInlineEdit={true}
                className="w-20"
                showButtons={false}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2 border-t border-border/50">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => onEditarPlanilha(perfil)}
              className="flex-1"
            >
              <Edit3 className="mr-1 h-3 w-3" />
              Editar Planilha
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => onVerDetalhes(perfil)}
            >
              <Eye className="h-3 w-3" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="heading-lg">Perfis Profissionais</h2>
          <p className="text-muted-foreground">
            Gerencie perfis profissionais e visualize custos calculados
          </p>
        </div>
        
        <Button 
          onClick={onNovoPerfil}
          className="bg-gradient-primary hover:opacity-90 transition-professional shadow-elevated"
        >
          <Plus className="mr-2 h-4 w-4" />
          Novo Perfil
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="shadow-professional border-l-4 border-l-primary">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-lg">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{perfis.length}</p>
                <p className="text-sm text-muted-foreground">Total de Perfis</p>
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
                <p className="text-2xl font-bold text-foreground">{totalFTEs.toFixed(1)}</p>
                <p className="text-sm text-muted-foreground">Total FTEs</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-professional border-l-4 border-l-destructive">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-destructive/10 p-2 rounded-lg">
                <Calculator className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">{formatCurrency(custoTotalGeral)}</p>
                <p className="text-sm text-muted-foreground">Custo Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Perfis Ativos */}
      {perfisAtivos.length > 0 && (
        <div>
          <h3 className="heading-md mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-success" />
            Perfis Ativos
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {perfisAtivos.map(renderPerfilCard)}
          </div>
        </div>
      )}

      {/* Perfis Inativos */}
      {perfisInativos.length > 0 && (
        <div>
          <h3 className="heading-md mb-4 flex items-center gap-2 text-orange-600 dark:text-orange-400">
            <UserX className="h-5 w-5" />
            Perfis Inativos
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {perfisInativos.map(renderPerfilCard)}
          </div>
        </div>
      )}

      {/* Empty State */}
      {perfis.length === 0 && (
        <Card className="shadow-professional">
          <CardContent className="p-12 text-center">
            <div className="bg-muted/50 p-6 rounded-full w-24 h-24 mx-auto mb-4 flex items-center justify-center">
              <Users className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="heading-md mb-2">Nenhum perfil encontrado</h3>
            <p className="text-muted-foreground mb-6">
              Crie seu primeiro perfil profissional para começar a calcular custos
            </p>
            <Button onClick={onNovoPerfil} className="bg-gradient-primary">
              <Plus className="mr-2 h-4 w-4" />
              Criar Primeiro Perfil
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};