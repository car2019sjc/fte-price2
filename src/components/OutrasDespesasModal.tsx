import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Plus, 
  Clock, 
  TrendingUp, 
  Percent, 
  Building2, 
  Calculator,
  Users,
  DollarSign,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Perfil, PlanilhaInterna, VariaveisGlobais, CustoCalculado } from '../types';
import { calcularCustoPerfil } from '../utils/calculations';

interface OutrasDespesasModalProps {
  aberto: boolean;
  onClose: () => void;
  perfis: Perfil[];
  planilhasInternas: Record<string, PlanilhaInterna>;
  variaveisGlobais: VariaveisGlobais;
  custosCalculados: Record<string, CustoCalculado>;
  mesReferencia?: number; // Mês de referência (1-12)
  perfisAtivosMensais?: Record<number, Record<string, boolean>>;
  onMesChange?: (novoMes: number) => void; // Callback para mudança de mês
}

const OutrasDespesasModal: React.FC<OutrasDespesasModalProps> = ({
  aberto,
  onClose,
  perfis,
  planilhasInternas,
  variaveisGlobais,
  custosCalculados,
  mesReferencia,
  perfisAtivosMensais,
  onMesChange
}) => {
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  // Obter meses do projeto baseado nas planilhas internas
  const obterMesesProjeto = () => {
    const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
      p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
      p.projetoInicioMes && p.projetoInicioMes > 0
    );

    if (planilhasAtivas.length === 0) {
      // Fallback: meses padrão
      const meses = [
        'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
      ];
      return meses.map((nome, index) => ({
        mes: index + 1,
        nome,
        nomeCompleto: nome
      }));
    }

    const planilha = planilhasAtivas[0];
    const inicioProjetoMes = planilha.projetoInicioMes;
    const duracaoProjeto = planilha.projetoDuracaoMeses;
    const anoInicioProjeto = planilha.projetoInicioAno || new Date().getFullYear();

    const mesesNomes = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];

    const mesesProjeto = [];
    for (let i = 0; i < duracaoProjeto; i++) {
      const mesAbsoluto = inicioProjetoMes + i;
      const mes = ((mesAbsoluto - 1) % 12) + 1;
      const anoReal = anoInicioProjeto + Math.floor((mesAbsoluto - 1) / 12);
      const sufixoAno = Math.floor((mesAbsoluto - 1) / 12) > 0 ? ` (${Math.floor((mesAbsoluto - 1) / 12) + 1}º Ano)` : '';
      
      mesesProjeto.push({
        mes,
        nome: mesesNomes[mes - 1],
        nomeCompleto: `${mesesNomes[mes - 1]} ${anoReal}${sufixoAno}`
      });
    }

    return mesesProjeto;
  };

  const mesesProjeto = obterMesesProjeto();
  const mesAtualIndex = mesesProjeto.findIndex(m => m.mes === mesReferencia);
  const mesAtual = mesAtualIndex >= 0 ? mesesProjeto[mesAtualIndex] : mesesProjeto[0];

  // Funções de navegação
  const podeIrAnterior = mesAtualIndex > 0;
  const podeIrProximo = mesAtualIndex < mesesProjeto.length - 1;

  const irParaMesAnterior = () => {
    if (podeIrAnterior && onMesChange) {
      const novoIndex = mesAtualIndex - 1;
      onMesChange(mesesProjeto[novoIndex].mes);
    }
  };

  const irParaMesProximo = () => {
    if (podeIrProximo && onMesChange) {
      const novoIndex = mesAtualIndex + 1;
      onMesChange(mesesProjeto[novoIndex].mes);
    }
  };

  // Função para resolver o nome correto do perfil (usando nome da planilha como fonte de verdade)
  const resolverNomePerfil = (p: Perfil) => {
    const plan = planilhasInternas[p.planilhaInterna];
    return plan?.nome || p.perfil;
  };

  // Calcular totais baseados nos perfis ativos no mês de referência
  const calcularTotais = () => {
    let totalSobreAviso = 0;
    let totalAdicionalNoturno = 0;
    let totalHorasExtras = 0;
    let totalLucro = 0;
    let totalComissoesAccount = 0;
    let totalComissoesGerente = 0;
    let totalDespesasAdm = 0;
    let totalAjustesComerciais = 0;
    let totalFTEs = 0;

    console.log('🔧 OutrasDespesasModal: Iniciando cálculo dos totais...');
    console.log('📊 Total de perfis recebidos:', perfis.length);
    console.log('🗓️ Mês de referência:', mesReferencia);
    console.log('💾 Custos calculados disponíveis:', Object.keys(custosCalculados).length);

    // Filtrar perfis ativos no mês de referência
    const perfisAtivos = perfis.filter(perfil => {
      // Se não há perfisAtivosMensais ou mesReferencia, usar status ativo geral
      if (!perfisAtivosMensais || !mesReferencia) {
        console.log(`🔍 OutrasDespesasModal: Perfil ${perfil.perfil} - usando status ativo geral: ${perfil.ativo}`);
        return perfil.ativo;
      }
      
      // Verificar se o perfil está ativo no mês específico
      const perfisDoMes = perfisAtivosMensais[mesReferencia] || {};
      const ativoNoMes = perfisDoMes[perfil.id];
      
      // Se não há registro mensal para este perfil, usar status ativo geral como fallback
      const statusFinal = ativoNoMes !== undefined ? ativoNoMes : perfil.ativo;
      
      console.log(`🔍 OutrasDespesasModal: Perfil ${perfil.perfil} - mês ${mesReferencia}: mensal=${ativoNoMes}, geral=${perfil.ativo}, final=${statusFinal}`);
      
      return statusFinal;
    });

    console.log('✅ Perfis ativos no mês:', perfisAtivos.length);
    console.log('📋 Lista de perfis ativos:', perfisAtivos.map(p => ({ 
      id: p.id, 
      perfil: p.perfil, 
      ftes: p.ftes,
      temCusto: !!custosCalculados[p.id]
    })));

    perfisAtivos.forEach(perfil => {
        const custo = custosCalculados[perfil.id];
        
        // Debug para perfis específicos mencionados
        if (perfil.perfil.includes('N1 Pl. Ad') || perfil.perfil.includes('N2 Sr. An+Sa+He') || perfil.perfil.includes('Camaçari')) {
          console.log(`🔍 Perfil específico encontrado: ${perfil.perfil} - ativo: ${perfil.ativo}, custo disponível: ${!!custo}`);
          if (custo) {
            console.log(`🔍 Detalhes do perfil ${perfil.perfil}:`, {
              adicionalNoturno: custo.detalhes.adicionalNoturno,
              sobreAviso: custo.detalhes.sobreAviso,
              horasExtras: custo.detalhes.horasExtras,
              ftes: perfil.ftes,
              custoTotal: custo.custoTotal
            });
          } else {
            console.log(`❌ Perfil ${perfil.perfil} não tem custo calculado!`);
          }
        }
        
        if (custo) {
          const detalhes = custo.detalhes;
          const ftes = perfil.ftes;
          
          console.log(`🔍 OutrasDespesasModal: Processando perfil ${perfil.perfil}:`, {
            ftes,
            custoTotal: custo.custoTotal,
            detalhesDisponivel: !!detalhes,
            sobreAviso: detalhes?.sobreAviso || 0,
            adicionalNoturno: detalhes?.adicionalNoturno || 0,
            horasExtras: detalhes?.horasExtras || 0,
            lucro: detalhes?.lucro || 0,
            comissoes: detalhes?.comissoes || {},
            despesasAdm: detalhes?.despesasAdm || 0
          });
          
          totalSobreAviso += (detalhes?.sobreAviso || 0) * ftes;
          totalAdicionalNoturno += (detalhes?.adicionalNoturno || 0) * ftes;
          totalHorasExtras += (detalhes?.horasExtras || 0) * ftes;
          totalLucro += (detalhes?.lucro || 0) * ftes;
          // Usar os valores já calculados nos detalhes (mesmos valores da planilha)
          totalComissoesAccount += (detalhes?.comissoes?.account || 0) * ftes;
          totalComissoesGerente += (detalhes?.comissoes?.gerenteOp || 0) * ftes;
          totalDespesasAdm += (detalhes?.despesasAdm || 0) * ftes;
          
          // Calcular ajustes comerciais baseado nos valores da planilha
          const valorAdicional = detalhes?.valorAdicional || 0;
          const fatorAjuste = detalhes?.fatorAjuste || 1;
          const desconto = detalhes?.desconto || 0;
          
          // Ajustes comerciais = Valor Adicional + (Fator de Ajuste - 1) * Custo Base + Desconto
          const valorBase = custo.custoTotal;
          const ajusteFator = valorBase * (fatorAjuste - 1);
          const ajusteComercial = valorAdicional + ajusteFator + desconto;
          
          
          totalAjustesComerciais += ajusteComercial * ftes;
          
          totalFTEs += ftes;
        }
      });

    console.log('📊 OutrasDespesasModal: Totais finais calculados:');
    console.log(`  🎯 Total FTEs: ${totalFTEs}`);
    console.log(`  📞 Total Sobre Aviso: R$ ${totalSobreAviso.toFixed(2)}`);
    console.log(`  🌙 Total Adicional Noturno: R$ ${totalAdicionalNoturno.toFixed(2)}`);
    console.log(`  ⏰ Total Horas Extras: R$ ${totalHorasExtras.toFixed(2)}`);
    console.log(`  💰 Total Lucro: R$ ${totalLucro.toFixed(2)}`);
    console.log(`  📊 Total Account: R$ ${totalComissoesAccount.toFixed(2)}`);
    console.log(`  👨‍💼 Total Gerente: R$ ${totalComissoesGerente.toFixed(2)}`);
    console.log(`  🏢 Total Desp. Adm: R$ ${totalDespesasAdm.toFixed(2)}`);
    console.log(`  🔧 Total Ajustes: R$ ${totalAjustesComerciais.toFixed(2)}`);
    
    return {
      totalSobreAviso,
      totalAdicionalNoturno,
      totalHorasExtras,
      totalLucro,
      totalComissoesAccount,
      totalComissoesGerente,
      totalDespesasAdm,
      totalAjustesComerciais,
      totalFTEs
    };
  };

  const totais = calcularTotais();

  // Debug: mostrar todos os perfis ativos
  console.log('🔍 Todos os perfis ativos:', perfis.filter(p => p.ativo).map(p => ({ 
    perfil: p.perfil, 
    ativo: p.ativo, 
    ftes: p.ftes,
    temCusto: !!custosCalculados[p.id]
  })));

  return (
    <Dialog open={aberto} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-primary" />
              Outras Despesas - Análise Detalhada
            </div>
            
            {/* Seletor de Mês do Projeto */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={irParaMesAnterior}
                disabled={!podeIrAnterior}
                className="h-8 w-8 p-0"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              
              <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 border-yellow-200 hover:bg-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-200 dark:border-yellow-800 px-3 py-1">
                {mesAtual?.nomeCompleto || 'Mês Atual'}
              </Badge>
              
              <Button
                variant="outline"
                size="sm"
                onClick={irParaMesProximo}
                disabled={!podeIrProximo}
                className="h-8 w-8 p-0"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              
              <div className="text-xs text-muted-foreground ml-2">
                {mesAtualIndex + 1} de {mesesProjeto.length}
              </div>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Resumo Geral */}
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-5 w-5" />
                Resumo Geral
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{totais.totalFTEs.toFixed(1)}</p>
                  <p className="text-sm text-muted-foreground">Total FTEs</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{perfis.filter(p => p.ativo).length}</p>
                  <p className="text-sm text-muted-foreground">Perfis Ativos</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cards de Despesas */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Sobre Aviso */}
            <Card className="border-l-4 border-l-blue-500 shadow-professional">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Sobre Aviso</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {formatCurrency(totais.totalSobreAviso)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Sobre aviso × FTEs
                    </p>
                  </div>
                  <Clock className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            {/* Adicional Noturno */}
            <Card className="border-l-4 border-l-cyan-500 shadow-professional">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Adicional Noturno</p>
                    <p className="text-2xl font-bold text-cyan-600">
                      {formatCurrency(totais.totalAdicionalNoturno)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Adicional noturno × FTEs
                    </p>
                  </div>
                  <Clock className="h-8 w-8 text-cyan-500" />
                </div>
              </CardContent>
            </Card>

            {/* Total de Horas Extras */}
            <Card className="border-l-4 border-l-orange-500 shadow-professional">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total de Horas Extras</p>
                    <p className="text-2xl font-bold text-orange-600">
                      {formatCurrency(totais.totalHorasExtras)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Horas extras × FTEs
                    </p>
                  </div>
                  <Clock className="h-8 w-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>

            {/* Total Lucro */}
            <Card className="border-l-4 border-l-green-500 shadow-professional">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Lucro</p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(totais.totalLucro)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Margem de lucro × FTEs
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            {/* Total Comissões Account */}
            <Card className="border-l-4 border-l-purple-500 shadow-professional">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Account</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {formatCurrency(totais.totalComissoesAccount)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Account × FTEs
                    </p>
                  </div>
                  <Percent className="h-8 w-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>

            {/* Total Comissões Gerente */}
            <Card className="border-l-4 border-l-violet-500 shadow-professional">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Gerente</p>
                    <p className="text-2xl font-bold text-violet-600">
                      {formatCurrency(totais.totalComissoesGerente)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Gerente × FTEs
                    </p>
                  </div>
                  <Users className="h-8 w-8 text-violet-500" />
                </div>
              </CardContent>
            </Card>

            {/* Total Despesas Administrativas */}
            <Card className="border-l-4 border-l-red-500 shadow-professional">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Despesas Administrativas</p>
                    <p className="text-2xl font-bold text-red-600">
                      {formatCurrency(totais.totalDespesasAdm)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Despesas adm × FTEs
                    </p>
                  </div>
                  <Building2 className="h-8 w-8 text-red-500" />
                </div>
              </CardContent>
            </Card>

            {/* Ajustes Comerciais */}
            <Card className="border-l-4 border-l-indigo-500 shadow-professional">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Ajustes Comerciais</p>
                    <p className="text-2xl font-bold text-indigo-600">
                      {formatCurrency(totais.totalAjustesComerciais)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Fator de ajuste × FTEs
                    </p>
                  </div>
                  <Calculator className="h-8 w-8 text-indigo-500" />
                </div>
              </CardContent>
            </Card>

            {/* Resumo Financeiro */}
            <Card className="border-l-4 border-l-gray-500 shadow-professional">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Resumo Financeiro</p>
                    <p className="text-2xl font-bold text-gray-600">
                      {formatCurrency(totais.totalLucro + totais.totalComissoesAccount + totais.totalComissoesGerente + totais.totalAjustesComerciais)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Lucro + Account + Gerente + Ajustes
                    </p>
                  </div>
                  <DollarSign className="h-8 w-8 text-gray-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detalhamento por Perfil */}
          <Card className="shadow-professional">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Detalhamento por Perfil
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(() => {
                  // Usar a mesma lógica de filtro por mês
                  const perfisFiltrados = perfis.filter(perfil => {
                    if (!perfisAtivosMensais || !mesReferencia) {
                      return perfil.ativo;
                    }
                    
                    const perfisDoMes = perfisAtivosMensais[mesReferencia] || {};
                    const ativoNoMes = perfisDoMes[perfil.id];
                    
                    // Se não há registro mensal para este perfil, usar status ativo geral como fallback
                    return ativoNoMes !== undefined ? ativoNoMes : perfil.ativo;
                  });
                  console.log(`🔍 OutrasDespesasModal: Exibindo ${perfisFiltrados.length} perfis ativos no mês ${mesReferencia || 'atual'} de ${perfis.length} total`);
                  return perfisFiltrados;
                })()
                  .map(perfil => {
                    const custo = custosCalculados[perfil.id];
                    if (!custo) return null;

                    const detalhes = custo.detalhes;
                    const ftes = perfil.ftes;

                    return (
                      <div key={perfil.id} className="border rounded-lg p-4 bg-muted/30">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h4 className="font-semibold">{resolverNomePerfil(perfil)}</h4>
                            <p className="text-sm text-muted-foreground">
                              {perfil.localidade} • {ftes} FTE{ftes !== 1 ? 's' : ''}
                            </p>
                          </div>
                          <Badge variant="secondary">
                            {formatCurrency(custo.custoTotal)}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-9 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Horas Extras</p>
                            <p className="font-medium text-orange-600">
                              {formatCurrency(detalhes.horasExtras * ftes)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Sobre Aviso</p>
                            <p className="font-medium text-blue-600">
                              {formatCurrency(detalhes.sobreAviso * ftes)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Adicional Noturno</p>
                            <p className="font-medium text-cyan-600">
                              {formatCurrency(detalhes.adicionalNoturno * ftes)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Lucro</p>
                            <p className="font-medium text-green-600">
                              {formatCurrency(detalhes.lucro * ftes)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Account</p>
                            <p className="font-medium text-purple-600">
                              {formatCurrency(detalhes.comissoes.account * ftes)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Gerente</p>
                            <p className="font-medium text-violet-600">
                              {formatCurrency(detalhes.comissoes.gerenteOp * ftes)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Desp. Adm</p>
                            <p className="font-medium text-red-600">
                              {formatCurrency(detalhes.despesasAdm * ftes)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Ajustes Comerciais</p>
                            <p className="font-medium text-indigo-600">
                              {formatCurrency(((detalhes.valorAdicional || 0) + (custo.custoTotal * ((detalhes.fatorAjuste || 1) - 1)) + (detalhes.desconto || 0)) * ftes)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OutrasDespesasModal;
