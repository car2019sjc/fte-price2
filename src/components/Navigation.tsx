// MSP-FTE Professional Navigation Component

import React, { useMemo } from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Calculator, Users, Settings, BarChart3, FileSpreadsheet, Building2, TrendingUp } from 'lucide-react';
import { Empresa, PlanilhaInterna, VariaveisGlobais } from '../types';
import { ThemeToggle } from './ThemeToggle';
import { calcularCustoUnitarioPlanilha, calcularDetalhesPlanilha } from '../utils/calculations';


export type TabType = 'planilhas' | 'perfis' | 'variaveis' | 'resumo' | 'consolidado' | 'global';

interface NavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  empresas: Empresa[];
  empresaAtualId: string;
  onEmpresaChange: (empresaId: string) => void;
  onBackupEmpresa?: () => void;
  onRestoreEmpresa?: () => void;
  onBackupGlobal?: () => void;
  onRestoreGlobal?: () => void;
  planilhas?: Record<string, PlanilhaInterna>;
  variaveisGlobais?: VariaveisGlobais;
  perfis?: any[]; // Perfis da empresa atual para cálculo de FTEs
  custosCalculados?: any; // Custos já calculados para usar no lucro total
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onTabChange,
  empresas,
  empresaAtualId,
  onEmpresaChange,
  onBackupEmpresa,
  onRestoreEmpresa,
  onBackupGlobal,
  onRestoreGlobal,
  planilhas,
  variaveisGlobais,
  perfis,
  custosCalculados
}) => {
  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  // Calcular custo médio e margem média apenas quando necessário
  const planilhasArray = planilhas ? Object.entries(planilhas) : [];
  
  const { custoMedio, margemMedia } = useMemo(() => {
    if (!planilhas || !variaveisGlobais || planilhasArray.length === 0) {
      return { custoMedio: 0, margemMedia: 0 };
    }

    let totalCusto = 0;
    let planilhasValidas = 0;

    // Calcular custo médio das planilhas
    planilhasArray.forEach(([id, planilha]) => {
      try {
        const custoUnitario = calcularCustoUnitarioPlanilha(planilha, variaveisGlobais);
        
        if (custoUnitario > 0) {
          totalCusto += custoUnitario;
          planilhasValidas++;
        }
      } catch (error) {
        console.warn(`⚠️ Navigation: Erro ao calcular planilha ${id}:`, error);
      }
    });

    // Calcular margem média: Soma dos percentuais de lucro das planilhas / Total FTEs
    let totalPercentualLucro = 0;
    let totalFTEs = 0;

    if (perfis && perfis.length > 0 && planilhas) {
      const perfisAtivos = perfis.filter(p => p.ativo);
      
      // Total FTEs
      totalFTEs = perfisAtivos.reduce((total, perfil) => total + perfil.ftes, 0);
      
      // Soma dos percentuais de lucro das planilhas multiplicados pelos FTEs
      perfisAtivos.forEach(perfil => {
        if (perfil.planilhaInterna && planilhas[perfil.planilhaInterna]) {
          const planilha = planilhas[perfil.planilhaInterna];
          const percentualLucro = planilha.lucroPercentual || 0;
          const ftes = perfil.ftes || 0;
          
          console.log(`🔍 Navigation: Perfil ${perfil.perfil} - Planilha: ${perfil.planilhaInterna}, Lucro %: ${percentualLucro}%, FTEs: ${ftes}`);
          
          // Somar percentual de lucro multiplicado pelos FTEs
          totalPercentualLucro += percentualLucro * ftes;
        }
      });
    }

    console.log(`🔍 Navigation: totalPercentualLucro: ${totalPercentualLucro}, totalFTEs: ${totalFTEs}`);
    const margemMedia = totalFTEs > 0 ? totalPercentualLucro / totalFTEs : 0;
    console.log(`🔍 Navigation: margemMedia calculada: ${margemMedia.toFixed(2)}%`);

    return {
      custoMedio: planilhasValidas > 0 ? totalCusto / planilhasValidas : 0,
      margemMedia
    };
  }, [planilhas, variaveisGlobais, planilhasArray.length, perfis, custosCalculados]);

  return (
    <header className="bg-card border-b border-border shadow-professional">
      <div className="container mx-auto px-4 py-4">
        {/* Header with company info */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-primary p-2 rounded-lg">
              <Building2 className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="heading-lg text-primary">MSP-FTE</h1>
              <p className="text-sm text-muted-foreground">Sistema de Gestão de Custos Profissional</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Seletor de Empresa */}
            <select
              aria-label="Selecionar empresa"
              className="px-3 py-2 rounded-md border border-input bg-background text-sm"
              value={empresaAtualId}
              onChange={(e) => onEmpresaChange(e.target.value)}
            >
              {empresas.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.nome}</option>
              ))}
            </select>
            <button
              className="px-3 py-1.5 text-sm rounded-md bg-primary text-primary-foreground hover:opacity-90"
              title="Nova empresa"
              onClick={() => onEmpresaChange('::create')}
            >
              Nova
            </button>
            <button
              className="px-3 py-1.5 text-sm rounded-md bg-secondary text-foreground hover:opacity-90"
              title="Clonar empresa"
              onClick={() => onEmpresaChange('::clone')}
            >
              Clonar
            </button>
            <button
              className="px-3 py-1.5 text-sm rounded-md bg-secondary text-foreground hover:opacity-90"
              title="Renomear empresa"
              onClick={() => onEmpresaChange('::rename')}
            >
              Renomear
            </button>
            {onBackupEmpresa && (
              <button
                className="px-3 py-1.5 text-sm rounded-md bg-primary/10 text-primary hover:bg-primary/20"
                title="Backup Empresa (baixar)"
                onClick={() => onBackupEmpresa()}
              >
                Backup Empresa
              </button>
            )}
            {onRestoreEmpresa && (
              <button
                className="px-3 py-1.5 text-sm rounded-md bg-secondary text-foreground hover:opacity-90"
                title="Upload Empresa (importar backup da empresa)"
                onClick={() => onRestoreEmpresa()}
              >
                Upload Empresa
              </button>
            )}
            {onBackupGlobal && (
              <button
                className="px-3 py-1.5 text-sm rounded-md bg-primary/10 text-primary hover:bg-primary/20"
                title="Backup Global (todas as empresas)"
                onClick={() => onBackupGlobal()}
              >
                Backup Global
              </button>
            )}
            {onRestoreGlobal && (
              <button
                className="px-3 py-1.5 text-sm rounded-md border border-input hover:bg-muted"
                title="Upload Global (importar backup global)"
                onClick={() => onRestoreGlobal()}
              >
                Upload Global
              </button>
            )}
            <button
              className="px-3 py-1.5 text-sm rounded-md border border-input text-destructive hover:bg-destructive/10"
              title="Excluir empresa"
              onClick={() => onEmpresaChange('::delete')}
            >
              Excluir
            </button>
            <ThemeToggle />
          </div>
        </div>

        {/* Custo Médio e Margem Média */}
        {planilhasArray.length > 0 && variaveisGlobais && (
          <div className="flex gap-4 mb-4">
            <Card className="shadow-professional border-l-4 border-l-success flex-1">
              <CardContent className="p-3">
                <div className="flex items-center gap-3">
                  <div className="bg-success/10 p-2 rounded-lg">
                    <Calculator className="h-4 w-4 text-success" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-foreground">
                      {formatCurrency(custoMedio)}
                    </p>
                    <p className="text-xs text-muted-foreground">Custo Médio</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-professional border-l-4 border-l-warning flex-1">
              <CardContent className="p-3">
                <div className="flex items-center gap-3">
                  <div className="bg-warning/10 p-2 rounded-lg">
                    <TrendingUp className="h-4 w-4 text-warning" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-foreground">
                      {margemMedia.toFixed(1)}%
                    </p>
                    <p className="text-xs text-muted-foreground">Margem Média</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Professional Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={(value) => onTabChange(value as TabType)} className="w-full">
          <TabsList className="grid w-full grid-cols-6 bg-secondary/50 p-1 rounded-xl">
            <TabsTrigger 
              value="planilhas" 
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-professional flex items-center gap-2 px-6 py-3"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span className="hidden sm:inline">Planilhas</span>
            </TabsTrigger>
            
            <TabsTrigger 
              value="perfis"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-professional flex items-center gap-2 px-6 py-3"
            >
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Perfis</span>
            </TabsTrigger>
            
            <TabsTrigger 
              value="variaveis"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-professional flex items-center gap-2 px-6 py-3"
            >
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Variáveis</span>
            </TabsTrigger>
            
            <TabsTrigger 
              value="resumo"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-professional flex items-center gap-2 px-6 py-3"
            >
              <Calculator className="h-4 w-4" />
              <span className="hidden sm:inline">Resumo</span>
            </TabsTrigger>
            
            <TabsTrigger 
              value="consolidado"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-professional flex items-center gap-2 px-6 py-3"
            >
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Consolidado</span>
            </TabsTrigger>

            <TabsTrigger 
              value="global"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-professional flex items-center gap-2 px-6 py-3"
            >
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Global</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </header>
  );
};