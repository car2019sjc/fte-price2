// MSP-FTE Professional Planilha Modal Component

import React, { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { 
  Save, 
  X, 
  Calculator,
  DollarSign,
  Clock,
  TrendingUp,
  Receipt,
  Settings,
  RefreshCw
} from 'lucide-react';
import { PlanilhaInterna, VariaveisGlobais, InsumosDetalhamento } from '../types';
import { calcularCustoUnitarioPlanilha } from '../utils/calculations';
import { useToast } from '../hooks/use-toast';

interface PlanilhaModalProps {
  open: boolean;
  onClose: () => void;
  planilha?: PlanilhaInterna;
  planilhaKey?: string;
  variaveisGlobais: VariaveisGlobais;
  onSalvar: (key: string, planilha: PlanilhaInterna) => void;
  onAbrirEncargos?: (planilhaKey: string) => void;
  onForcarRecalculo?: () => void;
}

export const PlanilhaModal: React.FC<PlanilhaModalProps> = ({
  open,
  onClose,
  planilha,
  planilhaKey,
  variaveisGlobais,
  onSalvar,
  onAbrirEncargos,
  onForcarRecalculo
}) => {
  const [formData, setFormData] = useState<PlanilhaInterna>({
    nome: '',
    titulo: '',
    salarioBase: 0,
    ultimaAtualizacao: new Date().toISOString()
  });
  const [isRecalculating, setIsRecalculating] = useState(false);

  const { toast } = useToast();

  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  // Função para calcular o total dos insumos detalhados
  const calcularTotalInsumos = (insumos?: Partial<InsumosDetalhamento>): number => {
    if (!insumos) return 0;
    
    const valeRefeicao = (insumos.valeRefeicaoDiario || 0) * (insumos.valeRefeicaoDias || 0);
    const valeTransporte = (insumos.valeTransporteDiario || 0) * (insumos.valeTransporteDias || 0);
    const ixer = insumos.ixer || 0;
    const assistenciaMedicaTotal = (insumos.assistenciaMedicaIndividual || 0) + (insumos.assistenciaMedicaFamiliar || 0);
    const outrosInsumos = (insumos.seguroVida || 0) + (insumos.auxilioEducacao || 0);
    
    return valeRefeicao + valeTransporte + ixer + assistenciaMedicaTotal + outrosInsumos;
  };

  // Funções para calcular os adicionais
  const calcularAdicionalNoturno = () => {
    const horas = formData.adicionalNoturnoHoras || 0;
    const dias = formData.adicionalNoturnoDias || 0;
    const percentual = formData.adicionalNoturnoPercentual || 0;
    const valorHora = formData.salarioBase / 220;

    if (!horas || !dias || !percentual) return 0;
    return valorHora * (percentual / 100) * (dias * horas);
  };

  const calcularHorasExtras = () => {
    const horas = formData.horasExtrasHoras || 0;
    const fator = formData.horasExtrasFator || 0;
    const valorHora = formData.salarioBase / 220;

    if (!horas || !fator) return 0;
    return valorHora * (1 + fator / 100) * horas;
  };

  const calcularSobreAviso = () => {
    const horas = formData.sobreAvisoHoras || 0;
    const valorHora = formData.salarioBase / 220;

    if (!horas) return 0;
    return valorHora * 0.30 * horas; // FATOR_SOBRE_AVISO = 0.30
  };

  const totalAdicionais = calcularAdicionalNoturno() + calcularHorasExtras() + calcularSobreAviso();

  // Inicializar dados do formulário
  useEffect(() => {
    if (planilha && open) {
      console.log('📊 PlanilhaModal: Carregando planilha existente:', {
        nome: planilha.nome,
        lucroPercentual: planilha.lucroPercentual,
        gerentePercentual: planilha.gerentePercentual,
        accountPercentual: planilha.accountPercentual
      });
      setFormData({ 
        ...planilha,
        fatorVendaComercial: planilha.fatorVendaComercial ?? 1,
        fatorAjusteTotal: planilha.fatorAjusteTotal ?? 1
      });
    } else if (open && !planilha) {
      // Inicializar com valores padrão para nova planilha
      console.log('📊 PlanilhaModal: Criando nova planilha com valores padrão');
      setFormData({
        nome: '',
        titulo: '',
        salarioBase: 0,
        ultimaAtualizacao: new Date().toISOString(),
        lucroPercentual: 0,
        gerentePercentual: 0,
        accountPercentual: 0,
        fatorVendaComercial: 1,
        fatorAjusteTotal: 1,
        descontoPercentual: 1
      });
    }
  }, [planilha, open]);

  // Calcular custos em tempo real com mais detalhamento
  const custoCalculado = useMemo(() => {
    try {
      // Debug: Log do formData completo para verificar os valores
      console.log('🔍 Debug formData completo:', {
        lucroPercentual: formData.lucroPercentual,
        gerentePercentual: formData.gerentePercentual,
        accountPercentual: formData.accountPercentual,
        salarioBase: formData.salarioBase,
        nome: formData.nome
      });
      return calcularCustoUnitarioPlanilha(formData, variaveisGlobais);
    } catch (error) {
      console.error('Erro no cálculo:', error);
      return 0;
    }
  }, [formData, variaveisGlobais]);

  // Calcular detalhes adicionais para exibição
  const detalhesCalculados = useMemo(() => {
    const salarioBase = formData.salarioBase || 0;
    const valorHora = salarioBase / 220; // JORNADA_MENSAL
    
    // Adicionais
    const adicionalNoturno = formData.adicionalNoturnoHoras && formData.adicionalNoturnoDias && formData.adicionalNoturnoPercentual ? 
      valorHora * (formData.adicionalNoturnoPercentual / 100) * (formData.adicionalNoturnoDias * formData.adicionalNoturnoHoras) : 0;
    
    const horasExtras = formData.horasExtrasHoras && formData.horasExtrasFator ? 
      valorHora * (1 + (formData.horasExtrasFator / 100)) * formData.horasExtrasHoras : 0;
    
    const sobreAviso = (formData.sobreAvisoHoras || 0) * valorHora * 0.30;
    
    const totalAdicionais = adicionalNoturno + horasExtras + sobreAviso;
    const salarioComAdicionais = salarioBase + totalAdicionais;
    
    // Encargos (estimativa baseada no salário base + adicionais)
    const estimativaEncargos = salarioComAdicionais * 0.647; // 64,7% conforme planilha
    
    // Benefícios (insumos detalhados ou individuais + globais)
    const beneficiosIndividuais = (formData.confraternizacao || 0) + 
                                 (formData.bonus || 0) + 
                                 (formData.demaisInsumos || 0) + 
                                 (formData.km || 0) + 
                                 (formData.outrosCelular || 0) +
                                 (formData.assistenciaMedica || 0) +
                                 (formData.assistenciaFamiliar || 0);
    
    const insumosDetalhados = formData.insumosDetalhamento?.total || 0;
    const temInsumosDetalhados = insumosDetalhados > 0;
    
    // Aplicar benefícios globais quando não há insumos detalhados
    const beneficiosGlobais = !temInsumosDetalhados ? (
      (variaveisGlobais.valeRefeicao || 0) +
      (variaveisGlobais.valeTransporte || 0) +
      (variaveisGlobais.ixer || 0) +
      (variaveisGlobais.assistenciaMedica || 0)
    ) : 0;
    
    const totalBeneficios = temInsumosDetalhados ? insumosDetalhados : (beneficiosIndividuais + beneficiosGlobais);
    
    // Estimativa de impostos
    const aliquotaImpostos = variaveisGlobais.tributos ? 
      (variaveisGlobais.tributos.iss + variaveisGlobais.tributos.cofins + 
       variaveisGlobais.tributos.pis + variaveisGlobais.tributos.contribuicaoSocial + 
       variaveisGlobais.tributos.irpj + variaveisGlobais.tributos.adicionalIrpj + 
       variaveisGlobais.tributos.inss) / 100 : 0;

    return {
      salarioBase,
      adicionalNoturno,
      horasExtras,
      sobreAviso,
      totalAdicionais,
      salarioComAdicionais,
      estimativaEncargos,
      totalBeneficios,
      beneficiosGlobais,
      aliquotaImpostos,
      valorHora
    };
  }, [formData]);

  // Calcular valores intermediários para as margens
  const calcularMargensIntermediarias = useMemo(() => {
    // Componentes detalhados para debug
    const { salarioComAdicionais, estimativaEncargos, totalBeneficios } = detalhesCalculados;
    
    console.log('🧮 CÁLCULO VALOR SEM IMPOSTOS - DETALHAMENTO:');
    console.log('💰 Salário com Adicionais (Base+Estratégica+Extras):', salarioComAdicionais);
    console.log('💼 Encargos:', estimativaEncargos);
    console.log('🎁 Total Benefícios:', totalBeneficios);

    // Despesas Administrativas
    const salarioBase = formData.salarioBase || 0;
    const despesasAdmValor = (formData.despesasAdmValor || 0) + 
                           ((formData.despesasAdmPercentual || 0) / 100 * (salarioBase + estimativaEncargos));
    console.log('🏢 Despesas Administrativas:', despesasAdmValor);

    // Lucro - calcular valor baseado em percentual ou valor fixo
    const lucroPercentual = (formData.lucroPercentual || 0) / 100;
    let lucroValor: number;
    
    if (formData.lucroValor && formData.lucroValor > 0) {
      lucroValor = formData.lucroValor;
    } else {
      lucroValor = (salarioComAdicionais + estimativaEncargos + totalBeneficios) * lucroPercentual;
    }
    console.log('📈 Lucro:', lucroValor);

    // Dissídio - calcular valor baseado em percentual sobre a base
    const dissidioValor = (formData.dissidioPercentual || 0) / 100 * (salarioComAdicionais + estimativaEncargos + totalBeneficios);
    console.log('📅 Dissídio:', dissidioValor);

    // FÓRMULA FINAL: Salário Base + Rem. Estratégica + Encargos + Benefícios + Total Despesas Adm + Lucro + Dissídio
    const precoSemImpostos = salarioComAdicionais + estimativaEncargos + totalBeneficios + despesasAdmValor + lucroValor + dissidioValor;
    
    console.log('✨ VALOR SEM IMPOSTOS TOTAL:', precoSemImpostos);
    console.log('📝 Fórmula: Sal.Adicionais(' + salarioComAdicionais + ') + Encargos(' + estimativaEncargos + ') + Benefícios(' + totalBeneficios + ') + Desp.Adm(' + despesasAdmValor + ') + Lucro(' + lucroValor + ') + Dissídio(' + dissidioValor + ')');

    // Valores intermediários para visualização (mantidos para compatibilidade)
    const custoBaseSemMargens = salarioBase + estimativaEncargos;
    const custoComDespesas = custoBaseSemMargens + despesasAdmValor;
    const custoComLucro = custoComDespesas + lucroValor;

    // Comissões baseadas no preço sem impostos
    const gerenteValor = precoSemImpostos * ((formData.gerentePercentual || 0) / 100);
    const accountValor = precoSemImpostos * ((formData.accountPercentual || 0) / 100);

    // Valores intermediários para visualização
    const custoComGerente = custoComLucro + gerenteValor;
    const custoComAccount = custoComGerente + accountValor;
    const custoComDissidio = precoSemImpostos + dissidioValor;

    return {
      custoBaseSemMargens,
      custoComDespesas,
      custoComLucro,
      custoComGerente,
      custoComAccount,
      custoComDissidio,
      precoSemImpostos,
      despesasAdmValor,
      lucroValor,
      gerenteValor,
      accountValor,
      dissidioValor
    };
  }, [formData, detalhesCalculados]);

  const handleInputChange = (field: keyof PlanilhaInterna, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSalvar = () => {
    if (!planilhaKey) {
      toast({
        title: "Erro",
        description: "Chave da planilha não encontrada.",
        variant: "destructive"
      });
      return;
    }

    if (!formData.nome.trim()) {
      toast({
        title: "Erro de validação",
        description: "O nome da planilha é obrigatório.",
        variant: "destructive"
      });
      return;
    }

    if (formData.salarioBase <= 0) {
      toast({
        title: "Erro de validação", 
        description: "O salário base deve ser maior que zero.",
        variant: "destructive"
      });
      return;
    }

    const planilhaAtualizada = {
      ...formData,
      ultimaAtualizacao: new Date().toISOString()
    };

    onSalvar(planilhaKey, planilhaAtualizada);
    onClose();
  };

  const handleFechar = () => {
    onClose();
  };

  const handleRecalcular = async () => {
    if (!onForcarRecalculo) {
      toast({
        title: "Erro",
        description: "Função de recálculo não disponível.",
        variant: "destructive"
      });
      return;
    }

    setIsRecalculating(true);
    
    try {
      // Força o recálculo de todos os dados
      onForcarRecalculo();
      
      toast({
        title: "Sucesso",
        description: "Todos os cálculos foram atualizados com sucesso!",
        variant: "default"
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao recalcular os dados. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsRecalculating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" />
            {planilha ? 'Editar Planilha' : 'Nova Planilha'}
          </DialogTitle>
          <DialogDescription>
            Configure os parâmetros de cálculo para esta planilha de custos profissionais
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulário Principal */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="basico" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="basico">Básico</TabsTrigger>
                <TabsTrigger value="adicionais">Adicionais</TabsTrigger>
                <TabsTrigger value="beneficios">Benefícios</TabsTrigger>
                <TabsTrigger value="insumos">Insumos</TabsTrigger>
                <TabsTrigger value="margens">Margens</TabsTrigger>
              </TabsList>

              {/* Aba Básico */}
              <TabsContent value="basico" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Informações Gerais</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="nome">Nome da Planilha *</Label>
                        <Input
                          id="nome"
                          value={formData.nome}
                          onChange={(e) => handleInputChange('nome', e.target.value)}
                          placeholder="Ex: Analista Sênior TI"
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="titulo">Título (Opcional)</Label>
                        <Input
                          id="titulo"
                          value={formData.titulo || ''}
                          onChange={(e) => handleInputChange('titulo', e.target.value)}
                          placeholder="Descrição detalhada do perfil"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="localidadePadrao">Localização Padrão</Label>
                      <Input
                        id="localidadePadrao"
                        value={formData.localidadePadrao || ''}
                        onChange={(e) => handleInputChange('localidadePadrao', e.target.value)}
                        placeholder="Ex: São Paulo - SP, Rio de Janeiro - RJ"
                      />
                      <p className="text-xs text-muted-foreground">
                        Esta localização será usada como padrão para novos perfis criados a partir desta planilha
                      </p>
                    </div>

                    <Separator />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="salarioBase">Salário Base (R$) *</Label>
                        <Input
                          id="salarioBase"
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.salarioBase || ''}
                          onChange={(e) => handleInputChange('salarioBase', parseFloat(e.target.value) || 0)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="remuneracaoEstrategica">Remuneração Estratégica (R$)</Label>
                        <Input
                          id="remuneracaoEstrategica"
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.remuneracaoEstrategica || ''}
                          onChange={(e) => handleInputChange('remuneracaoEstrategica', parseFloat(e.target.value) || 0)}
                        />
                      </div>
                    </div>

                    <Separator />

                    {/* Configuração de Encargos */}
                    <div className="bg-muted/50 p-4 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Encargos Trabalhistas</h4>
                          <p className="text-sm text-muted-foreground">
                            {formData.encargos?.totalEncargos 
                              ? `Total configurado: ${formatCurrency(formData.encargos.totalEncargos)}`
                              : 'Configure os encargos detalhados sobre o salário base'
                            }
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            if (planilhaKey && onAbrirEncargos) {
                              onAbrirEncargos(planilhaKey);
                            }
                          }}
                          disabled={!planilhaKey || !formData.salarioBase}
                        >
                          <Settings className="mr-2 h-4 w-4" />
                          Configurar Encargos
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Aba Adicionais */}
              <TabsContent value="adicionais" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Formulário */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      Adicionais de Horário
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Adicional Noturno */}
                    <div>
                      <h4 className="font-medium mb-3">Adicional Noturno</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="space-y-2">
                          <Label>Horas por dia</Label>
                          <Input
                            type="number"
                            min="0"
                            max="24"
                            value={formData.adicionalNoturnoHoras || ''}
                            onChange={(e) => handleInputChange('adicionalNoturnoHoras', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Dias por mês</Label>
                          <Input
                            type="number"
                            min="0"
                            max="31"
                            value={formData.adicionalNoturnoDias || ''}
                            onChange={(e) => handleInputChange('adicionalNoturnoDias', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Percentual (%)</Label>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            value={formData.adicionalNoturnoPercentual || ''}
                            onChange={(e) => handleInputChange('adicionalNoturnoPercentual', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Horas Extras */}
                    <div>
                      <h4 className="font-medium mb-3">Horas Extras</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Horas por mês</Label>
                          <Input
                            type="number"
                            min="0"
                            value={formData.horasExtrasHoras || ''}
                            onChange={(e) => handleInputChange('horasExtrasHoras', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Fator (%)</Label>
                          <Input
                            type="number"
                            min="0"
                            value={formData.horasExtrasFator || ''}
                            onChange={(e) => handleInputChange('horasExtrasFator', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Sobre Aviso */}
                    <div>
                      <h4 className="font-medium mb-3">Sobre Aviso</h4>
                      <div className="space-y-2">
                        <Label>Horas por mês</Label>
                        <Input
                          type="number"
                          min="0"
                          value={formData.sobreAvisoHoras || ''}
                          onChange={(e) => handleInputChange('sobreAvisoHoras', parseFloat(e.target.value) || 0)}
                          className="max-w-xs"
                        />
                      </div>
                    </div>
                    </CardContent>
                  </Card>

                  {/* Cálculos em Tempo Real */}
                  <Card className="bg-gradient-accent border-primary/20">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-primary">
                        <Calculator className="h-5 w-5" />
                        Cálculos dos Adicionais
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Total dos Adicionais */}
                      <div className="text-center bg-primary/10 p-3 rounded-lg">
                        <Badge className="bg-primary text-primary-foreground text-xl px-6 py-3 mb-2">
                          {formatCurrency(totalAdicionais)}
                        </Badge>
                        <p className="text-sm text-muted-foreground">
                          Total dos Adicionais
                        </p>
                      </div>

                      <Separator />

                      {/* Adicional Noturno */}
                      <div>
                        <h4 className="font-medium text-sm mb-2 text-primary">🌙 Adicional Noturno</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Valor Calculado:</span>
                            <span className="font-medium">{formatCurrency(calcularAdicionalNoturno())}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Horas Totais:</span>
                            <span className="font-medium">{(formData.adicionalNoturnoHoras || 0) * (formData.adicionalNoturnoDias || 0)}h</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Percentual:</span>
                            <span className="font-medium">{formData.adicionalNoturnoPercentual || 0}%</span>
                          </div>
                        </div>
                      </div>

                      <Separator />

                      {/* Horas Extras */}
                      <div>
                        <h4 className="font-medium text-sm mb-2 text-primary">⏰ Horas Extras</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Valor Calculado:</span>
                            <span className="font-medium">{formatCurrency(calcularHorasExtras())}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Horas por Mês:</span>
                            <span className="font-medium">{formData.horasExtrasHoras || 0}h</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Fator Adicional:</span>
                            <span className="font-medium">{formData.horasExtrasFator || 0}%</span>
                          </div>
                        </div>
                      </div>

                      <Separator />

                      {/* Sobre Aviso */}
                      <div>
                        <h4 className="font-medium text-sm mb-2 text-primary">📞 Sobre Aviso</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Valor Calculado:</span>
                            <span className="font-medium">{formatCurrency(calcularSobreAviso())}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Horas por Mês:</span>
                            <span className="font-medium">{formData.sobreAvisoHoras || 0}h</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Fator (30%):</span>
                            <span className="font-medium">30%</span>
                          </div>
                        </div>
                      </div>

                      <Separator />

                      {/* Valor/Hora Base */}
                      <div>
                        <h4 className="font-medium text-sm mb-2 text-primary">💰 Base de Cálculo</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Salário Base:</span>
                            <span className="font-medium">{formatCurrency(formData.salarioBase || 0)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Valor/Hora:</span>
                            <span className="font-medium">{formatCurrency((formData.salarioBase || 0) / 220)}</span>
                          </div>
                        </div>
                      </div>
                  </CardContent>
                </Card>
                </div>
              </TabsContent>

              {/* Aba Benefícios */}
              <TabsContent value="beneficios" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5" />
                      Benefícios e Insumos
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Confraternização (R$)</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.confraternizacao || ''}
                          onChange={(e) => handleInputChange('confraternizacao', parseFloat(e.target.value) || 0)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Bônus (R$)</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.bonus || ''}
                          onChange={(e) => handleInputChange('bonus', parseFloat(e.target.value) || 0)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Assistência Médica (R$)</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.assistenciaMedica || ''}
                          onChange={(e) => handleInputChange('assistenciaMedica', parseFloat(e.target.value) || 0)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Assistência Familiar (R$)</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.assistenciaFamiliar || ''}
                          onChange={(e) => handleInputChange('assistenciaFamiliar', parseFloat(e.target.value) || 0)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Kilometragem (R$)</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.km || ''}
                          onChange={(e) => handleInputChange('km', parseFloat(e.target.value) || 0)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Celular/Outros (R$)</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.outrosCelular || ''}
                          onChange={(e) => handleInputChange('outrosCelular', parseFloat(e.target.value) || 0)}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Ajustes Comerciais */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="h-5 w-5" />
                      Ajustes Comerciais
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="valorAdicional">Valor Adicional (R$)</Label>
                        <Input
                          id="valorAdicional"
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.valorAdicional || ''}
                          onChange={(e) => handleInputChange('valorAdicional', parseFloat(e.target.value) || 0)}
                          placeholder="0,00"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="descontoPercentual">Desconto (decimal)</Label>
                        <Input
                          id="descontoPercentual"
                          type="number"
                          min="0"
                          max="1"
                          step="0.01"
                          value={formData.descontoPercentual || ''}
                          onChange={(e) => handleInputChange('descontoPercentual', parseFloat(e.target.value) || 1)}
                          placeholder="Ex: 0,67 para 67% de desconto"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="fatorVendaComercial">Fator Venda Comercial</Label>
                        <select
                          id="fatorVendaComercial"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          value={formData.fatorVendaComercial || 1}
                          onChange={(e) => handleInputChange('fatorVendaComercial', parseFloat(e.target.value) || 1)}
                        >
                          <option value={1}>1.0 (0%)</option>
                          <option value={1.5}>1.5 (50%)</option>
                          <option value={2}>2.0 (100%)</option>
                          <option value={2.5}>2.5 (150%)</option>
                          <option value={3}>3.0 (200%)</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        id="aplicarFatorAjuste"
                        type="checkbox"
                        className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                        checked={formData.fatorAjusteTotal !== 1}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleInputChange('fatorAjusteTotal', formData.fatorVendaComercial || 1);
                          } else {
                            handleInputChange('fatorAjusteTotal', 1);
                          }
                        }}
                      />
                      <Label htmlFor="aplicarFatorAjuste" className="text-sm">
                        Aplicar fator de ajuste no total
                      </Label>
                    </div>

                    <div className="bg-info/10 p-3 rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        <strong>Valor Adicional:</strong> Valor fixo somado ao final do cálculo<br/>
                        <strong>Desconto:</strong> Fator multiplicativo (1 = sem desconto, 0.67 = 33% desconto)<br/>
                        <strong>Fator Venda:</strong> Multiplicador comercial aplicável no total final
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Aba Insumos */}
              <TabsContent value="insumos" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Receipt className="h-5 w-5" />
                      Chamada de Insumos
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="bg-info/10 p-3 rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        Configure os insumos detalhados ou utilize as variáveis globais do sistema.
                        Os valores aqui configurados têm prioridade sobre as variáveis globais.
                      </p>
                    </div>

                    {/* Vale Refeição */}
                    <div>
                      <h4 className="font-medium mb-3">Vale Refeição</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Valor por Dia (R$)</Label>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={formData.insumosDetalhamento?.valeRefeicaoDiario || ''}
                            onChange={(e) => {
                              const valor = parseFloat(e.target.value) || 0;
                              const insumosAtualizados = {
                                ...formData.insumosDetalhamento,
                                valeRefeicaoDiario: valor,
                                total: 0 // será recalculado
                              };
                              insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                              handleInputChange('insumosDetalhamento', insumosAtualizados);
                            }}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Dias por Mês</Label>
                          <Input
                            type="number"
                            min="0"
                            max="31"
                            value={formData.insumosDetalhamento?.valeRefeicaoDias || ''}
                            onChange={(e) => {
                              const dias = parseFloat(e.target.value) || 0;
                              const insumosAtualizados = {
                                ...formData.insumosDetalhamento,
                                valeRefeicaoDias: dias,
                                total: 0 // será recalculado
                              };
                              insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                              handleInputChange('insumosDetalhamento', insumosAtualizados);
                            }}
                            placeholder="22"
                          />
                        </div>
                      </div>
                      <div className="mt-2">
                        <Badge variant="outline">
                          Valor Mensal: {formatCurrency(
                            ((formData.insumosDetalhamento?.valeRefeicaoDiario || 0) * 
                             (formData.insumosDetalhamento?.valeRefeicaoDias || 0))
                          )}
                        </Badge>
                      </div>
                    </div>

                    <Separator />

                    {/* Vale Transporte */}
                    <div>
                      <h4 className="font-medium mb-3">Vale Transporte</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Valor por Dia (R$)</Label>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={formData.insumosDetalhamento?.valeTransporteDiario || ''}
                            onChange={(e) => {
                              const valor = parseFloat(e.target.value) || 0;
                              const insumosAtualizados = {
                                ...formData.insumosDetalhamento,
                                valeTransporteDiario: valor,
                                total: 0
                              };
                              insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                              handleInputChange('insumosDetalhamento', insumosAtualizados);
                            }}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Dias por Mês</Label>
                          <Input
                            type="number"
                            min="0"
                            max="31"
                            value={formData.insumosDetalhamento?.valeTransporteDias || ''}
                            onChange={(e) => {
                              const dias = parseFloat(e.target.value) || 0;
                              const insumosAtualizados = {
                                ...formData.insumosDetalhamento,
                                valeTransporteDias: dias,
                                total: 0
                              };
                              insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                              handleInputChange('insumosDetalhamento', insumosAtualizados);
                            }}
                            placeholder="22"
                          />
                        </div>
                      </div>
                      <div className="mt-2">
                        <Badge variant="outline">
                          Valor Mensal: {formatCurrency(
                            ((formData.insumosDetalhamento?.valeTransporteDiario || 0) * 
                             (formData.insumosDetalhamento?.valeTransporteDias || 0))
                          )}
                        </Badge>
                      </div>
                    </div>

                    <Separator />

                    {/* Ixer */}
                    <div>
                      <h4 className="font-medium mb-3">Ixer (Programa de Benefícios)</h4>
                      <div className="space-y-2">
                        <Label>Valor Mensal (R$)</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.insumosDetalhamento?.ixer || ''}
                          onChange={(e) => {
                            const valor = parseFloat(e.target.value) || 0;
                            const insumosAtualizados = {
                              ...formData.insumosDetalhamento,
                              ixer: valor,
                              total: 0
                            };
                            insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                            handleInputChange('insumosDetalhamento', insumosAtualizados);
                          }}
                        />
                      </div>
                    </div>

                    <Separator />

                    {/* Assistência Médica Específica */}
                    <div>
                      <h4 className="font-medium mb-3">Assistência Médica (Detalhada)</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Plano Individual (R$)</Label>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={formData.insumosDetalhamento?.assistenciaMedicaIndividual || ''}
                            onChange={(e) => {
                              const valor = parseFloat(e.target.value) || 0;
                              const insumosAtualizados = {
                                ...formData.insumosDetalhamento,
                                assistenciaMedicaIndividual: valor,
                                total: 0
                              };
                              insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                              handleInputChange('insumosDetalhamento', insumosAtualizados);
                            }}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Plano Familiar (R$)</Label>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={formData.insumosDetalhamento?.assistenciaMedicaFamiliar || ''}
                            onChange={(e) => {
                              const valor = parseFloat(e.target.value) || 0;
                              const insumosAtualizados = {
                                ...formData.insumosDetalhamento,
                                assistenciaMedicaFamiliar: valor,
                                total: 0
                              };
                              insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                              handleInputChange('insumosDetalhamento', insumosAtualizados);
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Outros Insumos */}
                    <div>
                      <h4 className="font-medium mb-3">Outros Insumos</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Seguro de Vida (R$)</Label>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={formData.insumosDetalhamento?.seguroVida || ''}
                            onChange={(e) => {
                              const valor = parseFloat(e.target.value) || 0;
                              const insumosAtualizados = {
                                ...formData.insumosDetalhamento,
                                seguroVida: valor,
                                total: 0
                              };
                              insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                              handleInputChange('insumosDetalhamento', insumosAtualizados);
                            }}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Auxílio Educação (R$)</Label>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={formData.insumosDetalhamento?.auxilioEducacao || ''}
                            onChange={(e) => {
                              const valor = parseFloat(e.target.value) || 0;
                              const insumosAtualizados = {
                                ...formData.insumosDetalhamento,
                                auxilioEducacao: valor,
                                total: 0
                              };
                              insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                              handleInputChange('insumosDetalhamento', insumosAtualizados);
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Total dos Insumos */}
                    <div className="bg-primary/5 p-4 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-primary">Total dos Insumos Detalhados</span>
                        <Badge className="bg-primary text-primary-foreground text-lg px-4 py-2">
                          {formatCurrency(formData.insumosDetalhamento?.total || 0)}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">
                        Este valor será usado no cálculo final se houver algum insumo configurado.
                        Caso contrário, serão utilizadas as variáveis globais do sistema.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Aba Margens */}
              <TabsContent value="margens" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      Despesas e Margens
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                     {/* Despesas Administrativas */}
                    <div>
                      <h4 className="font-medium mb-3">Despesas Administrativas</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Percentual (%)</Label>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            value={formData.despesasAdmPercentual || ''}
                            onChange={(e) => handleInputChange('despesasAdmPercentual', parseFloat(e.target.value) || 0)}
                          />
                          <div className="text-center bg-muted/50 p-2 rounded">
                            <Badge variant="outline" className="text-sm">
                              {formatCurrency((calcularMargensIntermediarias.custoBaseSemMargens * (formData.despesasAdmPercentual || 0)) / 100)}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">Valor calculado</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Valor Fixo (R$)</Label>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={formData.despesasAdmValor || ''}
                            onChange={(e) => handleInputChange('despesasAdmValor', parseFloat(e.target.value) || 0)}
                          />
                          <div className="text-center bg-muted/50 p-2 rounded">
                            <Badge variant="outline" className="text-sm">
                              {formatCurrency(formData.despesasAdmValor || 0)}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">Valor informado</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                     {/* Lucro */}
                    <div>
                      <h4 className="font-medium mb-3">Lucro</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Percentual (%)</Label>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            value={formData.lucroPercentual || ''}
                            onChange={(e) => handleInputChange('lucroPercentual', parseFloat(e.target.value) || 0)}
                          />
                          <div className="text-center bg-muted/50 p-2 rounded">
                            <Badge variant="outline" className="text-sm">
                              {formatCurrency((calcularMargensIntermediarias.custoComDespesas * (formData.lucroPercentual || 0)) / 100)}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">Valor calculado</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Valor Fixo (R$)</Label>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={formData.lucroValor || ''}
                            onChange={(e) => handleInputChange('lucroValor', parseFloat(e.target.value) || 0)}
                          />
                          <div className="text-center bg-muted/50 p-2 rounded">
                            <Badge variant="outline" className="text-sm">
                              {formatCurrency(formData.lucroValor || 0)}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">Valor informado</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                     {/* Comissões */}
                    <div>
                      <h4 className="font-medium mb-3">Comissões</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Gerente Operacional (%)</Label>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            value={formData.gerentePercentual || ''}
                            onChange={(e) => handleInputChange('gerentePercentual', parseFloat(e.target.value) || 0)}
                          />
                          <div className="text-center bg-muted/50 p-2 rounded">
                            <Badge variant="outline" className="text-sm">
                              {formatCurrency(calcularMargensIntermediarias.gerenteValor)}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">Sobre preço sem impostos</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Account (%)</Label>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            value={formData.accountPercentual || ''}
                            onChange={(e) => handleInputChange('accountPercentual', parseFloat(e.target.value) || 0)}
                          />
                          <div className="text-center bg-muted/50 p-2 rounded">
                            <Badge variant="outline" className="text-sm">
                              {formatCurrency(calcularMargensIntermediarias.accountValor)}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">Sobre preço sem impostos</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                     {/* Ajustes */}
                    <div>
                      <h4 className="font-medium mb-3">Ajustes Finais</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Dissídio (%)</Label>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            value={formData.dissidioPercentual || ''}
                            onChange={(e) => handleInputChange('dissidioPercentual', parseFloat(e.target.value) || 0)}
                          />
                          <div className="text-center bg-muted/50 p-2 rounded">
                            <Badge variant="outline" className="text-sm">
                              {formatCurrency((calcularMargensIntermediarias.precoSemImpostos * (formData.dissidioPercentual || 0)) / 100)}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">Sobre preço sem impostos</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Desconto (%)</Label>
                          <Input
                            type="number"
                            min="0"
                            max="1"
                            step="0.01"
                            value={formData.descontoPercentual || ''}
                            onChange={(e) => handleInputChange('descontoPercentual', parseFloat(e.target.value) || 1)}
                            placeholder="1 = sem desconto, 0.95 = 5% desconto"
                          />
                          <div className="text-center bg-muted/50 p-2 rounded">
                            <Badge variant="outline" className="text-sm">
                              {formatCurrency(calcularMargensIntermediarias.custoComDissidio * (1 - (formData.descontoPercentual || 1)))}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">Desconto aplicado</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Card de Cálculo em Tempo Real - Expandido */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4 bg-gradient-accent border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <Calculator className="h-5 w-5" />
                  Cálculos em Tempo Real (1 FTE)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Valor Final */}
                <div className="text-center bg-primary/10 p-3 rounded-lg">
                  <Badge className="bg-primary text-primary-foreground text-xl px-6 py-3 mb-2">
                    {formatCurrency(custoCalculado)}
                  </Badge>
                  <p className="text-sm text-muted-foreground">
                    Custo Total por FTE
                  </p>
                </div>

                {/* Valor Sem Impostos */}
                <div className="text-center bg-muted/30 p-3 rounded-lg">
                  <Badge variant="outline" className="text-lg px-4 py-2 mb-2">
                    {formatCurrency(calcularMargensIntermediarias.precoSemImpostos)}
                  </Badge>
                  <p className="text-sm text-muted-foreground">
                    Total Sem Impostos
                  </p>
                </div>

                <Separator />

                {/* Detalhamento da Remuneração */}
                <div>
                  <h4 className="font-medium text-sm mb-2 text-primary">💰 Remuneração Base</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Salário Base:</span>
                      <span className="font-medium">{formatCurrency(detalhesCalculados.salarioBase)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Valor/Hora:</span>
                      <span className="font-medium">{formatCurrency(detalhesCalculados.valorHora)}</span>
                    </div>
                    {formData.remuneracaoEstrategica && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Rem. Estratégica:</span>
                        <span className="font-medium">{formatCurrency(formData.remuneracaoEstrategica)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Adicionais */}
                {detalhesCalculados.totalAdicionais > 0 && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-medium text-sm mb-2 text-warning">⏰ Adicionais</h4>
                      <div className="space-y-2 text-sm">
                        {detalhesCalculados.adicionalNoturno > 0 && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Adicional Noturno:</span>
                            <span className="font-medium">{formatCurrency(detalhesCalculados.adicionalNoturno)}</span>
                          </div>
                        )}
                        {detalhesCalculados.horasExtras > 0 && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Horas Extras:</span>
                            <span className="font-medium">{formatCurrency(detalhesCalculados.horasExtras)}</span>
                          </div>
                        )}
                        {detalhesCalculados.sobreAviso > 0 && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Sobre Aviso:</span>
                            <span className="font-medium">{formatCurrency(detalhesCalculados.sobreAviso)}</span>
                          </div>
                        )}
                        <div className="flex justify-between pt-1 border-t">
                          <span className="text-muted-foreground font-medium">Total c/ Adicionais:</span>
                          <span className="font-medium text-warning">{formatCurrency(detalhesCalculados.salarioComAdicionais)}</span>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                <Separator />

                {/* Encargos */}
                <div>
                  <h4 className="font-medium text-sm mb-2 text-destructive">💼 Encargos</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {formData.encargos?.totalEncargos ? 'Configurado:' : 'Estimativa (64,7%):'}
                      </span>
                      <span className="font-medium">
                        {formatCurrency(formData.encargos?.totalEncargos || detalhesCalculados.estimativaEncargos)}
                      </span>
                    </div>
                    {!formData.encargos?.totalEncargos && (
                      <p className="text-xs text-muted-foreground">Configure os encargos detalhados na aba Básico</p>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Benefícios */}
                <div>
                  <h4 className="font-medium text-sm mb-2 text-success">🎁 Benefícios</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Benefícios:</span>
                      <span className="font-medium">{formatCurrency(detalhesCalculados.totalBeneficios)}</span>
                    </div>
                    {(formData.insumosDetalhamento?.total || 0) > 0 && (
                      <p className="text-xs text-success">✓ Insumos detalhados configurados</p>
                    )}
                    {!(formData.insumosDetalhamento?.total && (formData.insumosDetalhamento.total > 0)) && detalhesCalculados.beneficiosGlobais > 0 && (
                      <div className="bg-info/10 p-2 rounded">
                        <p className="text-xs text-info font-medium">✓ Benefícios globais aplicados:</p>
                        <div className="text-xs space-y-1 mt-1">
                          {variaveisGlobais.valeRefeicao && (
                            <div className="flex justify-between">
                              <span>Vale Refeição:</span>
                              <span>{formatCurrency(variaveisGlobais.valeRefeicao)}</span>
                            </div>
                          )}
                          {variaveisGlobais.valeTransporte && (
                            <div className="flex justify-between">
                              <span>Vale Transporte:</span>
                              <span>{formatCurrency(variaveisGlobais.valeTransporte)}</span>
                            </div>
                          )}
                          {variaveisGlobais.ixer && (
                            <div className="flex justify-between">
                              <span>Ixer:</span>
                              <span>{formatCurrency(variaveisGlobais.ixer)}</span>
                            </div>
                          )}
                          {variaveisGlobais.assistenciaMedica && (
                            <div className="flex justify-between">
                              <span>Assist. Médica Global:</span>
                              <span>{formatCurrency(variaveisGlobais.assistenciaMedica)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Despesas Administrativas */}
                <div>
                  <h4 className="font-medium text-sm mb-2 text-blue-600">🏢 Despesas Administrativas</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Despesas Adm:</span>
                      <span className="font-medium">{formatCurrency(calcularMargensIntermediarias.despesasAdmValor)}</span>
                    </div>
                    {formData.despesasAdmPercentual > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Percentual:</span>
                        <span className="font-medium">{formData.despesasAdmPercentual}%</span>
                      </div>
                    )}
                    {formData.despesasAdmValor > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Valor Fixo:</span>
                        <span className="font-medium">{formatCurrency(formData.despesasAdmValor)}</span>
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Tributos/Impostos */}
                <div>
                  <h4 className="font-medium text-sm mb-2 text-orange-600">🧾 Tributos ({(detalhesCalculados.aliquotaImpostos * 100).toFixed(2)}%)</h4>
                  <div className="space-y-2 text-sm">
                    {variaveisGlobais.tributos ? (
                      <>
                        <div className="bg-orange-50 dark:bg-orange-950/20 p-2 rounded text-xs space-y-1">
                          <div className="flex justify-between">
                            <span>ISS:</span>
                            <span>{variaveisGlobais.tributos.iss}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span>COFINS:</span>
                            <span>{variaveisGlobais.tributos.cofins}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span>PIS:</span>
                            <span>{variaveisGlobais.tributos.pis}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Contrib. Social:</span>
                            <span>{variaveisGlobais.tributos.contribuicaoSocial}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span>IRPJ:</span>
                            <span>{variaveisGlobais.tributos.irpj}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Adicional IRPJ:</span>
                            <span>{variaveisGlobais.tributos.adicionalIrpj}%</span>
                          </div>
                          {variaveisGlobais.tributos.inss > 0 && (
                            <div className="flex justify-between">
                              <span>INSS:</span>
                              <span>{variaveisGlobais.tributos.inss}%</span>
                            </div>
                          )}
                          <div className="flex justify-between font-semibold pt-1 border-t">
                            <span>Total:</span>
                            <span>
                              {(variaveisGlobais.tributos.iss + variaveisGlobais.tributos.cofins + 
                                variaveisGlobais.tributos.pis + variaveisGlobais.tributos.contribuicaoSocial + 
                                variaveisGlobais.tributos.irpj + variaveisGlobais.tributos.adicionalIrpj + 
                                variaveisGlobais.tributos.inss).toFixed(2)}%
                            </span>
                          </div>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Aplicados sobre receita bruta:</span>
                          <span className="font-medium text-orange-600">✓ Automático</span>
                        </div>
                      </>
                    ) : (
                      <div className="bg-yellow-50 dark:bg-yellow-950/20 p-2 rounded">
                        <p className="text-xs text-yellow-600">⚠️ Configure os tributos nas Variáveis Globais</p>
                        <p className="text-xs text-muted-foreground">Sem tributos configurados, impostos = 0%</p>
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Margens */}
                <div>
                  <h4 className="font-medium text-sm mb-2 text-info">📈 Margens</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Lucro:</span>
                      <span className="font-medium">
                        {(() => {
                          const unitarioFinal = Number(custoCalculado) || 0; // Custo Total por FTE
                          const lucroValor = Number(calcularMargensIntermediarias.lucroValor || 0);
                          // Regra solicitada: margem (%) = lucro pretendido / valor total unitário
                          const efetivo = unitarioFinal > 0 ? (lucroValor / unitarioFinal) * 100 : (formData.lucroPercentual || 0);
                          return efetivo.toFixed(1);
                        })()}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Comissões:</span>
                      <span className="font-medium">
                        {(() => {
                          const total = (formData.gerentePercentual || 0) + (formData.accountPercentual || 0);
                          console.log('🔍 Debug Comissões:', {
                            gerentePercentual: formData.gerentePercentual,
                            accountPercentual: formData.accountPercentual,
                            total: total,
                            gerenteType: typeof formData.gerentePercentual,
                            accountType: typeof formData.accountPercentual
                          });
                          return total.toFixed(1);
                        })()}%
                      </span>
                    </div>
                    {(formData.dissidioPercentual || 0) > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Dissídio:</span>
                        <span className="font-medium">{formData.dissidioPercentual.toFixed(1)}%</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Ajustes Comerciais */}
                {(formData.valorAdicional || formData.descontoPercentual !== 1 || formData.fatorVendaComercial !== 1 || formData.fatorAjusteTotal !== 1) && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-medium text-sm mb-2 text-purple-600">⚙️ Ajustes Comerciais</h4>
                      <div className="space-y-2 text-sm">
                        {formData.valorAdicional && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Valor Adicional:</span>
                            <span className="font-medium">{formatCurrency(formData.valorAdicional)}</span>
                          </div>
                        )}
                        {formData.descontoPercentual && formData.descontoPercentual !== 1 && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Desconto:</span>
                            <span className="font-medium">{((1 - formData.descontoPercentual) * 100).toFixed(1)}%</span>
                          </div>
                        )}
                        {formData.fatorVendaComercial && formData.fatorVendaComercial !== 1 && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Fator Venda:</span>
                            <span className="font-medium">{formData.fatorVendaComercial}x</span>
                          </div>
                        )}
                        {formData.fatorAjusteTotal && formData.fatorAjusteTotal !== 1 && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Fator Ajuste Total:</span>
                            <span className="font-medium text-purple-600">{formData.fatorAjusteTotal}x aplicado</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {/* Atualização em Tempo Real */}
                <div className="bg-success/10 p-2 rounded text-center">
                  <p className="text-xs text-success font-medium">
                    ✓ Atualização em tempo real ativa
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Botões de Ação */}
        <div className="flex items-center justify-between pt-6 border-t border-border">
          {/* Botão de Recálculo à esquerda */}
          <Button 
            variant="outline" 
            onClick={handleRecalcular}
            disabled={isRecalculating || !onForcarRecalculo}
            className="bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-700"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isRecalculating ? 'animate-spin' : ''}`} />
            {isRecalculating ? 'Recalculando...' : 'Recalcular Tudo'}
          </Button>

          {/* Botões de ação à direita */}
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={handleFechar}>
              <X className="mr-2 h-4 w-4" />
              Cancelar
            </Button>
            
            <Button onClick={handleSalvar} className="bg-gradient-primary">
              <Save className="mr-2 h-4 w-4" />
              Salvar Planilha
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};