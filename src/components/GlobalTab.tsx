// MSP-FTE Professional Consolidado Tab Component

import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Building2, TrendingUp, TrendingDown, DollarSign, BarChart3, Calendar, Target, Zap, ChevronDown, ChevronRight, Maximize2, Minimize2, Users, Globe, Award, Activity, PieChart, FileText, Briefcase, Star, Info, Calculator, HelpCircle, BookOpen } from 'lucide-react';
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
  ano: number;
  mesAbsoluto: number;
  isRealizado: boolean;
}

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export const GlobalTab: React.FC<GlobalTabProps> = ({ empresas }) => {
  const [empresasExpandidas, setEmpresasExpandidas] = useState<Set<string>>(new Set());
  const [todasExpandidas, setTodasExpandidas] = useState(false);
  const [modalCalculosAberto, setModalCalculosAberto] = useState(false);

  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { 
      style: 'currency', 
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);

  const formatPercent = (value: number) => 
    `${value.toFixed(1)}%`;

  const toggleEmpresa = (empresaId: string) => {
    setEmpresasExpandidas(prev => {
      const novo = new Set(prev);
      if (novo.has(empresaId)) {
        novo.delete(empresaId);
      } else {
        novo.add(empresaId);
      }
      return novo;
    });
  };

  const expandirTodas = () => {
    const todasEmpresas = new Set(empresas.map(e => e.id));
    setEmpresasExpandidas(todasEmpresas);
    setTodasExpandidas(true);
  };

  const colapsarTodas = () => {
    setEmpresasExpandidas(new Set());
    setTodasExpandidas(false);
  };

  const dadosMensais = useMemo((): DadosMensaisEmpresa[] => {
    const dados: DadosMensaisEmpresa[] = [];

    empresas.forEach(empresa => {
      // Obter informações do projeto da empresa (usar a primeira planilha ativa como referência)
      const planilhasAtivas = Object.values(empresa.planilhasInternas || {}).filter(p => 
        p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
        p.projetoInicioMes && p.projetoInicioMes > 0
      );

      if (planilhasAtivas.length === 0) {
        // Se não há planilhas ativas, não exibir dados mensais para esta empresa
        return;
      }

      const planilhaReferencia = planilhasAtivas[0];
      const inicioMes = planilhaReferencia.projetoInicioMes;
      const duracaoMeses = planilhaReferencia.projetoDuracaoMeses;
      const anoInicio = planilhaReferencia.projetoInicioAno || new Date().getFullYear();

      // Gerar apenas os meses dentro do período do projeto
      for (let mesAbsoluto = 0; mesAbsoluto < duracaoMeses; mesAbsoluto++) {
        const mesAtualProjeto = inicioMes + mesAbsoluto;
        const anoAtualProjeto = anoInicio + Math.floor((mesAtualProjeto - 1) / 12);
        const mesCalendario = ((mesAtualProjeto - 1) % 12) + 1;
        const nomeMes = `${MESES[mesCalendario - 1]} ${anoAtualProjeto}`;
        

        // Buscar faturamento do mês (lógica mais permissiva)
        let faturamentoMensal = null;
        
        // Primeiro: tentar buscar por ano e mês exatos
        if (empresa.faturamentoMensal) {
          faturamentoMensal = empresa.faturamentoMensal.find(f => 
            f.mes === mesCalendario && f.ano === anoAtualProjeto
          );
          
          // Segundo: tentar buscar por mesAbsoluto
          if (!faturamentoMensal) {
            faturamentoMensal = empresa.faturamentoMensal.find(f => 
              f.mesAbsoluto === (mesAbsoluto + 1)
            );
          }
          
          // Terceiro: buscar apenas por mês (fallback para dados antigos)
          if (!faturamentoMensal) {
            faturamentoMensal = empresa.faturamentoMensal.find(f => 
              f.mes === mesCalendario && !f.ano // dados sem ano definido
            );
          }
        }
        
        const faturamento = faturamentoMensal?.valor || 0;
        
        // Buscar despesas do mês (lógica mais permissiva)
        let despesaMensal = null;
        
        // Primeiro: tentar buscar por ano e mês exatos
        if (empresa.despesasMensais) {
          despesaMensal = empresa.despesasMensais.find(d => 
            d.mes === mesCalendario && d.ano === anoAtualProjeto
          );
          
          // Segundo: tentar buscar por mesAbsoluto
          if (!despesaMensal) {
            despesaMensal = empresa.despesasMensais.find(d => 
              d.mesAbsoluto === (mesAbsoluto + 1)
            );
          }
          
          // Terceiro: buscar apenas por mês (fallback para dados antigos)
          if (!despesaMensal) {
            despesaMensal = empresa.despesasMensais.find(d => 
              d.mes === mesCalendario && !d.ano // dados sem ano definido
            );
          }
        }
        
        const despesas = despesaMensal?.valor || 0;
        
        // Calcular diferença e margem
        const diferenca = faturamento - despesas;
        const margem = faturamento > 0 ? (diferenca / faturamento) * 100 : 0;
        const percentualMargem = faturamento > 0 ? margem : 0;

        // Determinar se o mês é realizado (passado) ou previsto (futuro)
        const hoje = new Date();
        const anoAtual = hoje.getFullYear();
        const mesAtual = hoje.getMonth() + 1; // getMonth() retorna 0-11
        const isRealizado = (anoAtualProjeto < anoAtual) || 
                           (anoAtualProjeto === anoAtual && mesCalendario < mesAtual);

        dados.push({
          empresaId: empresa.id,
          empresaNome: empresa.nome,
          mes: mesCalendario,
          nomeMes,
          faturamento,
          despesas,
          diferenca,
          margem,
          percentualMargem,
          ano: anoAtualProjeto,
          mesAbsoluto: mesAbsoluto + 1,
          isRealizado
        });
      }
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

  // Calcular estatísticas globais
  const estatisticasGlobais = useMemo(() => {
    const totalEmpresas = empresas.length;
    const empresasAtivas = empresas.filter(e => 
      (e.faturamentoMensal && e.faturamentoMensal.length > 0) || 
      (e.despesasMensais && e.despesasMensais.length > 0)
    ).length;
    
    let totalFaturamentoGlobal = 0;
    let totalDespesasGlobal = 0;
    let totalFTEs = 0;
    let totalPerfis = 0;
    let mesesComDados = 0;
    
    empresas.forEach(empresa => {
      // Faturamento
      if (empresa.faturamentoMensal) {
        totalFaturamentoGlobal += empresa.faturamentoMensal.reduce((sum, f) => sum + (f?.valor || 0), 0);
      }
      
      // Despesas
      if (empresa.despesasMensais) {
        totalDespesasGlobal += empresa.despesasMensais.reduce((sum, d) => sum + (d?.valor || 0), 0);
      }
      
      // FTEs e Perfis
      if (empresa.perfis) {
        totalFTEs += empresa.perfis.reduce((sum, p) => sum + (p?.ftes || 0), 0);
        totalPerfis += empresa.perfis.filter(p => p?.ativo).length;
      }
      
      // Meses com dados
      const mesesEmpresa = Math.max(
        empresa.faturamentoMensal?.filter(f => f?.valor > 0).length || 0,
        empresa.despesasMensais?.filter(d => d?.valor > 0).length || 0
      );
      mesesComDados = Math.max(mesesComDados, mesesEmpresa);
    });
    
    const diferencaGlobal = totalFaturamentoGlobal - totalDespesasGlobal;
    const margemGlobal = totalFaturamentoGlobal > 0 ? (diferencaGlobal / totalFaturamentoGlobal) * 100 : 0;
    const custoMedioPorFTE = totalFTEs > 0 ? totalDespesasGlobal / totalFTEs : 0;
    
    return {
      totalEmpresas,
      empresasAtivas,
      totalFaturamentoGlobal,
      totalDespesasGlobal,
      diferencaGlobal,
      margemGlobal,
      totalFTEs,
      totalPerfis,
      custoMedioPorFTE,
      mesesComDados
    };
  }, [empresas]);

  return (
    <div className="space-y-8">
      {/* Header Redesenhado - Mais Criativo e Informativo */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-950/30 dark:via-indigo-950/30 dark:to-purple-950/30 border-2 border-blue-200/50 dark:border-blue-800/50">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-blue-400/20 to-purple-400/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-indigo-400/20 to-cyan-400/20 rounded-full blur-2xl"></div>
        
        <div className="relative p-8">
          {/* Header Principal */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg">
                  <Globe className="h-10 w-10 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                    Consolidado Global
                  </h1>
                  <div className="flex items-center gap-2">
                    <div className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-300/50 backdrop-blur-sm">
                      <span className="text-lg font-bold text-blue-700 dark:text-blue-300">
                        {new Date().getFullYear()}
                      </span>
                    </div>
                    <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                      <Activity className="h-3 w-3 mr-1" />
                      Ativo
                    </Badge>
                  </div>
                </div>
                <p className="text-lg text-muted-foreground font-medium">
                  Visão Estratégica Multi-Empresarial • Performance em Tempo Real
                </p>
                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Building2 className="h-4 w-4" />
                    <span>{estatisticasGlobais.empresasAtivas} de {estatisticasGlobais.totalEmpresas} empresas ativas</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>Período de {estatisticasGlobais.mesesComDados} meses</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* KPIs Principais com Tooltips Explicativos */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="text-center p-3 rounded-lg bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-white/30 hover:bg-white/85 transition-all cursor-help shadow-sm">
                      <div className="flex items-center justify-center mb-2">
                        <div className="p-1.5 rounded-md bg-green-100 dark:bg-green-900/30">
                          <DollarSign className="h-4 w-4 text-green-600" />
                        </div>
                        <Info className="h-3 w-3 text-muted-foreground ml-1" />
                      </div>
                      <p className="text-lg font-semibold text-green-600 mb-1">
                        {formatCurrency(estatisticasGlobais.totalFaturamentoGlobal)}
                      </p>
                      <p className="text-xs text-muted-foreground">Faturamento Total</p>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs p-4">
                    <div className="space-y-2">
                      <p className="font-semibold text-green-600">📊 Faturamento Total</p>
                      <p className="text-sm">Soma de todos os valores de faturamento lançados em todas as empresas do portfólio.</p>
                      <div className="bg-muted p-2 rounded text-xs font-mono">
                        <p>Σ (Faturamento de todas as empresas)</p>
                        <p>= Empresa₁ + Empresa₂ + ... + EmpresaN</p>
                      </div>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="text-center p-3 rounded-lg bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-white/30 hover:bg-white/85 transition-all cursor-help shadow-sm">
                      <div className="flex items-center justify-center mb-2">
                        <div className="p-1.5 rounded-md bg-blue-100 dark:bg-blue-900/30">
                          <TrendingUp className="h-4 w-4 text-blue-600" />
                        </div>
                        <Info className="h-3 w-3 text-muted-foreground ml-1" />
                      </div>
                      <p className="text-lg font-semibold text-blue-600 mb-1">
                        {estatisticasGlobais.margemGlobal >= 0 ? '+' : ''}{estatisticasGlobais.margemGlobal.toFixed(1)}%
                      </p>
                      <p className="text-xs text-muted-foreground">Margem Global</p>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs p-4">
                    <div className="space-y-2">
                      <p className="font-semibold text-blue-600">📈 Margem Global</p>
                      <p className="text-sm">Percentual de lucro consolidado de todas as empresas.</p>
                      <div className="bg-muted p-2 rounded text-xs font-mono">
                        <p>Margem = (Faturamento - Despesas) / Faturamento × 100</p>
                        <p>= ({formatCurrency(estatisticasGlobais.totalFaturamentoGlobal)} - {formatCurrency(estatisticasGlobais.totalDespesasGlobal)}) / {formatCurrency(estatisticasGlobais.totalFaturamentoGlobal)} × 100</p>
                      </div>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="text-center p-3 rounded-lg bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-white/30 hover:bg-white/85 transition-all cursor-help shadow-sm">
                      <div className="flex items-center justify-center mb-2">
                        <div className="p-1.5 rounded-md bg-purple-100 dark:bg-purple-900/30">
                          <Users className="h-4 w-4 text-purple-600" />
                        </div>
                        <Info className="h-3 w-3 text-muted-foreground ml-1" />
                      </div>
                      <p className="text-lg font-semibold text-purple-600 mb-1">
                        {estatisticasGlobais.totalFTEs.toFixed(1)}
                      </p>
                      <p className="text-xs text-muted-foreground">Total FTEs</p>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs p-4">
                    <div className="space-y-2">
                      <p className="font-semibold text-purple-600">👥 Total FTEs</p>
                      <p className="text-sm">Soma de todos os Full Time Equivalents (FTEs) ativos em todas as empresas.</p>
                      <div className="bg-muted p-2 rounded text-xs font-mono">
                        <p>FTEs Total = Σ (FTEs por perfil ativo)</p>
                        <p>Considera apenas perfis com status "ativo"</p>
                      </div>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="text-center p-3 rounded-lg bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-white/30 hover:bg-white/85 transition-all cursor-help shadow-sm">
                      <div className="flex items-center justify-center mb-2">
                        <div className="p-1.5 rounded-md bg-orange-100 dark:bg-orange-900/30">
                          <Award className="h-4 w-4 text-orange-600" />
                        </div>
                        <Info className="h-3 w-3 text-muted-foreground ml-1" />
                      </div>
                      <p className="text-lg font-semibold text-orange-600 mb-1">
                        {formatCurrency(estatisticasGlobais.custoMedioPorFTE)}
                      </p>
                      <p className="text-xs text-muted-foreground">Custo/FTE</p>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs p-4">
                    <div className="space-y-2">
                      <p className="font-semibold text-orange-600">🏆 Custo Médio por FTE</p>
                      <p className="text-sm">Custo operacional médio por Full Time Equivalent.</p>
                      <div className="bg-muted p-2 rounded text-xs font-mono">
                        <p>Custo/FTE = Total Despesas / Total FTEs</p>
                        <p>= {formatCurrency(estatisticasGlobais.totalDespesasGlobal)} / {estatisticasGlobais.totalFTEs.toFixed(1)}</p>
                      </div>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>

          {/* Métricas Detalhadas com Tooltips */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-white/30 hover:bg-white/90 transition-all cursor-help shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-md bg-emerald-100 dark:bg-emerald-900/30">
                            <Briefcase className="h-4 w-4 text-emerald-600" />
                          </div>
                          <div>
                            <p className="font-medium text-emerald-700 dark:text-emerald-300 flex items-center gap-1 text-sm">
                              Portfólio
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </p>
                            <p className="text-xs text-muted-foreground">Empresas Ativas</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold text-emerald-600">{estatisticasGlobais.empresasAtivas}</p>
                          <p className="text-xs text-muted-foreground">{estatisticasGlobais.totalPerfis} perfis</p>
                        </div>
                      </div>
                      <div className="w-full bg-emerald-100 dark:bg-emerald-900/30 rounded-full h-1.5">
                        <div 
                          className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500" 
                          style={{ width: `${(estatisticasGlobais.empresasAtivas / estatisticasGlobais.totalEmpresas) * 100}%` }}
                        ></div>
                      </div>
                    </CardContent>
                  </Card>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs p-4">
                  <div className="space-y-2">
                    <p className="font-semibold text-emerald-600">💼 Portfólio de Empresas</p>
                    <p className="text-sm">Empresas com faturamento ou despesas lançadas, indicando atividade operacional.</p>
                    <div className="bg-muted p-2 rounded text-xs">
                      <p>Taxa de Ativação: {((estatisticasGlobais.empresasAtivas / estatisticasGlobais.totalEmpresas) * 100).toFixed(1)}%</p>
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-white/30 hover:bg-white/90 transition-all cursor-help shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-md bg-blue-100 dark:bg-blue-900/30">
                            <PieChart className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-blue-700 dark:text-blue-300 flex items-center gap-1 text-sm">
                              Performance
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </p>
                            <p className="text-xs text-muted-foreground">Resultado Global</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold text-blue-600">
                            {formatCurrency(Math.abs(estatisticasGlobais.diferencaGlobal))}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {estatisticasGlobais.diferencaGlobal >= 0 ? 'Lucro' : 'Prejuízo'}
                          </p>
                        </div>
                      </div>
                      <div className="w-full bg-blue-100 dark:bg-blue-900/30 rounded-full h-1.5">
                        <div 
                          className={`h-1.5 rounded-full transition-all duration-500 ${
                            estatisticasGlobais.margemGlobal >= 0 ? 'bg-blue-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min(Math.abs(estatisticasGlobais.margemGlobal), 100)}%` }}
                        ></div>
                      </div>
                    </CardContent>
                  </Card>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs p-4">
                  <div className="space-y-2">
                    <p className="font-semibold text-blue-600">📊 Performance Global</p>
                    <p className="text-sm">Resultado financeiro consolidado (Faturamento - Despesas).</p>
                    <div className="bg-muted p-2 rounded text-xs font-mono">
                      <p>Resultado = {formatCurrency(estatisticasGlobais.totalFaturamentoGlobal)} - {formatCurrency(estatisticasGlobais.totalDespesasGlobal)}</p>
                      <p>= {formatCurrency(estatisticasGlobais.diferencaGlobal)}</p>
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-white/30 hover:bg-white/90 transition-all cursor-help shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-md bg-purple-100 dark:bg-purple-900/30">
                            <Star className="h-4 w-4 text-purple-600" />
                          </div>
                          <div>
                            <p className="font-medium text-purple-700 dark:text-purple-300 flex items-center gap-1 text-sm">
                              Eficiência
                              <Info className="h-3 w-3 text-muted-foreground" />
                            </p>
                            <p className="text-xs text-muted-foreground">Operacional</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold text-purple-600">
                            {((estatisticasGlobais.totalFaturamentoGlobal / (estatisticasGlobais.totalDespesasGlobal || 1)) * 100).toFixed(0)}%
                          </p>
                          <p className="text-xs text-muted-foreground">ROI Global</p>
                        </div>
                      </div>
                      <div className="w-full bg-purple-100 dark:bg-purple-900/30 rounded-full h-1.5">
                        <div 
                          className="bg-purple-500 h-1.5 rounded-full transition-all duration-500" 
                          style={{ width: `${Math.min((estatisticasGlobais.totalFaturamentoGlobal / (estatisticasGlobais.totalDespesasGlobal || 1)) * 50, 100)}%` }}
                        ></div>
                      </div>
                    </CardContent>
                  </Card>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs p-4">
                  <div className="space-y-2">
                    <p className="font-semibold text-purple-600">⭐ Eficiência Operacional</p>
                    <p className="text-sm">ROI Global - retorno gerado para cada real investido em despesas.</p>
                    <div className="bg-muted p-2 rounded text-xs font-mono">
                      <p>ROI = Faturamento / Despesas × 100</p>
                      <p>Retorno: R$ {(estatisticasGlobais.totalFaturamentoGlobal / (estatisticasGlobais.totalDespesasGlobal || 1)).toFixed(2)} por R$ 1,00</p>
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          {/* Controles */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                <span>Análise Detalhada por Empresa</span>
              </div>
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                <span>Métricas Comparativas</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4" />
                <span>Performance Mensal</span>
              </div>
            </div>
            <div className="flex gap-3">
              <Dialog open={modalCalculosAberto} onOpenChange={setModalCalculosAberto}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 bg-blue-500/20 backdrop-blur-sm border-blue-300/50 hover:bg-blue-500/30 text-blue-700 dark:text-blue-300"
                  >
                    <Calculator className="h-4 w-4" />
                    Como Calculamos
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-2xl">
                      <BookOpen className="h-6 w-6 text-blue-600" />
                      Metodologia de Cálculos - Consolidado Global
                    </DialogTitle>
                  </DialogHeader>
                  
                  <div className="space-y-6 mt-6">
                    {/* Seção 1: Faturamento Total */}
                    <Card className="border-green-200 dark:border-green-800">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-300">
                          <DollarSign className="h-5 w-5" />
                          Faturamento Total
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-sm text-muted-foreground">
                          Soma consolidada de todos os valores de faturamento lançados em todas as empresas do portfólio.
                        </p>
                        <div className="bg-green-50 dark:bg-green-950/30 p-4 rounded-lg">
                          <p className="font-mono text-sm mb-2">
                            <strong>Fórmula:</strong> Faturamento Total = Σ(Faturamento de cada empresa)
                          </p>
                          <div className="text-xs space-y-1">
                            <p>• Inclui todos os meses com faturamento lançado</p>
                            <p>• Considera apenas valores &gt; 0</p>
                            <p>• Soma valores reais e previstos</p>
                          </div>
                        </div>
                        <div className="bg-muted p-3 rounded text-sm">
                          <p><strong>Exemplo:</strong></p>
                          <p>Empresa A: R$ 500.000 + Empresa B: R$ 300.000 = R$ 800.000</p>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Seção 2: Margem Global */}
                    <Card className="border-blue-200 dark:border-blue-800">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                          <TrendingUp className="h-5 w-5" />
                          Margem Global
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-sm text-muted-foreground">
                          Percentual de lucro consolidado calculado sobre o faturamento total.
                        </p>
                        <div className="bg-blue-50 dark:bg-blue-950/30 p-4 rounded-lg">
                          <p className="font-mono text-sm mb-2">
                            <strong>Fórmula:</strong> Margem = ((Faturamento Total - Despesas Totais) / Faturamento Total) × 100
                          </p>
                          <div className="text-xs space-y-1">
                            <p>• Resultado positivo = Lucro</p>
                            <p>• Resultado negativo = Prejuízo</p>
                            <p>• Considera todas as empresas consolidadas</p>
                          </div>
                        </div>
                        <div className="bg-muted p-3 rounded text-sm">
                          <p><strong>Cálculo Atual:</strong></p>
                          <p>({formatCurrency(estatisticasGlobais.totalFaturamentoGlobal)} - {formatCurrency(estatisticasGlobais.totalDespesasGlobal)}) / {formatCurrency(estatisticasGlobais.totalFaturamentoGlobal)} × 100 = {estatisticasGlobais.margemGlobal.toFixed(2)}%</p>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Seção 3: Total FTEs */}
                    <Card className="border-purple-200 dark:border-purple-800">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
                          <Users className="h-5 w-5" />
                          Total FTEs (Full Time Equivalents)
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-sm text-muted-foreground">
                          Soma de todos os Full Time Equivalents ativos em todas as empresas do portfólio.
                        </p>
                        <div className="bg-purple-50 dark:bg-purple-950/30 p-4 rounded-lg">
                          <p className="font-mono text-sm mb-2">
                            <strong>Fórmula:</strong> Total FTEs = Σ(FTEs de cada perfil ativo)
                          </p>
                          <div className="text-xs space-y-1">
                            <p>• Considera apenas perfis com status "ativo"</p>
                            <p>• FTE pode ser fracionário (ex: 0.5, 1.2, 2.0)</p>
                            <p>• Soma através de todas as empresas</p>
                          </div>
                        </div>
                        <div className="bg-muted p-3 rounded text-sm">
                          <p><strong>Exemplo:</strong></p>
                          <p>Perfil A: 1.0 FTE + Perfil B: 0.5 FTE + Perfil C: 2.0 FTE = 3.5 FTEs</p>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Seção 4: Custo por FTE */}
                    <Card className="border-orange-200 dark:border-orange-800">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-300">
                          <Award className="h-5 w-5" />
                          Custo Médio por FTE
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-sm text-muted-foreground">
                          Custo operacional médio por Full Time Equivalent, indicador de eficiência.
                        </p>
                        <div className="bg-orange-50 dark:bg-orange-950/30 p-4 rounded-lg">
                          <p className="font-mono text-sm mb-2">
                            <strong>Fórmula:</strong> Custo/FTE = Total Despesas / Total FTEs
                          </p>
                          <div className="text-xs space-y-1">
                            <p>• Menor valor = Maior eficiência</p>
                            <p>• Permite comparação entre empresas</p>
                            <p>• Benchmark de produtividade</p>
                          </div>
                        </div>
                        <div className="bg-muted p-3 rounded text-sm">
                          <p><strong>Cálculo Atual:</strong></p>
                          <p>{formatCurrency(estatisticasGlobais.totalDespesasGlobal)} / {estatisticasGlobais.totalFTEs.toFixed(1)} FTEs = {formatCurrency(estatisticasGlobais.custoMedioPorFTE)}</p>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Seção 5: ROI Global */}
                    <Card className="border-indigo-200 dark:border-indigo-800">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
                          <Star className="h-5 w-5" />
                          ROI Global (Return on Investment)
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-sm text-muted-foreground">
                          Retorno sobre investimento calculado como percentual de eficiência operacional.
                        </p>
                        <div className="bg-indigo-50 dark:bg-indigo-950/30 p-4 rounded-lg">
                          <p className="font-mono text-sm mb-2">
                            <strong>Fórmula:</strong> ROI = (Faturamento Total / Despesas Totais) × 100
                          </p>
                          <div className="text-xs space-y-1">
                            <p>• 100% = Equilíbrio (receita = custos)</p>
                            <p>• &gt; 100% = Lucro operacional</p>
                            <p>• &lt; 100% = Prejuízo operacional</p>
                          </div>
                        </div>
                        <div className="bg-muted p-3 rounded text-sm">
                          <p><strong>Interpretação:</strong></p>
                          <p>Para cada R$ 1,00 investido em despesas, retorna R$ {(estatisticasGlobais.totalFaturamentoGlobal / (estatisticasGlobais.totalDespesasGlobal || 1)).toFixed(2)} em faturamento</p>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Observações Importantes */}
                    <Card className="border-yellow-200 dark:border-yellow-800 bg-yellow-50/50 dark:bg-yellow-950/20">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-yellow-700 dark:text-yellow-300">
                          <HelpCircle className="h-5 w-5" />
                          Observações Importantes
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div className="space-y-1">
                          <p>• <strong>Período de Análise:</strong> Os cálculos consideram todos os meses com dados lançados</p>
                          <p>• <strong>Dados Reais vs Previstos:</strong> Inclui tanto valores realizados quanto projetados</p>
                            <p>• <strong>Empresas Ativas:</strong> Considera apenas empresas com faturamento ou despesas &gt; 0</p>
                          <p>• <strong>Atualização:</strong> Métricas são recalculadas automaticamente a cada alteração</p>
                          <p>• <strong>Moeda:</strong> Todos os valores são apresentados em Reais (BRL)</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </DialogContent>
              </Dialog>
              
              <Button
                variant="outline"
                size="sm"
                onClick={expandirTodas}
                className="gap-2 bg-white/60 backdrop-blur-sm border-white/20 hover:bg-white/80"
              >
                <Maximize2 className="h-4 w-4" />
                Expandir Todas
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={colapsarTodas}
                className="gap-2 bg-white/60 backdrop-blur-sm border-white/20 hover:bg-white/80"
              >
                <Minimize2 className="h-4 w-4" />
                Colapsar Todas
              </Button>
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

        const isExpanded = empresasExpandidas.has(empresaId);

        return (
          <Card key={empresaId} className="shadow-professional border-0 bg-gradient-to-br from-card to-card/50 backdrop-blur-sm">
            <CardHeader 
              className="pb-4 cursor-pointer hover:bg-muted/20 transition-colors"
              onClick={() => toggleEmpresa(empresaId)}
            >
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-3 text-2xl">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Building2 className="h-6 w-6 text-primary" />
                  </div>
                  <span className="text-foreground">
                    {dadosEmpresa[0]?.empresaNome}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-2 p-1 h-8 w-8"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleEmpresa(empresaId);
                    }}
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </Button>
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
            {isExpanded && (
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
{(() => {
                        // Agrupar dados por ano para criar subtotais
                        const dadosPorAno = dadosEmpresa.reduce((acc, dado) => {
                          if (!acc[dado.ano]) {
                            acc[dado.ano] = [];
                          }
                          acc[dado.ano].push(dado);
                          return acc;
                        }, {} as Record<number, typeof dadosEmpresa>);

                        const anos = Object.keys(dadosPorAno).map(Number).sort();
                        const elementos: JSX.Element[] = [];

                        anos.forEach((ano, anoIndex) => {
                          const dadosDoAno = dadosPorAno[ano];
                          
                          // Adicionar dados mensais do ano
                          dadosDoAno.forEach((dado, index) => {
                            const hoje = new Date();
                            const mesAtual = hoje.getMonth() + 1; // 1-12
                            const anoAtual = hoje.getFullYear();
                            const isAtual = dado.mes === mesAtual && dado.ano === anoAtual;
                            
                            elementos.push(
                              <TableRow 
                                key={`${dado.empresaId}-${dado.mes}-${dado.ano}`}
                                className={`transition-colors ${
                                  dado.isRealizado 
                                    ? 'bg-green-50/80 dark:bg-green-900/20 hover:bg-green-100/60 dark:hover:bg-green-800/30' 
                                    : isAtual
                                    ? 'bg-yellow-50/80 dark:bg-yellow-900/20 hover:bg-yellow-100/60 dark:hover:bg-yellow-800/30'
                                    : `${index % 2 === 0 ? 'bg-background' : 'bg-muted/20'} hover:bg-muted/50`
                                }`}
                              >
                                <TableCell className="font-medium px-4 py-3">
                                  <div className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${
                                      dado.isRealizado ? 'bg-green-500' : isAtual ? 'bg-yellow-500' : 'bg-blue-500'
                                    }`}></div>
                                    <span className="text-sm font-semibold">{dado.nomeMes}</span>
                                    <div className="flex gap-1">
                                      {isAtual && (
                                        <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                                          Atual
                                        </Badge>
                                      )}
                                      <Badge 
                                        variant={dado.isRealizado ? "default" : "outline"} 
                                        className={`text-xs ${
                                          dado.isRealizado 
                                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                                            : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                        }`}
                                      >
                                        {dado.isRealizado ? 'Real' : 'Previsto'}
                                      </Badge>
                                    </div>
                                  </div>
                                </TableCell>
                                <TableCell className="text-right px-4 py-3">
                                  <span className={`font-semibold text-sm ${dado.faturamento > 0 ? 'text-blue-600 dark:text-blue-400' : 'text-muted-foreground'}`}>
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
                                        {dado.percentualMargem.toFixed(1)}%
                                      </>
                                    ) : '-'}
                                  </span>
                                </TableCell>
                              </TableRow>
                            );
                          });

                          // Calcular subtotal do ano
                          const subtotalFaturamento = dadosDoAno.reduce((sum, d) => sum + d.faturamento, 0);
                          const subtotalDespesas = dadosDoAno.reduce((sum, d) => sum + d.despesas, 0);
                          const subtotalDiferenca = subtotalFaturamento - subtotalDespesas;
                          const margemMediaAno = subtotalFaturamento > 0 ? (subtotalDiferenca / subtotalFaturamento) * 100 : 0;

                          // Adicionar linha de subtotal do ano
                          elementos.push(
                            <TableRow 
                              key={`subtotal-${ano}`}
                              className="bg-orange-100 dark:bg-orange-900/30 border-t-2 border-orange-300 dark:border-orange-700"
                            >
                              <TableCell className="font-bold px-4 py-3 text-orange-800 dark:text-orange-200">
                                <div className="flex items-center gap-2">
                                  <BarChart3 className="h-4 w-4" />
                                  <span>Subtotal {ano}</span>
                                </div>
                              </TableCell>
                              <TableCell className="text-right px-4 py-3 font-bold text-orange-800 dark:text-orange-200">
                                {formatCurrency(subtotalFaturamento)}
                              </TableCell>
                              <TableCell className="text-right px-4 py-3 font-bold text-orange-800 dark:text-orange-200">
                                {formatCurrency(subtotalDespesas)}
                              </TableCell>
                              <TableCell className={`text-right px-4 py-3 font-bold ${
                                subtotalDiferenca >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                              }`}>
                                {subtotalDiferenca >= 0 ? '+' : ''}{formatCurrency(subtotalDiferenca)}
                              </TableCell>
                              <TableCell className={`text-right px-4 py-3 font-bold ${
                                margemMediaAno >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                              }`}>
                                {margemMediaAno >= 0 ? '+' : ''}{margemMediaAno.toFixed(1)}%
                              </TableCell>
                            </TableRow>
                          );
                        });

                        // Calcular total geral da empresa
                        const totalGeralFaturamento = dadosEmpresa.reduce((sum, d) => sum + d.faturamento, 0);
                        const totalGeralDespesas = dadosEmpresa.reduce((sum, d) => sum + d.despesas, 0);
                        const totalGeralDiferenca = totalGeralFaturamento - totalGeralDespesas;
                        const margemMediaGeral = totalGeralFaturamento > 0 ? (totalGeralDiferenca / totalGeralFaturamento) * 100 : 0;

                        // Adicionar linha de total geral
                        elementos.push(
                          <TableRow 
                            key="total-geral"
                            className="bg-gradient-to-r from-orange-200 to-orange-100 dark:from-orange-800/50 dark:to-orange-900/40 border-t-4 border-orange-400 dark:border-orange-600"
                          >
                            <TableCell className="font-bold px-4 py-4 text-orange-900 dark:text-orange-100 text-lg">
                              <div className="flex items-center gap-2">
                                <Award className="h-5 w-5" />
                                <span>Total Geral</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-right px-4 py-4 font-bold text-lg text-orange-900 dark:text-orange-100">
                              {formatCurrency(totalGeralFaturamento)}
                            </TableCell>
                            <TableCell className="text-right px-4 py-4 font-bold text-lg text-orange-900 dark:text-orange-100">
                              {formatCurrency(totalGeralDespesas)}
                            </TableCell>
                            <TableCell className={`text-right px-4 py-4 font-bold text-lg ${
                              totalGeralDiferenca >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                            }`}>
                              {totalGeralDiferenca >= 0 ? '+' : ''}{formatCurrency(totalGeralDiferenca)}
                            </TableCell>
                            <TableCell className={`text-right px-4 py-4 font-bold text-lg ${
                              margemMediaGeral >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                            }`}>
                              {margemMediaGeral >= 0 ? '+' : ''}{margemMediaGeral.toFixed(1)}%
                            </TableCell>
                          </TableRow>
                        );

                        return elementos;
                      })()}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            )}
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
