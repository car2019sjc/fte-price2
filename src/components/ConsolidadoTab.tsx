// MSP-FTE Professional Consolidado Tab Component

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, 
  Download, 
  TrendingUp, 
  PieChart,
  FileSpreadsheet,
  Calendar,
  Building2,
  Users
} from 'lucide-react';
import { Perfil, CustoCalculado, PlanilhaInterna, VariaveisGlobais, Empresa } from '../types';
// Export helpers
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

interface ConsolidadoTabProps {
  perfis: Perfil[];
  custosCalculados: Record<string, CustoCalculado>;
  empresaNome: string;
  planilhas: Record<string, PlanilhaInterna>;
  variaveisGlobais?: VariaveisGlobais;
  empresaAtual?: Empresa;
  mesReferencia?: number;
  perfisAtivosMensais?: Record<number, Record<string, boolean>>;
  onMesChange?: (mes: number) => void;
}

export const ConsolidadoTab: React.FC<ConsolidadoTabProps> = ({
  perfis,
  custosCalculados,
  empresaNome,
  planilhas,
  variaveisGlobais,
  empresaAtual,
  mesReferencia = new Date().getMonth() + 1,
  perfisAtivosMensais,
  onMesChange
}) => {
  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  // Colapsar/expandir seções
  const [colapsarLocalidade, setColapsarLocalidade] = useState(true);
  const [colapsarTipo, setColapsarTipo] = useState(true);
  const [colapsarDetalhado, setColapsarDetalhado] = useState(true);

  // Ativos no mês: respeita ativação mensal quando existir
  const perfisAtivos = perfis.filter(p => (perfisAtivosMensais?.[mesReferencia]?.[p.id]) ?? p.ativo);
  
  const totalFTEs = perfisAtivos.reduce((total, perfil) => total + perfil.ftes, 0);
  const custoTotalGeral = perfisAtivos.reduce((total, perfil) => {
    const custo = custosCalculados[perfil.id];
    return total + (custo?.custoTotal || 0);
  }, 0);

  // Análise por localidade
  const porLocalidade = perfisAtivos.reduce((acc, perfil) => {
    const custo = custosCalculados[perfil.id];
    if (!acc[perfil.localidade]) {
      acc[perfil.localidade] = {
        ftes: 0,
        custoTotal: 0,
        perfis: 0
      };
    }
    acc[perfil.localidade].ftes += perfil.ftes;
    acc[perfil.localidade].custoTotal += custo?.custoTotal || 0;
    acc[perfil.localidade].perfis += 1;
    return acc;
  }, {} as Record<string, { ftes: number; custoTotal: number; perfis: number }>);

  const resolverNomePerfil = (p: Perfil) => {
    const plan = planilhas[p.planilhaInterna];
    return plan?.nome || p.perfil;
  };

  // Análise por tipo de perfil (usando nome da planilha como fonte de verdade)
  const porTipoPerfil = perfisAtivos.reduce((acc, perfil) => {
    const custo = custosCalculados[perfil.id];
    const nomeTipo = resolverNomePerfil(perfil);
    if (!acc[nomeTipo]) {
      acc[nomeTipo] = {
        ftes: 0,
        custoTotal: 0,
        quantidade: 0,
        custoMedio: 0
      };
    }
    acc[nomeTipo].ftes += perfil.ftes;
    acc[nomeTipo].custoTotal += custo?.custoTotal || 0;
    acc[nomeTipo].quantidade += 1;
    return acc;
  }, {} as Record<string, { ftes: number; custoTotal: number; quantidade: number; custoMedio: number }>);

  // Calcular custo médio por tipo
  Object.keys(porTipoPerfil).forEach(tipo => {
    porTipoPerfil[tipo].custoMedio = porTipoPerfil[tipo].custoTotal / porTipoPerfil[tipo].ftes;
  });

  const handleExportarExcel = () => {
    const workbook = XLSX.utils.book_new();

    // 1) Resumo Executivo
    const resumoRows = [
      {
        Empresa: empresaNome,
        PerfisAtivos: perfisAtivos.length,
        TotalFTEs: Number(totalFTEs.toFixed(1)),
        CustoMedioPorFTE: Number((totalFTEs > 0 ? custoTotalGeral / totalFTEs : 0).toFixed(2)),
        CustoTotal: Number(custoTotalGeral.toFixed(2)),
      },
    ];
    const shResumo = XLSX.utils.json_to_sheet(resumoRows);
    XLSX.utils.book_append_sheet(workbook, shResumo, 'Resumo');

    // 2) Distribuição por Localidade
    const localidadeRows = Object.entries(porLocalidade).map(([localidade, d]) => ({
      Localidade: localidade,
      Perfis: d.perfis,
      FTEs: Number(d.ftes.toFixed(1)),
      CustoTotal: Number(d.custoTotal.toFixed(2)),
      ParticipacaoPercentual: Number(((d.custoTotal / (custoTotalGeral || 1)) * 100).toFixed(2)),
    }));
    const shLoc = XLSX.utils.json_to_sheet(localidadeRows);
    XLSX.utils.book_append_sheet(workbook, shLoc, 'Localidade');

    // 3) Análise por Tipo de Perfil
    const tipoRows = Object.entries(porTipoPerfil).map(([tipo, d]) => ({
      TipoPerfil: tipo,
      Instancias: d.quantidade,
      FTEs: Number(d.ftes.toFixed(1)),
      CustoMedio: Number(d.custoMedio.toFixed(2)),
      CustoTotal: Number(d.custoTotal.toFixed(2)),
      ParticipacaoPercentual: Number(((d.custoTotal / (custoTotalGeral || 1)) * 100).toFixed(2)),
    }));
    const shTipo = XLSX.utils.json_to_sheet(tipoRows);
    XLSX.utils.book_append_sheet(workbook, shTipo, 'Tipo de Perfil');

    // 4) Dados Detalhados por Perfil (todos os detalhes disponíveis)
    const detalhadoRows = perfisAtivos.map((perfil) => {
      const custo = custosCalculados[perfil.id];
      const d = custo?.detalhes;
      const enc = d?.detalhamentoEncargos;
      const ben = d?.detalhamentoBeneficios;
      const com = d?.comissoes;
      return {
        Empresa: empresaNome,
        PerfilID: perfil.id,
        Perfil: resolverNomePerfil(perfil),
        Localidade: perfil.localidade,
        FTEs: Number(perfil.ftes.toFixed(1)),
        // Remuneração e Adicionais
        SalarioBase: Number((d?.salarioBase || 0).toFixed(2)),
        RemuneracaoEstrategica: Number((d?.remuneracaoEstrategica || 0).toFixed(2)),
        AdicionalNoturno: Number((d?.adicionalNoturno || 0).toFixed(2)),
        HorasExtras: Number((d?.horasExtras || 0).toFixed(2)),
        SobreAviso: Number((d?.sobreAviso || 0).toFixed(2)),
        SalarioComAdicionais: Number((d?.salarioComAdicionais || 0).toFixed(2)),
        // Encargos (detalhados)
        Encargos_Total: Number((d?.encargos || 0).toFixed(2)),
        Encargos_INSSPatronal: Number((enc?.inssPatronal || 0).toFixed(2)),
        Encargos_Diretos: Number((enc?.encargosDirectos || 0).toFixed(2)),
        Encargos_Provisoes: Number((enc?.provisoes || 0).toFixed(2)),
        Encargos_SeguroAcidente: Number((enc?.seguroAcidente || 0).toFixed(2)),
        // Benefícios (detalhados)
        Beneficios_Total: Number((d?.beneficios || 0).toFixed(2)),
        Beneficios_Individuais: Number((ben?.beneficiosIndividuais || 0).toFixed(2)),
        Beneficios_Insumos: Number((ben?.beneficiosInsumos || 0).toFixed(2)),
        Beneficios_Globais: Number((ben?.beneficiosGlobais || 0).toFixed(2)),
        Assistencia_Medica: Number((ben?.assistenciaMedica || 0).toFixed(2)),
        // Despesas Adm e Formação
        DespesasAdministrativas: Number((d?.despesasAdm || 0).toFixed(2)),
        BaseDeCustos: Number(((d?.salarioComAdicionais || 0) + (d?.remuneracaoEstrategica || 0) + (d?.encargos || 0) + (d?.beneficios || 0) + (d?.despesasAdm || 0)).toFixed(2)),
        Lucro: Number((d?.lucro || 0).toFixed(2)),
        Comissoes_Account: Number((com?.account || 0).toFixed(2)),
        Comissoes_GerenteOp: Number((com?.gerenteOp || 0).toFixed(2)),
        Comissoes_Total: Number((com?.total || 0).toFixed(2)),
        PrecoSemImpostos: Number((d?.precoSemImpostos || 0).toFixed(2)),
        Impostos: Number((d?.impostos || 0).toFixed(2)),
        Dissidio: Number((d?.dissidio || 0).toFixed(2)),
        Ajuste_ValorAdicional: Number((d?.valorAdicional || 0).toFixed(2)),
        Ajuste_Fator: Number((d?.fatorAjuste || 0).toFixed(4)),
        DescontoPercentual: Number((d?.desconto || 0).toFixed(2)),
        ValorFinalUnitario: Number((d?.valorFinal || 0).toFixed(2)),
        CustoUnitario: Number((custo?.custoUnitario || 0).toFixed(2)),
        CustoTotal: Number((custo?.custoTotal || 0).toFixed(2)),
        Status: perfil.ativo ? 'Ativo' : 'Inativo',
      };
    });
    const shDetalhado = XLSX.utils.json_to_sheet(detalhadoRows);
    XLSX.utils.book_append_sheet(workbook, shDetalhado, 'Detalhado');

    // Ajuste rápido de largura na planilha detalhada
    const firstRow = detalhadoRows[0] || { _: '' } as Record<string, unknown>;
    const cols = Object.keys(firstRow).map((key) => ({
      wch: Math.max(
        key.length,
        ...detalhadoRows.map((r) => String((r as Record<string, unknown>)[key] ?? '').length)
      ) + 2,
    }));
    (shDetalhado as unknown as { ['!cols']?: Array<{ wch: number }> })['!cols'] = cols;

    // Planilha de Despesas Mensais (da empresa atual)
    if (empresaAtual?.despesasMensais && empresaAtual.despesasMensais.length > 0) {
      const despesasRows = empresaAtual.despesasMensais.map(despesa => ({
        Mes: despesa.nome,
        Valor: Number(despesa.valor.toFixed(2))
      }));
      const shDespesas = XLSX.utils.json_to_sheet(despesasRows);
      XLSX.utils.book_append_sheet(workbook, shDespesas, 'Despesas Mensais');
    }

    // Planilha de Faturamento Mensal (da empresa atual)
    if (empresaAtual?.faturamentoMensal && empresaAtual.faturamentoMensal.length > 0) {
      const faturamentoRows = empresaAtual.faturamentoMensal.map(faturamento => ({
        Mes: faturamento.nome,
        Valor: Number(faturamento.valor.toFixed(2))
      }));
      const shFaturamento = XLSX.utils.json_to_sheet(faturamentoRows);
      XLSX.utils.book_append_sheet(workbook, shFaturamento, 'Faturamento Mensal');
    }

    const wbout = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([wbout], { type: 'application/octet-stream' });
    const filename = `Consolidado_${empresaNome.replace(/\s+/g, '_')}.xlsx`;
    saveAs(blob, filename);
  };

  const handleExportarPDF = () => {
    // Placeholder: manter botão funcionalmente neutro por enquanto
    // Implementação de PDF pode usar jsPDF + autoTable futuramente
    console.info('Exportar PDF: ainda não implementado.');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="heading-lg">Relatório Consolidado</h2>
          <p className="text-muted-foreground">
            Análise completa e exportação de dados do projeto
          </p>
        </div>
        
        <div className="flex gap-2 items-center">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Mês</span>
            <select
              aria-label="Mês"
              className="px-3 py-2 rounded-md border border-input bg-background text-sm"
              value={mesReferencia}
              onChange={(e) => onMesChange && onMesChange(parseInt(e.target.value) || 1)}
            >
              {['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'].map((m, idx) => (
                <option key={idx+1} value={idx+1}>{m}</option>
              ))}
            </select>
          </div>
          <Button 
            variant="outline"
            onClick={handleExportarPDF}
          >
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            Exportar PDF
          </Button>
          
          <Button 
            onClick={handleExportarExcel}
            className="bg-gradient-primary hover:opacity-90 transition-professional shadow-elevated"
          >
            <Download className="mr-2 h-4 w-4" />
            Exportar Excel
          </Button>
        </div>
      </div>

      {/* Resumo Executivo */}
      <Card className="shadow-professional bg-gradient-accent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary">
            <Building2 className="h-6 w-6" />
            Resumo Executivo - {empresaNome}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-primary/10 p-3 rounded-full w-16 h-16 mx-auto mb-2 flex items-center justify-center">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <p className="text-2xl font-bold text-primary">{perfisAtivos.length}</p>
              <p className="text-sm text-muted-foreground">Perfis Ativos</p>
            </div>
            
            <div className="text-center">
              <div className="bg-success/10 p-3 rounded-full w-16 h-16 mx-auto mb-2 flex items-center justify-center">
                <Calendar className="h-8 w-8 text-success" />
              </div>
              <p className="text-2xl font-bold text-success">{totalFTEs.toFixed(1)}</p>
              <p className="text-sm text-muted-foreground">Total FTEs</p>
            </div>
            
            <div className="text-center">
              <div className="bg-warning/10 p-3 rounded-full w-16 h-16 mx-auto mb-2 flex items-center justify-center">
                <TrendingUp className="h-8 w-8 text-warning" />
              </div>
              <p className="text-xl font-bold text-warning">
                {formatCurrency(totalFTEs > 0 ? custoTotalGeral / totalFTEs : 0)}
              </p>
              <p className="text-sm text-muted-foreground">Custo Médio/FTE</p>
            </div>
            
            <div className="text-center">
              <div className="bg-destructive/10 p-3 rounded-full w-16 h-16 mx-auto mb-2 flex items-center justify-center">
                <BarChart3 className="h-8 w-8 text-destructive" />
              </div>
              <p className="text-xl font-bold text-destructive">{formatCurrency(custoTotalGeral)}</p>
              <p className="text-sm text-muted-foreground">Custo Total</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Análise por Localidade */}
        <Card className="shadow-professional">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5 text-primary" />
                Distribuição por Localidade
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setColapsarLocalidade(v => !v)}
              >
                {colapsarLocalidade ? 'Expandir' : 'Colapsar'}
              </Button>
            </div>
          </CardHeader>
          {!colapsarLocalidade && (
          <CardContent>
            {Object.keys(porLocalidade).length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Nenhum dado disponível</p>
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(porLocalidade).map(([localidade, dados]) => {
                  const percentual = (dados.custoTotal / custoTotalGeral) * 100;
                  return (
                    <div key={localidade} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{localidade}</span>
                        <Badge variant="outline">{percentual.toFixed(1)}%</Badge>
                      </div>
                      <div className="bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary rounded-full h-2 transition-professional"
                          style={{ width: `${percentual}%` }}
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-sm text-muted-foreground">
                        <span>{dados.perfis} perfis</span>
                        <span>{dados.ftes.toFixed(1)} FTEs</span>
                        <span>{formatCurrency(dados.custoTotal)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
          )}
        </Card>

        {/* Análise por Tipo de Perfil */}
        <Card className="shadow-professional">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-success" />
                Análise por Tipo de Perfil
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setColapsarTipo(v => !v)}
              >
                {colapsarTipo ? 'Expandir' : 'Colapsar'}
              </Button>
            </div>
          </CardHeader>
          {!colapsarTipo && (
          <CardContent>
            {Object.keys(porTipoPerfil).length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Nenhum dado disponível</p>
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(porTipoPerfil).map(([tipo, dados]) => {
                  const percentual = (dados.custoTotal / custoTotalGeral) * 100;
                  return (
                    <div key={tipo} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{tipo}</span>
                        <Badge variant="outline" className="bg-success/10 text-success">
                          {formatCurrency(dados.custoMedio)}
                        </Badge>
                      </div>
                      <div className="bg-muted rounded-full h-2">
                        <div 
                          className="bg-success rounded-full h-2 transition-professional"
                          style={{ width: `${percentual}%` }}
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-sm text-muted-foreground">
                        <span>{dados.quantidade} instâncias</span>
                        <span>{dados.ftes.toFixed(1)} FTEs</span>
                        <span>{formatCurrency(dados.custoTotal)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
          )}
        </Card>
      </div>

      {/* Tabela Detalhada para Exportação */}
      <Card className="shadow-professional">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-primary" />
              Dados Detalhados para Exportação
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setColapsarDetalhado(v => !v)}
            >
              {colapsarDetalhado ? 'Expandir' : 'Colapsar'}
            </Button>
          </div>
        </CardHeader>
        {!colapsarDetalhado && (
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-2 font-semibold">Perfil</th>
                  <th className="text-left py-2 px-2 font-semibold">Localidade</th>
                  <th className="text-right py-2 px-2 font-semibold">FTEs</th>
                  <th className="text-right py-2 px-2 font-semibold">Custo Unit.</th>
                  <th className="text-right py-2 px-2 font-semibold">Custo Total</th>
                  <th className="text-center py-2 px-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {perfisAtivos.map((perfil) => {
                  const custo = custosCalculados[perfil.id];
                  return (
                    <tr key={perfil.id} className="border-b border-border/50">
                      <td className="py-2 px-2">{resolverNomePerfil(perfil)}</td>
                      <td className="py-2 px-2">{perfil.localidade}</td>
                      <td className="py-2 px-2 text-right">{perfil.ftes.toFixed(1)}</td>
                      <td className="py-2 px-2 text-right">{formatCurrency(custo?.custoUnitario || 0)}</td>
                      <td className="py-2 px-2 text-right font-medium">{formatCurrency(custo?.custoTotal || 0)}</td>
                      <td className="py-2 px-2 text-center">
                        <Badge className="bg-success text-success-foreground text-xs">
                          Ativo
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
        )}
      </Card>
    </div>
  );
};