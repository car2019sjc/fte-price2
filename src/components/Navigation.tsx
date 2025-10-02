// MSP-FTE Professional Navigation Component

import React, { useMemo } from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Calculator, Users, Settings, BarChart3, FileSpreadsheet, Building2, Database, HelpCircle, Search, History, FileDown } from 'lucide-react';
import { Empresa, PlanilhaInterna, VariaveisGlobais } from '../types';
import { ThemeToggle } from './ThemeToggle';


export type TabType = 'planilhas' | 'perfis' | 'variaveis' | 'resumo' | 'consolidado' | 'global';

interface NavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  empresas: Empresa[];
  empresaAtualId: string;
  onEmpresaChange: (empresaId: string) => void;
  onBackupGlobal?: () => void;
  onRestoreGlobal?: () => void;
  planilhas?: Record<string, PlanilhaInterna>;
  variaveisGlobais?: VariaveisGlobais;
  perfis?: any[]; // Perfis da empresa atual para cálculo de FTEs
  custosCalculados?: any; // Custos já calculados para usar no lucro total
  mesReferencia?: number;
  perfisAtivosMensais?: Record<number, Record<string, boolean>>;
  // ✨ NOVAS PROPS - Melhorias v2.2.0
  onOpenAuditTrail?: () => void;
  onExportPDF?: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onTabChange,
  empresas,
  empresaAtualId,
  onEmpresaChange,
  onBackupGlobal,
  onRestoreGlobal,
  planilhas,
  variaveisGlobais,
  perfis,
  custosCalculados,
  mesReferencia,
  perfisAtivosMensais,
  // ✨ NOVAS PROPS - Melhorias v2.2.0
  onOpenAuditTrail,
  onExportPDF
}) => {
  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);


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
              <div className="flex items-center gap-3">
                <h1 className="heading-lg text-primary">MSP-FTE</h1>
                {variaveisGlobais.anoReferencia && (
                  <div className="px-2 py-1 rounded-md bg-primary/10 border border-primary/20">
                    <span className="text-xs font-medium text-primary">
                      {variaveisGlobais.anoReferencia}
                    </span>
                  </div>
                )}
              </div>
              <p className="text-sm text-muted-foreground">Sistema Precificação</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Seletor de Empresa */}
            <select
              aria-label="Selecionar empresa"
              className="px-3 py-2 rounded-md border-2 border-orange-300 dark:border-orange-600 bg-orange-100 dark:bg-orange-900/40 text-orange-900 dark:text-orange-100 text-sm shadow-sm transition-all duration-200 font-medium hover:bg-orange-200 dark:hover:bg-orange-900/60 focus:border-orange-500 focus:ring-2 focus:ring-orange-300"
              value={empresaAtualId}
              onChange={(e) => onEmpresaChange(e.target.value)}
            >
              {empresas.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.nome}</option>
              ))}
            </select>
            <button
              className="px-3 py-1.5 text-sm rounded-md bg-white dark:bg-gray-800 text-primary hover:bg-gray-50 dark:hover:bg-gray-700 border-2 border-primary shadow-sm transition-all duration-200 font-medium"
              title="Nova empresa"
              onClick={() => onEmpresaChange('::create')}
            >
              Nova
            </button>
            <button
              className="px-3 py-1.5 text-sm rounded-md bg-white dark:bg-gray-800 text-foreground hover:bg-gray-50 dark:hover:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 shadow-sm transition-all duration-200 font-medium"
              title="Clonar empresa"
              onClick={() => onEmpresaChange('::clone')}
            >
              Clonar
            </button>
            <button
              className="px-3 py-1.5 text-sm rounded-md bg-white dark:bg-gray-800 text-foreground hover:bg-gray-50 dark:hover:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 shadow-sm transition-all duration-200 font-medium"
              title="Renomear empresa"
              onClick={() => onEmpresaChange('::rename')}
            >
              Renomear
            </button>
            {onBackupGlobal && (
              <button
                className="px-3 py-1.5 text-sm rounded-md bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 border-2 border-blue-300 dark:border-blue-600 shadow-sm transition-all duration-200 font-medium"
                title="Backup Global (todas as empresas)"
                onClick={() => onBackupGlobal()}
              >
                Backup
              </button>
            )}
            {onRestoreGlobal && (
              <button
                className="px-3 py-1.5 text-sm rounded-md bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/50 border-2 border-green-300 dark:border-green-600 shadow-sm transition-all duration-200 font-medium"
                title="Upload Global (importar backup global)"
                onClick={() => onRestoreGlobal()}
              >
                Restore
              </button>
            )}
            <button
              className="px-3 py-1.5 text-sm rounded-md bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 border-2 border-red-300 dark:border-red-600 shadow-sm transition-all duration-200 font-medium"
              title="Excluir empresa"
              onClick={() => onEmpresaChange('::delete')}
            >
              Excluir
            </button>
            {/* ✨ NOVOS BOTÕES - Melhorias v2.2.0 */}
            {onExportPDF && (
              <button
                className="px-3 py-1.5 text-sm rounded-md bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 border-2 border-indigo-300 dark:border-indigo-600 shadow-sm transition-all duration-200 font-medium flex items-center gap-2"
                title="Exportar PDF (relatório profissional)"
                onClick={onExportPDF}
              >
                <FileDown className="h-4 w-4" />
                PDF
              </button>
            )}
            
            {onOpenAuditTrail && (
              <button
                className="px-3 py-1.5 text-sm rounded-md bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 border-2 border-amber-300 dark:border-amber-600 shadow-sm transition-all duration-200 font-medium flex items-center gap-2"
                title="Histórico de Alterações"
                onClick={onOpenAuditTrail}
              >
                <History className="h-4 w-4" />
                Histórico
              </button>
            )}
            
            <ThemeToggle />
          </div>
        </div>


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
              <span className="hidden sm:inline">Variáveis Globais</span>
            </TabsTrigger>
            
            <TabsTrigger 
              value="resumo"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-professional flex items-center gap-2 px-6 py-3"
            >
              <Calculator className="h-4 w-4" />
              <span className="hidden sm:inline">Financeiro</span>
            </TabsTrigger>
            
            {/* Consolidado temporariamente oculto */}
            
            <TabsTrigger 
              value="global"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-professional flex items-center gap-2 px-6 py-3"
            >
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Consolidado</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </header>
  );
};
