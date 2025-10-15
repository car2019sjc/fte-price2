// MSP-FTE Professional Planilha Modal Component

import React, { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  RefreshCw,
  MapPin
} from 'lucide-react';
import { PlanilhaInterna, VariaveisGlobais, InsumosDetalhamento, InsumosAdicionais } from '../types';
import { calcularCustoUnitarioPlanilha, calcularDetalhesPlanilha } from '../utils/calculations';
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
  onEncargosAtualizados?: (encargos: any) => void;
}

export const PlanilhaModal: React.FC<PlanilhaModalProps> = ({
  open,
  onClose,
  planilha,
  planilhaKey,
  variaveisGlobais,
  onSalvar,
  onAbrirEncargos,
  onForcarRecalculo,
  onEncargosAtualizados
}) => {
  const [formData, setFormData] = useState<PlanilhaInterna>({
    nome: '',
    titulo: '',
    salarioBase: 0,
    ultimaAtualizacao: new Date().toISOString(),
    // Parâmetros do Projeto (obrigatórios)
    projetoDuracaoMeses: 0,
    projetoInicioMes: 0,
    projetoInicioAno: variaveisGlobais.anoReferencia || new Date().getFullYear()
  });

  // Estado para controlar a aba ativa
  const [activeTab, setActiveTab] = useState<string>('basico');
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [showInsumosAdicionaisModal, setShowInsumosAdicionaisModal] = useState(false);

  const { toast } = useToast();

  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  // Função para calcular o total dos insumos adicionais
  const calcularTotalInsumosAdicionais = (insumosAdicionais?: InsumosAdicionais): number => {
    if (!insumosAdicionais) return 0;
    
    let total = 0;
    
    // Kit de TI
    if (insumosAdicionais.kitTI) {
      const kitTI = insumosAdicionais.kitTI;
      total += (kitTI.cadernoSW?.selecionado ? (kitTI.cadernoSW.valor * kitTI.cadernoSW.quantidade) : 0);
      total += (kitTI.headset?.selecionado ? (kitTI.headset.valor * kitTI.headset.quantidade) : 0);
      total += (kitTI.rato?.selecionado ? (kitTI.rato.valor * kitTI.rato.quantidade) : 0);
      total += (kitTI.saasPaaS?.selecionado ? (kitTI.saasPaaS.valor * kitTI.saasPaaS.quantidade) : 0);
      total += (kitTI.monitoresCFTV?.selecionado ? (kitTI.monitoresCFTV.valor * kitTI.monitoresCFTV.quantidade) : 0);
      total += (kitTI.viagensUberlandia?.selecionado ? (kitTI.viagensUberlandia.valor * kitTI.viagensUberlandia.quantidade) : 0);
      total += (kitTI.outros?.selecionado ? (kitTI.outros.valor * kitTI.outros.quantidade) : 0);
    }
    
    // Kit de EPIs
    if (insumosAdicionais.kitEPIs) {
      const kitEPIs = insumosAdicionais.kitEPIs;
      total += (kitEPIs.capacete?.selecionado ? (kitEPIs.capacete.valor * kitEPIs.capacete.quantidade) : 0);
      total += (kitEPIs.oculos?.selecionado ? (kitEPIs.oculos.valor * kitEPIs.oculos.quantidade) : 0);
      total += (kitEPIs.protetorAuricular?.selecionado ? (kitEPIs.protetorAuricular.valor * kitEPIs.protetorAuricular.quantidade) : 0);
      total += (kitEPIs.botas?.selecionado ? (kitEPIs.botas.valor * kitEPIs.botas.quantidade) : 0);
      total += (kitEPIs.coleteReflexivo?.selecionado ? (kitEPIs.coleteReflexivo.valor * kitEPIs.coleteReflexivo.quantidade) : 0);
      total += (kitEPIs.perneira?.selecionado ? (kitEPIs.perneira.valor * kitEPIs.perneira.quantidade) : 0);
      total += (kitEPIs.maletaFerramentas?.selecionado ? (kitEPIs.maletaFerramentas.valor * kitEPIs.maletaFerramentas.quantidade) : 0);
      total += (kitEPIs.uniforme?.selecionado ? (kitEPIs.uniforme.valor * kitEPIs.uniforme.quantidade) : 0);
    }
    
    // Programas de Saúde Ocupacional e Segurança
    if (insumosAdicionais.programasSeguranca) {
      const programas = insumosAdicionais.programasSeguranca;
      total += (programas.aso?.selecionado ? (programas.aso.valor * programas.aso.quantidade) : 0);
      total += (programas.pcmso?.selecionado ? (programas.pcmso.valor * programas.pcmso.quantidade) : 0);
      total += (programas.pgr?.selecionado ? (programas.pgr.valor * programas.pgr.quantidade) : 0);
      total += (programas.nrs?.selecionado ? (programas.nrs.valor * programas.nrs.quantidade) : 0);
    }
    
    return total;
  };

  // Função para calcular o total dos insumos detalhados
  const calcularTotalInsumos = (insumos?: Partial<InsumosDetalhamento>): number => {
    if (!insumos) return 0;
    
    // Observação: VT personalizado não compõe o total de insumos detalhados.
    // Ele é tratado à parte nos benefícios globais (override do valor global).
    const valeTransporte = 0;
    // AM personalizada também não deve compor o total de insumos detalhados
    // para não desconsiderar outros benefícios globais/individuais.
    const assistenciaMedicaTotal = 0;
    
    // Insumos adicionais são sempre somados separadamente, não fazem parte do total de insumos detalhados
    // que pode substituir os benefícios globais
    
    return valeTransporte + assistenciaMedicaTotal;
  };

  // Funções para calcular os adicionais
  const calcularAdicionalNoturno = () => {
    const horas = formData.adicionalNoturnoHoras || 0;
    const dias = formData.adicionalNoturnoDias || 0;
    const percentual = formData.adicionalNoturnoPercentual || 0;
    const valorHora = formData.salarioBase / 168;

    if (!horas || !dias || !percentual) return 0;
    return valorHora * (percentual / 100) * (dias * horas);
  };

  const calcularHorasExtras = () => {
    const horas = formData.horasExtrasHoras || 0;
    const fator = formData.horasExtrasFator || 0;
    const valorHora = formData.salarioBase / 168;

    if (!horas || !fator) return 0;
    return valorHora * (1 + fator / 100) * horas;
  };

  const calcularSobreAviso = () => {
    const horas = formData.sobreAvisoHoras || 0;
    const valorHora = formData.salarioBase / 168;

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
        accountPercentual: planilha.accountPercentual,
        descontoPercentual: planilha.descontoPercentual
      });
      
      // Migração automática: corrigir desconto inválido de 100%
      const descontoCorrigido = (planilha.descontoPercentual === 1) ? 0 : (planilha.descontoPercentual ?? 0);
      
      if (planilha.descontoPercentual === 1) {
        console.warn('⚠️ PlanilhaModal: Corrigindo desconto inválido de 100% para 0%');
      }
      
      setFormData({ 
        ...planilha,
        fatorAjusteTotal: planilha.fatorAjusteTotal ?? 1,
        descontoPercentual: descontoCorrigido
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
        descontoPercentual: 0,
        // Remuneração Estratégica Detalhada
        mobilidade: 0,
        valeAlimentacao: 0,
        cestaBeneficios: 0,
        // Flags de controle de variáveis globais
        usarValeTransporte: true, // Default: Sim
        // Parâmetros do Projeto (obrigatórios - ficam vazios para forçar preenchimento)
        projetoDuracaoMeses: 0,
        projetoInicioMes: 0
      });
    }
  }, [planilha, open]);

  // Sincronizar formData quando a planilha externa mudar (ex: após salvar encargos)
  useEffect(() => {
    if (planilha && open && planilha.encargos) {
      // Atualizar apenas os encargos sem resetar todo o form
      setFormData(prev => ({
        ...prev,
        encargos: planilha.encargos,
        ultimaAtualizacao: planilha.ultimaAtualizacao
      }));
      console.log('🔄 PlanilhaModal: Encargos atualizados da planilha externa:', planilha.encargos);
    }
  }, [planilha?.encargos, planilha?.ultimaAtualizacao, open]);

  // Escutar evento de atualização de encargos do EncargosModal
  useEffect(() => {
    if (!open) return;

    const handleEncargosAtualizados = (event: CustomEvent) => {
      const encargosAtualizados = event.detail;
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🔄 PlanilhaModal: Recebido evento de encargos atualizados');
      console.log('📊 Total Encargos:', encargosAtualizados?.totalEncargos);
      console.log('📦 Objeto completo:', encargosAtualizados);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      
      setFormData(prev => {
        const updated = {
          ...prev,
          encargos: encargosAtualizados
        };
        console.log('✅ FormData atualizado - novo encargos.totalEncargos:', updated.encargos?.totalEncargos);
        return updated;
      });
    };

    // @ts-ignore
    window.addEventListener('msp:encargosAtualizados', handleEncargosAtualizados);

    return () => {
      // @ts-ignore
      window.removeEventListener('msp:encargosAtualizados', handleEncargosAtualizados);
    };
  }, [open]);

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
      const custo = calcularCustoUnitarioPlanilha(formData, variaveisGlobais);
      console.log('🔍 Custo calculado pelo núcleo:', custo);
      return custo;
    } catch (error) {
      console.error('Erro no cálculo:', error);
      return 0;
    }
  }, [formData, variaveisGlobais]);

  // Calcular detalhes adicionais para exibição
  const detalhesCalculados = useMemo(() => {
    const salarioBase = formData.salarioBase || 0;
    const valorHora = salarioBase / 168; // Para adicionais de horário (solicitado)
    
    // Adicionais
    const adicionalNoturno = formData.adicionalNoturnoHoras && formData.adicionalNoturnoDias && formData.adicionalNoturnoPercentual ? 
      valorHora * (formData.adicionalNoturnoPercentual / 100) * (formData.adicionalNoturnoDias * formData.adicionalNoturnoHoras) : 0;
    
    const horasExtras = formData.horasExtrasHoras && formData.horasExtrasFator ? 
      valorHora * (1 + (formData.horasExtrasFator / 100)) * formData.horasExtrasHoras : 0;
    
    const sobreAviso = (formData.sobreAvisoHoras || 0) * valorHora * 0.30;
    
    const valorAdicional = formData.valorAdicional || 0;
    const totalAdicionais = adicionalNoturno + horasExtras + sobreAviso + valorAdicional;
    const remuneracaoEstrategica = formData.remuneracaoEstrategica || 0;
    const salarioComAdicionais = salarioBase + remuneracaoEstrategica + totalAdicionais;
    
    console.log('💰 Detalhamento Salário com Adicionais:');
    console.log('  Salário Base:', salarioBase);
    console.log('  Remuneração Estratégica:', remuneracaoEstrategica);
    console.log('  Adicional Noturno:', adicionalNoturno);
    console.log('  Horas Extras:', horasExtras);
    console.log('  Sobre Aviso:', sobreAviso);
    console.log('  Valor Adicional:', valorAdicional);
    console.log('  Total Adicionais (soma):', totalAdicionais);
    console.log('  Total Salário com Adicionais:', salarioComAdicionais);
    
    // Encargos (estimativa baseada no salário base + adicionais)
    const estimativaEncargos = salarioComAdicionais * 0.647; // 64,7% conforme planilha
    
    console.log('💼 Detalhamento Encargos:');
    console.log('  Base de cálculo (Salário com Adicionais):', salarioComAdicionais);
    console.log('  Percentual aplicado: 64,7%');
    console.log('  Valor dos Encargos:', estimativaEncargos);
    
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
    const usarVTCustom = !!formData.insumosDetalhamento?.usarValeTransportePersonalizado;
    const usarAMCustom = !!formData.insumosDetalhamento?.usarAssistenciaMedicaPersonalizada;
    
    // Aplicar benefícios globais quando não há insumos detalhados
    let beneficiosGlobais = 0;
    if (!temInsumosDetalhados) {
      const vtCustom = (formData.insumosDetalhamento?.valeTransporteDiario || 0) * (formData.insumosDetalhamento?.valeTransporteDias ?? 22);
      const amCustom = (formData.insumosDetalhamento?.assistenciaMedicaIndividual || 0);
      beneficiosGlobais = (variaveisGlobais.valeRefeicao || 0) + (variaveisGlobais.ixer || 0);
      beneficiosGlobais += usarVTCustom ? vtCustom : (variaveisGlobais.valeTransporte || 0);
      beneficiosGlobais += usarAMCustom ? amCustom : (variaveisGlobais.assistenciaMedica || 0);
    }
    
    // Insumos adicionais (sempre somados)
    const insumosAdicionais = calcularTotalInsumosAdicionais(formData.insumosDetalhamento?.insumosAdicionais);
    
    const totalBeneficios = temInsumosDetalhados ? (insumosDetalhados + insumosAdicionais) : (beneficiosIndividuais + beneficiosGlobais + insumosAdicionais);
    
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
      valorAdicional,
      totalAdicionais,
      salarioComAdicionais,
      estimativaEncargos,
      totalBeneficios,
      beneficiosGlobais,
      beneficiosIndividuais,
      insumosAdicionais,
      aliquotaImpostos,
      valorHora
    };
  }, [formData]);

  // Calcular valores intermediários para as margens
  const calcularMargensIntermediarias = useMemo(() => {
    // Usar o cálculo do núcleo para garantir consistência
    const detalhesNucleo = calcularDetalhesPlanilha(formData, variaveisGlobais);
    
    console.log('🧮 USANDO CÁLCULO DO NÚCLEO PARA CONSISTÊNCIA:');
    console.log('💰 Preço sem impostos (Núcleo):', detalhesNucleo.precoSemImpostos);
    console.log('✨ Valor final (Núcleo):', detalhesNucleo.valorFinal);
    console.log('🏢 Despesas Adm (Núcleo):', detalhesNucleo.despesasAdm);
    console.log('📊 Salário com Adicionais (Núcleo):', detalhesNucleo.salarioComAdicionais);
    console.log('💼 Encargos (Núcleo):', detalhesNucleo.encargos);
    
    // Usar os valores do núcleo para garantir consistência
    const precoSemImpostos = detalhesNucleo.precoSemImpostos;
    const despesasAdmValor = detalhesNucleo.despesasAdm;
    const lucroValor = detalhesNucleo.lucro;
    const gerenteValor = detalhesNucleo.comissoes.gerenteOp;
    const accountValor = detalhesNucleo.comissoes.account;
    const dissidioValor = detalhesNucleo.dissidio;

    // Valores intermediários para visualização (mantidos para compatibilidade)
    // Base para despesas adm: salário + adicionais (sem remuneração estratégica) + encargos
    const baseParaDespesasAdm = detalhesNucleo.salarioBase + detalhesNucleo.sobreAviso + detalhesNucleo.horasExtras + detalhesNucleo.adicionalNoturno;
    const custoBaseSemMargens = baseParaDespesasAdm + detalhesNucleo.encargos;
    const custoComDespesas = custoBaseSemMargens + despesasAdmValor;
    const custoComLucro = custoComDespesas + lucroValor;

    // Valores intermediários para visualização
    const custoComGerente = custoComLucro + gerenteValor;
    const custoComAccount = custoComGerente + accountValor;
    const custoComDissidio = precoSemImpostos + dissidioValor;

    // Calcular desconto
    const descontoPercentual = formData.descontoPercentual || 0;
    const valorDesconto = custoComDissidio * descontoPercentual;
    
    console.log('🔍 Debug Desconto:', {
      descontoPercentual,
      custoComDissidio,
      valorDesconto,
      isNaN: isNaN(valorDesconto)
    });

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
      dissidioValor,
      desconto: valorDesconto
    };
  }, [formData, variaveisGlobais]);

  // Preview de Total Encargos - recalcula sempre em tempo real
  const totalEncargosModalPreview = useMemo(() => {
    console.log('💼 Card-Cálculos: Recalculando encargos em tempo real');

    // Prioridade 2: Calcular em tempo real usando parâmetros configurados
    const salarioBase = formData.salarioBase || 0;
    const valorHora = salarioBase / 220;
    const remuneracaoEstrategica = formData.remuneracaoEstrategica || 0;
    const sobreAviso = formData.sobreAvisoHoras ? valorHora * 0.30 * (formData.sobreAvisoHoras || 0) : 0;
    const horasExtras = formData.horasExtrasHoras && formData.horasExtrasFator
      ? valorHora * (1 + (formData.horasExtrasFator / 100)) * (formData.horasExtrasHoras || 0)
      : 0;
    const adicionalNoturno = formData.adicionalNoturnoHoras && formData.adicionalNoturnoDias && formData.adicionalNoturnoPercentual
      ? valorHora * (formData.adicionalNoturnoPercentual / 100) * (formData.adicionalNoturnoDias * formData.adicionalNoturnoHoras)
      : 0;

    // Base a ser usada para encargos no Card-Cálculos: soma dos 4 itens exibidos no card
    const baseEncargosCard = salarioBase + sobreAviso + horasExtras + adicionalNoturno;
    if (baseEncargosCard === 0) return 0;

    // Usar valores configurados do modal se disponíveis, senão usar padrões
    const percentualSesiSesc = (formData.encargos as any)?.terceiros || 7.0;
    const sesiSescTerceiros = baseEncargosCard * (percentualSesiSesc / 100);

    const seguroAcidente = (formData.encargos as any)?.seguroAcidente || 8.5;

    const percentualFgts = (formData.encargos as any)?.fgts || 8.0;
    const fgtsSalario = baseEncargosCard * (percentualFgts / 100);

    const ferias = (baseEncargosCard / 3) / 12;
    const avisoPrevio = baseEncargosCard / 12;
    const adicionalAvisoPrevio = avisoPrevio / 10;
    const proporcFeriasAviso = avisoPrevio / 12;
    const decimoTerceiro = baseEncargosCard / 12;
    const proporcDecimoAviso = avisoPrevio / 12;
    const fgtsProvisoes = (ferias + avisoPrevio + adicionalAvisoPrevio + proporcFeriasAviso + decimoTerceiro) * 0.08;
    const encargosProvisoes = (ferias + avisoPrevio + adicionalAvisoPrevio + decimoTerceiro) * 0.07;
    const multaFgts = (fgtsSalario + fgtsProvisoes) * 0.5; // assumindo projeto > 3 meses
    const coberturaFerias = formData.considerarFerias ? ((baseEncargosCard + (baseEncargosCard * 0.4489)) / 12) : 0;
    const inssPatronal = baseEncargosCard * 0.20;

    const totalEncargos = sesiSescTerceiros + seguroAcidente + fgtsSalario + ferias +
      avisoPrevio + adicionalAvisoPrevio + proporcFeriasAviso + decimoTerceiro +
      proporcDecimoAviso + fgtsProvisoes + encargosProvisoes + multaFgts +
      coberturaFerias + inssPatronal;

    console.log('💼 Card-Cálculos - Detalhamento completo:', {
      baseEncargosCard,
      sesiSescTerceiros,
      seguroAcidente,
      fgtsSalario,
      ferias,
      avisoPrevio,
      adicionalAvisoPrevio,
      proporcFeriasAviso,
      decimoTerceiro,
      proporcDecimoAviso,
      fgtsProvisoes,
      encargosProvisoes,
      multaFgts,
      coberturaFerias,
      inssPatronal,
      totalEncargos
    });

    return totalEncargos;
  }, [
    formData.salarioBase,
    formData.considerarFerias,
    formData.remuneracaoEstrategica,
    formData.sobreAvisoHoras,
    formData.horasExtrasHoras,
    formData.horasExtrasFator,
    formData.adicionalNoturnoHoras,
    formData.adicionalNoturnoDias,
    formData.adicionalNoturnoPercentual,
    formData.encargos,
    (formData.encargos as any)?.totalEncargos // Dependência específica para forçar recálculo
  ]);

  const handleInputChange = (field: keyof PlanilhaInterna | 'outros', value: any) => {
    // Atualiza estado imediatamente e emite eventos de preview em tempo real
    setFormData(prev => {
      const next = { ...prev, [field]: value } as PlanilhaInterna & { outros?: number };

      try {
        // Persistência temporária do salário base
        if (field === 'salarioBase') {
          localStorage.setItem('msp_temp_salario_base', String(value || 0));
          // Evento legado (compatibilidade)
          // @ts-ignore
          window.dispatchEvent(new CustomEvent('msp:salarioBaseChanged', { detail: Number(value || 0) }));
        }

        // Persistir flag considerarFerias para sincronização imediata com EncargosModal
        if (field === 'considerarFerias') {
          localStorage.setItem('msp_temp_considerar_ferias', String(!!value));
          // @ts-ignore
          window.dispatchEvent(new CustomEvent('msp:considerarFeriasChanged', { detail: !!value }));
        }

        // Emitir evento de base de encargos completa para atualização em tempo real do EncargosModal
        const salarioBase = next.salarioBase || 0;
        const valorHora = salarioBase / 220;
        const remuneracaoEstrategica = next.remuneracaoEstrategica || 0;
        const sobreAviso = next.sobreAvisoHoras ? valorHora * 0.30 * (next.sobreAvisoHoras || 0) : 0;
        const horasExtras = next.horasExtrasHoras && next.horasExtrasFator
          ? valorHora * (1 + (next.horasExtrasFator / 100)) * (next.horasExtrasHoras || 0)
          : 0;
        const adicionalNoturno = next.adicionalNoturnoHoras && next.adicionalNoturnoDias && next.adicionalNoturnoPercentual
          ? valorHora * (next.adicionalNoturnoPercentual / 100) * (next.adicionalNoturnoDias * next.adicionalNoturnoHoras)
          : 0;

        const payload = {
          salarioBase,
          remuneracaoEstrategica,
          sobreAviso,
          horasExtras,
          adicionalNoturno,
          considerarFerias: !!next.considerarFerias
        };
        // @ts-ignore
        window.dispatchEvent(new CustomEvent('msp:encargosBaseChanged', { detail: payload }));
      } catch {}

      return next;
    });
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

    // Validar período do projeto
    if (formData.projetoDuracaoMeses <= 0 || formData.projetoInicioMes <= 0) {
      toast({
        title: "Erro de validação",
        description: "Por favor, defina a duração e o mês de início do projeto antes de salvar.",
        variant: "destructive"
      });
      return;
    }

    // Sanitizar VT e AM personalizados quando os flags estiverem desligados
    let planilhaSanitizada = { ...formData } as PlanilhaInterna;
    if (planilhaSanitizada.insumosDetalhamento) {
      const insumos = { ...planilhaSanitizada.insumosDetalhamento };
      
      // Limpar VT personalizado se flag desligado
      if (!insumos.usarValeTransportePersonalizado) {
        insumos.valeTransporteDiario = undefined;
        insumos.valeTransporteDias = undefined;
        insumos.usarValeTransportePersonalizado = undefined;
      }
      
      // Limpar AM personalizada se flag desligado
      if (!insumos.usarAssistenciaMedicaPersonalizada) {
        insumos.assistenciaMedicaIndividual = undefined;
        insumos.assistenciaMedicaFamiliar = undefined;
        insumos.usarAssistenciaMedicaPersonalizada = undefined;
      }
      
      // Recalcular total dos insumos adicionais se existirem
      if (insumos.insumosAdicionais) {
        insumos.insumosAdicionais.total = calcularTotalInsumosAdicionais(insumos.insumosAdicionais);
      }
      
      // Recalcular total
      insumos.total = calcularTotalInsumos(insumos);
      
      planilhaSanitizada = {
        ...planilhaSanitizada,
        insumosDetalhamento: insumos
      } as PlanilhaInterna;
    }

    const planilhaAtualizada = {
      ...planilhaSanitizada,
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
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-primary" />
              {planilha ? (
                <div className="flex flex-col">
                  <span>Editar Planilha</span>
                  <span className="text-sm font-normal text-primary bg-primary/10 px-2 py-1 rounded mt-1">
                    {formData.nome || planilha.nome || 'Sem nome'}
                  </span>
                </div>
              ) : 'Nova Planilha'}
            </DialogTitle>
            <DialogDescription>
              Configure os parâmetros de cálculo para esta planilha de custos profissionais
            </DialogDescription>
          </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulário Principal */}
          <div className="lg:col-span-2">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger 
                  value="basico"
                  className="data-[state=active]:bg-orange-100 data-[state=active]:text-orange-800 dark:data-[state=active]:bg-orange-900/30 dark:data-[state=active]:text-orange-200"
                >
                  Básico
                </TabsTrigger>
                <TabsTrigger 
                  value="adicionais"
                  className="data-[state=active]:bg-orange-100 data-[state=active]:text-orange-800 dark:data-[state=active]:bg-orange-900/30 dark:data-[state=active]:text-orange-200"
                >
                  Adicionais
                </TabsTrigger>
                <TabsTrigger 
                  value="beneficios"
                  className="data-[state=active]:bg-orange-100 data-[state=active]:text-orange-800 dark:data-[state=active]:bg-orange-900/30 dark:data-[state=active]:text-orange-200"
                >
                  Benefícios
                </TabsTrigger>
                <TabsTrigger 
                  value="insumos"
                  className="data-[state=active]:bg-orange-100 data-[state=active]:text-orange-800 dark:data-[state=active]:bg-orange-900/30 dark:data-[state=active]:text-orange-200"
                >
                  Insumos
                </TabsTrigger>
                <TabsTrigger 
                  value="margens"
                  className="data-[state=active]:bg-orange-100 data-[state=active]:text-orange-800 dark:data-[state=active]:bg-orange-900/30 dark:data-[state=active]:text-orange-200"
                >
                  Margens
                </TabsTrigger>
              </TabsList>

              {/* Aba Básico */}
              <TabsContent value="basico" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Informações Gerais</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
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

                    {/* Parâmetros do Projeto */}
                    <div className="space-y-4">
                      <h4 className="font-medium text-sm text-muted-foreground">Parâmetros do Projeto</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="projetoDuracaoMeses">Duração do Projeto (meses) *</Label>
                          <Input
                            id="projetoDuracaoMeses"
                            type="number"
                            min="1"
                            max="60"
                            value={formData.projetoDuracaoMeses > 0 ? formData.projetoDuracaoMeses : ''}
                            onChange={(e) => handleInputChange('projetoDuracaoMeses', parseInt(e.target.value) || 0)}
                            placeholder="Ex: 2, 6, 12..."
                            className={formData.projetoDuracaoMeses <= 0 ? 'border-red-500' : ''}
                          />
                          {formData.projetoDuracaoMeses <= 0 && (
                            <p className="text-sm text-red-500">⚠️ Duração do projeto é obrigatória</p>
                          )}
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="projetoInicioMes">Mês de Início *</Label>
                          <select
                            id="projetoInicioMes"
                            className={`w-full px-3 py-2 border border-input bg-background rounded-md text-sm ${formData.projetoInicioMes <= 0 ? 'border-red-500' : ''}`}
                            value={formData.projetoInicioMes}
                            onChange={(e) => handleInputChange('projetoInicioMes', parseInt(e.target.value))}
                          >
                            <option value={0}>-- Selecione o mês --</option>
                            <option value={1}>Janeiro</option>
                            <option value={2}>Fevereiro</option>
                            <option value={3}>Março</option>
                            <option value={4}>Abril</option>
                            <option value={5}>Maio</option>
                            <option value={6}>Junho</option>
                            <option value={7}>Julho</option>
                            <option value={8}>Agosto</option>
                            <option value={9}>Setembro</option>
                            <option value={10}>Outubro</option>
                            <option value={11}>Novembro</option>
                            <option value={12}>Dezembro</option>
                          </select>
                          {formData.projetoInicioMes <= 0 && (
                            <p className="text-sm text-red-500">⚠️ Mês de início é obrigatório</p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="projetoInicioAno">Ano de Início</Label>
                          <Input
                            id="projetoInicioAno"
                            type="number"
                            min="2020"
                            max="2030"
                            value={formData.projetoInicioAno || variaveisGlobais.anoReferencia || new Date().getFullYear()}
                            onChange={(e) => handleInputChange('projetoInicioAno', parseInt(e.target.value) || undefined)}
                            placeholder={`${new Date().getFullYear()}`}
                          />
                          <p className="text-xs text-muted-foreground">
                            Ano de início do projeto (padrão: ano de referência)
                          </p>
                        </div>
                      </div>
                      
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="text-sm text-muted-foreground">
                          <MapPin className="inline h-3 w-3 mr-1" />
                          {formData.projetoDuracaoMeses > 0 && formData.projetoInicioMes > 0 ? (
                            <>
                              Projeto de {formData.projetoDuracaoMeses} meses iniciando em{' '}
                              {['', 'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
                                'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'][formData.projetoInicioMes]}
                            </>
                          ) : (
                            <span className="text-red-500 font-medium">
                              ⚠️ Período do projeto não definido - configure acima para continuar
                            </span>
                          )}
                        </p>
                      </div>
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
                        <Label htmlFor="mobilidade">Mobilidade (R$)</Label>
                        <Input
                          id="mobilidade"
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.mobilidade || ''}
                          onChange={(e) => handleInputChange('mobilidade', parseFloat(e.target.value) || 0)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="valeAlimentacao">Vale Alimentação (R$)</Label>
                        <Input
                          id="valeAlimentacao"
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.valeAlimentacao || ''}
                          onChange={(e) => handleInputChange('valeAlimentacao', parseFloat(e.target.value) || 0)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="cestaBeneficios">Cesta de Benefícios (R$)</Label>
                        <Input
                          id="cestaBeneficios"
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.cestaBeneficios || ''}
                          onChange={(e) => handleInputChange('cestaBeneficios', parseFloat(e.target.value) || 0)}
                        />
                      </div>
                    </div>

                    {/* Flag: Considerar cobertura de férias na precificação */}
                    <div className="flex items-center space-x-2">
                      <input
                        id="considerarFerias"
                        type="checkbox"
                        checked={!!formData.considerarFerias}
                        onChange={(e) => handleInputChange('considerarFerias', e.target.checked)}
                      />
                      <Label htmlFor="considerarFerias">
                        Considerar cobertura de férias na precificação
                      </Label>
                    </div>

                    <Separator />

                    {/* Configuração de Encargos */}
                    <div className="bg-muted/50 p-4 rounded-lg">
                      <div className="flex items-center justify-between">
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

                    {/* Texto Explicativo */}
                    <div className="mt-4 rounded-md border p-3 bg-muted/30 text-xs leading-relaxed text-muted-foreground">
                      <p className="font-medium mb-1">Como calculamos estes itens (base 168h):</p>
                      <ul className="list-disc pl-5 space-y-1">
                        <li><span className="font-medium">Adicional Noturno</span>: (Salário Base/168) × (Percentual/100) × (Dias × Horas)</li>
                        <li><span className="font-medium">Horas Extras</span>: (Salário Base/168) × (1 + Fator/100) × Horas</li>
                        <li><span className="font-medium">Sobre Aviso</span>: (Salário Base/168) × 0,30 × Horas</li>
                      </ul>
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
                      Benefícios Personalizados
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Mensagem informativa */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        💡 <strong>Outros benefícios</strong> como: <strong>Mobilidade</strong>, <strong>Vale Alimentação</strong>, <strong>Cesta de Benefícios</strong> estão na aba{' '}
                        <button
                          type="button"
                          onClick={() => setActiveTab('basico')}
                          className="bg-orange-100 hover:bg-orange-200 text-orange-800 dark:bg-orange-900/30 dark:hover:bg-orange-900/50 dark:text-orange-200 font-medium cursor-pointer px-2 py-1 rounded transition-colors"
                        >
                          Básico
                        </button>
                      </p>
                    </div>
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
                        <Label>Outros (R$)</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={(formData as any).outros || ''}
                          onChange={(e) => handleInputChange('outros', parseFloat(e.target.value) || 0)}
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
                      <div className={`space-y-2 p-3 rounded-lg transition-colors ${formData.valorAdicional && formData.valorAdicional > 0 ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800' : ''}`}>
                        <Label htmlFor="valorAdicional">Valor Adicional (R$)</Label>
                        <Input
                          id="valorAdicional"
                          type="number"
                          min="0"
                          step="0.01"
                          value={formData.valorAdicional || ''}
                          onChange={(e) => {
                            const numericValue = parseFloat(e.target.value) || 0;
                            console.log('🔍 Valor numérico direto:', numericValue);
                            console.log('🔍 Valor atual no formData:', formData.valorAdicional);
                            
                            // Debug adicional para verificar se o valor está sendo limitado
                            if (numericValue > 1000) {
                              console.log('🚨 VALOR ALTO DETECTADO:', numericValue);
                            }
                            
                            handleInputChange('valorAdicional', numericValue);
                            
                            // Debug após a mudança
                            setTimeout(() => {
                              console.log('🔍 Valor após handleInputChange:', formData.valorAdicional);
                            }, 100);
                          }}
                          placeholder="0,00"
                          className={formData.valorAdicional && formData.valorAdicional > 0 ? 'bg-blue-100 dark:bg-blue-800/30 border-blue-300 dark:border-blue-700' : ''}
                        />
                      </div>

                      <div className={`space-y-2 p-3 rounded-lg transition-colors ${formData.descontoPercentual && formData.descontoPercentual > 0 ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800' : ''}`}>
                        <Label htmlFor="descontoPercentual">Desconto (%)</Label>
                        <Input
                          id="descontoPercentual"
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          value={formData.descontoPercentual ? (formData.descontoPercentual * 100) : ''}
                          onChange={(e) => handleInputChange('descontoPercentual', (parseFloat(e.target.value) || 0) / 100)}
                          placeholder="Ex: 33 para 33% de desconto"
                          className={formData.descontoPercentual && formData.descontoPercentual > 0 ? 'bg-red-100 dark:bg-red-800/30 border-red-300 dark:border-red-700' : ''}
                        />
                      </div>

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
                        Consideramos as variáveis globais do sistema. Caso deseje alterá-las, configure os insumos personalizados, que têm prioridade sobre as variáveis globais.
                      </p>
                    </div>

                    {/* Vale Transporte */}
                    <div>
                      <h4 className="font-medium mb-3">Vale Transporte</h4>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                        <input
                            id="usarVTSim"
                            type="radio"
                            name="usarValeTransporte"
                            className="h-4 w-4 text-primary focus:ring-primary"
                            checked={formData.usarValeTransporte !== false}
                            onChange={() => handleInputChange('usarValeTransporte', true)}
                          />
                          <Label htmlFor="usarVTSim" className="text-sm">Sim</Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            id="usarVTNao"
                            type="radio"
                            name="usarValeTransporte"
                            className="h-4 w-4 text-primary focus:ring-primary"
                            checked={formData.usarValeTransporte === false}
                            onChange={() => handleInputChange('usarValeTransporte', false)}
                          />
                          <Label htmlFor="usarVTNao" className="text-sm">Não</Label>
                        </div>
                        {formData.usarValeTransporte !== false && (
                          <Badge
                            variant="outline"
                            className="ml-auto bg-green-100 text-green-900 border-green-300 dark:bg-green-900/40 dark:text-green-100 dark:border-green-800"
                          >
                            Valor: {formatCurrency(variaveisGlobais.valeTransporte || 0)}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        {formData.usarValeTransporte !== false 
                          ? "Considerando o valor da variável global" 
                          : "Não considerando o valor da variável global"
                        }
                      </p>
                    </div>

                    <Separator />

                    {/* Assistência Médica Específica */}
                    <div>
                      <h4 className="font-medium mb-3">Assistência Médica Personalizada</h4>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge
                          variant="outline"
                          className="bg-yellow-100 text-yellow-900 border-yellow-300 dark:bg-yellow-900/40 dark:text-yellow-100 dark:border-yellow-800"
                        >
                          Padrão até 30 anos: {formatCurrency(variaveisGlobais.assistenciaMedica || 0)}
                        </Badge>
                        <div className="flex items-center gap-2 ml-auto">
                          <input
                            id="usarAM"
                            type="checkbox"
                            className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                            checked={!!formData.insumosDetalhamento?.usarAssistenciaMedicaPersonalizada}
                            onChange={(e) => {
                              const usar = e.target.checked;
                              const insumosAtualizados = {
                                ...formData.insumosDetalhamento,
                                usarAssistenciaMedicaPersonalizada: usar,
                                // ao desabilitar, limpar valores
                                assistenciaMedicaIndividual: usar ? (formData.insumosDetalhamento?.assistenciaMedicaIndividual || 0) : undefined,
                                assistenciaMedicaFamiliar: usar ? (formData.insumosDetalhamento?.assistenciaMedicaFamiliar || 0) : undefined,
                                total: 0
                              } as Partial<InsumosDetalhamento>;
                              insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                              handleInputChange('insumosDetalhamento', insumosAtualizados);
                            }}
                          />
                          <Label htmlFor="usarAM" className="text-sm">Usar valor personalizado</Label>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Plano Individual (R$)</Label>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={formData.insumosDetalhamento?.assistenciaMedicaIndividual || ''}
                            disabled={!formData.insumosDetalhamento?.usarAssistenciaMedicaPersonalizada}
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
                        
                        <p className="text-xs text-blue-600 dark:text-blue-400 italic mt-2">Consultar tabela fornecida pela área administrativa</p>
                      </div>
                    </div>

                    <Separator />

                    {/* Insumos Adicionais */}
                    <div>
                      <h4 className="font-medium mb-3">Insumos Adicionais</h4>
                      <div className="bg-muted/50 p-4 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Configure itens adicionais clicando neste botão
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            className="bg-orange-100 hover:bg-orange-200 text-orange-800 border-orange-300 dark:bg-orange-900/30 dark:hover:bg-orange-900/50 dark:text-orange-200 dark:border-orange-700"
                            onClick={() => {
                              // Abrir modal de insumos adicionais
                              setShowInsumosAdicionaisModal(true);
                            }}
                          >
                            <Settings className="mr-2 h-4 w-4" />
                            Configurar Insumos
                          </Button>
                        </div>
                        {formData.insumosDetalhamento?.insumosAdicionais && (
                          <div className="mt-3">
                            <Badge variant="outline" className="text-sm">
                              Total: {formatCurrency(formData.insumosDetalhamento.insumosAdicionais.total || 0)}
                            </Badge>
                          </div>
                        )}
                      </div>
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
                      <p className="text-xs text-muted-foreground mb-3">Cálculo: (Salário Base + Adicionais + Encargos) × Percentual</p>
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
                        <div className="space-y-2">
                          <Label>Percentual estimado (sobre Valor de Venda)</Label>
                          <div className="text-center bg-muted/50 p-2 rounded">
                            <Badge variant="outline" className="text-sm">
                              {(() => {
                                const valorFinal = Number(custoCalculado) || 0;
                                const lucro = Number(calcularMargensIntermediarias.lucroValor || 0);
                                const pct = valorFinal > 0 ? (lucro / valorFinal) * 100 : 0;
                                return `${pct.toFixed(2)}%`;
                              })()}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">= Lucro ÷ Valor de Venda</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator />

                     {/* Comissões */}
                    <div>
                      <h4 className="font-medium mb-3">Comissões</h4>
                      <p className="text-xs text-muted-foreground mb-3">Cálculo - % sobre o faturamento sem impostos</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Gestão (%)</Label>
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
                      <p className="text-xs text-muted-foreground mb-3">Dissídio (%) - Percentual aplicado sobre o salário base para ajuste anual de remuneração. Só é calculado se o projeto cruzar janeiro seguinte E não começar em janeiro (mês base). Janeiro é considerado o mês base onde o valor já foi orçado.</p>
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
                              {formatCurrency(calcularMargensIntermediarias.dissidioValor)}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">Valor Dissídio</p>
                          </div>
                        </div>
                        <div className="space-y-2 bg-orange-50 dark:bg-orange-900/20 p-3 rounded-lg border-2 border-orange-200 dark:border-orange-800">
                          <Label>Desconto sobre o Valor de Venda (%)</Label>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            step="0.1"
                            value={formData.descontoPercentual ? (formData.descontoPercentual * 100).toFixed(1) : '0'}
                            onChange={(e) => {
                              const percentualDigitado = parseFloat(e.target.value) || 0;
                              const percentualDecimal = percentualDigitado / 100; // Converter para decimal (5% = 0.05)
                              handleInputChange('descontoPercentual', percentualDecimal);
                            }}
                            placeholder="Ex: 5 para 5% de desconto"
                          />
                          <div className="text-center bg-muted/50 p-2 rounded">
                            <div className="space-y-1">
                              <Badge variant="outline" className="text-sm">
                                {formatCurrency(calcularMargensIntermediarias.custoComDissidio * (formData.descontoPercentual || 0))}
                              </Badge>
                              <p className="text-xs text-muted-foreground">Desconto aplicado ({((formData.descontoPercentual || 0) * 100).toFixed(1)}%)</p>
                            </div>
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
                <CardTitle className="flex items-center justify-center gap-2 text-primary text-lg">
                  <Calculator className="h-5 w-5" />
                  Card-Cálculos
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

                {/* Valor do Dissídio */}
                <div className="text-center bg-muted/30 p-3 rounded-lg">
                  <Badge variant="outline" className="text-lg px-4 py-2 mb-2">
                    {formatCurrency(Math.max(0, calcularMargensIntermediarias.dissidioValor))}
                  </Badge>
                  <p className="text-sm text-muted-foreground">
                    Valor do Dissídio
                  </p>
                </div>

                {/* Valor do Desconto */}
                {formData.descontoPercentual && formData.descontoPercentual > 0 && (
                  <div className="text-center bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-200 dark:border-red-800">
                    <Badge variant="outline" className="text-lg px-4 py-2 mb-2 bg-red-100 text-red-800 border-red-300 dark:bg-red-800 dark:text-red-100 dark:border-red-600">
                      {formatCurrency((calcularMargensIntermediarias as any).desconto || 0)}
                    </Badge>
                    <p className="text-sm text-red-700 dark:text-red-300">
                      Desconto ({((formData.descontoPercentual || 0) * 100).toFixed(1)}%)
                    </p>
                  </div>
                )}

                {/* Valor da Cobertura de Férias */}
                {formData.considerarFerias && (
                  <div className="text-center bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
                    <Badge variant="outline" className="text-lg px-4 py-2 mb-2 bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-800 dark:text-blue-100 dark:border-blue-600">
                      {formatCurrency(((formData.salarioBase || 0) + ((formData.salarioBase || 0) * 0.4489)) / 12)}
                    </Badge>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      Cobertura de Férias (Mensal)
                    </p>
                  </div>
                )}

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
                      <span className="text-muted-foreground">Custo Valor/Hora:</span>
                      <span className="font-medium">{formatCurrency((custoCalculado || 0) / 220)}</span>
                    </div>
                    <div className="flex justify-between rounded px-2 py-1 bg-green-100">
                      <span className="text-black">Valor/Hora - Venda:</span>
                      <span className="font-medium text-black">{formatCurrency((custoCalculado || 0) / 168)}</span>
                    </div>
                    {(formData.mobilidade || formData.valeAlimentacao || formData.cestaBeneficios) && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Rem. Estratégica:</span>
                        <span className="font-medium">{formatCurrency((formData.mobilidade || 0) + (formData.valeAlimentacao || 0) + (formData.cestaBeneficios || 0))}</span>
                      </div>
                    )}
                    {formData.valorAdicional && formData.valorAdicional > 0 && (
                      <div className="flex justify-between rounded px-2 py-1 bg-blue-100 dark:bg-blue-900/20">
                        <span className="text-blue-800 dark:text-blue-200">Valor Adicional:</span>
                        <span className="font-medium text-blue-800 dark:text-blue-200">{formatCurrency(formData.valorAdicional)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Adicionais */}
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-medium text-sm mb-2 text-warning">⏰ Adicionais</h4>
                      <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Adicional Noturno:</span>
                            <span className="font-medium">{formatCurrency(detalhesCalculados.adicionalNoturno)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Horas Extras:</span>
                            <span className="font-medium">{formatCurrency(detalhesCalculados.horasExtras)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Sobre Aviso:</span>
                            <span className="font-medium">{formatCurrency(detalhesCalculados.sobreAviso)}</span>
                          </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Valor Adicional:</span>
                        <span className="font-medium">{formatCurrency(detalhesCalculados.valorAdicional || 0)}</span>
                      </div>
                        <div className="flex justify-between pt-1 border-t">
                        <span className="text-muted-foreground font-medium">Total Adicionais:</span>
                        <span className="font-medium text-warning">{formatCurrency(detalhesCalculados.totalAdicionais)}</span>
                        </div>
                      </div>
                    </div>
                </>

                <Separator />

                {/* Encargos */}
                <div>
                  <h4 className="font-medium text-sm mb-2 text-destructive">💼 Encargos</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Encargos</span>
                      <span className="font-medium">
                        {formatCurrency(totalEncargosModalPreview)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Calculado automaticamente em tempo real
                    </p>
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
                          {(() => {
                            const usarVTCustom = !!formData.insumosDetalhamento?.usarValeTransportePersonalizado;
                            const vtCustom = (formData.insumosDetalhamento?.valeTransporteDiario || 0) * (formData.insumosDetalhamento?.valeTransporteDias ?? 22);
                            const vtValor = usarVTCustom ? vtCustom : (variaveisGlobais.valeTransporte || 0);
                            if (!usarVTCustom && !variaveisGlobais.valeTransporte) return null;
                            return (
                              <div className="flex justify-between">
                                <span>Vale Transporte{usarVTCustom ? ' (personalizado)' : ''}:</span>
                                <span>{formatCurrency(vtValor)}</span>
                              </div>
                            );
                          })()}
                          {variaveisGlobais.ixer && (
                            <div className="flex justify-between">
                              <span>Ixer:</span>
                              <span>{formatCurrency(variaveisGlobais.ixer)}</span>
                            </div>
                          )}
                          {(() => {
                            const usarAMCustom = !!formData.insumosDetalhamento?.usarAssistenciaMedicaPersonalizada;
                            const amCustom = (formData.insumosDetalhamento?.assistenciaMedicaIndividual || 0);
                            const amValor = usarAMCustom ? amCustom : (variaveisGlobais.assistenciaMedica || 0);
                            if (!usarAMCustom && !variaveisGlobais.assistenciaMedica) return null;
                            return (
                              <div className="flex justify-between">
                                <span>Assist. Médica{usarAMCustom ? ' (personalizada)' : ' Global'}:</span>
                                <span>{formatCurrency(amValor)}</span>
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    )}
                    
                    {/* Outros Benefícios Individuais */}
                    {((formData.confraternizacao || 0) + (formData.bonus || 0) + (formData.demaisInsumos || 0) + (formData.km || 0) + (formData.outrosCelular || 0) + (formData.assistenciaMedica || 0) + (formData.assistenciaFamiliar || 0)) > 0 && (
                      <div className="bg-muted/10 p-2 rounded mt-2">
                        <p className="text-xs text-muted-foreground font-medium">Outros benefícios:</p>
                        <div className="text-xs space-y-1 mt-1">
                          {formData.confraternizacao && formData.confraternizacao > 0 && (
                            <div className="flex justify-between">
                              <span>Confraternização:</span>
                              <span>{formatCurrency(formData.confraternizacao)}</span>
                            </div>
                          )}
                          {formData.bonus && formData.bonus > 0 && (
                            <div className="flex justify-between">
                              <span>Bônus:</span>
                              <span>{formatCurrency(formData.bonus)}</span>
                            </div>
                          )}
                          {formData.demaisInsumos && formData.demaisInsumos > 0 && (
                            <div className="flex justify-between">
                              <span>Demais Insumos:</span>
                              <span>{formatCurrency(formData.demaisInsumos)}</span>
                            </div>
                          )}
                          {formData.km && formData.km > 0 && (
                            <div className="flex justify-between">
                              <span>Kilometragem:</span>
                              <span>{formatCurrency(formData.km)}</span>
                            </div>
                          )}
                          {formData.outrosCelular && formData.outrosCelular > 0 && (
                            <div className="flex justify-between">
                              <span>Celular/Outros:</span>
                              <span>{formatCurrency(formData.outrosCelular)}</span>
                            </div>
                          )}
                          {formData.assistenciaMedica && formData.assistenciaMedica > 0 && (
                            <div className="flex justify-between">
                              <span>Assist. Médica Individual:</span>
                              <span>{formatCurrency(formData.assistenciaMedica)}</span>
                            </div>
                          )}
                          {formData.assistenciaFamiliar && formData.assistenciaFamiliar > 0 && (
                            <div className="flex justify-between">
                              <span>Assist. Familiar:</span>
                              <span>{formatCurrency(formData.assistenciaFamiliar)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {/* Insumos Adicionais */}
                    {detalhesCalculados.insumosAdicionais > 0 && (
                      <div className="bg-blue-50 dark:bg-blue-950/20 p-2 rounded mt-2">
                                <div className="flex justify-between">
                          <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">Insumos Adicionais:</span>
                          <span className="text-xs font-semibold">{formatCurrency(detalhesCalculados.insumosAdicionais)}</span>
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
                  <h4 className="font-medium text-sm mb-2 text-orange-600">
                    🧾 Tributos ({(detalhesCalculados.aliquotaImpostos * 100).toFixed(2)}%)
                    {(() => {
                      // Exibir total de impostos calculado pelo núcleo
                      const detalhesNucleo = calcularDetalhesPlanilha(formData, variaveisGlobais);
                      const impostosTotais = detalhesNucleo.impostos || 0;
                      return ` • ${formatCurrency(impostosTotais)}`;
                    })()}
                  </h4>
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

    {/* Modal de Insumos Adicionais */}
    <Dialog open={showInsumosAdicionaisModal} onOpenChange={setShowInsumosAdicionaisModal}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            Insumos Adicionais
          </DialogTitle>
          <DialogDescription>
            Configure os itens adicionais que serão considerados no cálculo dos insumos
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {/* Kit de Tecnologia (TI) */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Kit de Tecnologia (TI)</CardTitle>
              <p className="text-xs text-blue-600 dark:text-blue-400 italic mt-2">
                Consultar a área de Suporte de TI para obter valores atualizados
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { key: 'cadernoSW', label: 'Notebook + SW', valor: 404.00 },
                { key: 'headset', label: 'Headset para videoconferência', valor: 1.00 },
                { key: 'rato', label: 'Mouse', valor: 1.17 },
                { key: 'saasPaaS', label: 'SaaS / PaaS / IaaS (Nuvem)', valor: 0.00 },
                { key: 'monitoresCFTV', label: 'Monitores e Kit de CFTV', valor: 0.00 },
                { key: 'viagensUberlandia', label: 'Viagens', valor: 0.00 },
                { key: 'outros', label: 'Outros', valor: 0.00, permiteComentarios: true }
              ].map((item) => (
                <div key={item.key} className="p-3 border rounded-lg space-y-3">
                  {/* Header com checkbox e título */}
                  <div className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary mt-0.5 flex-shrink-0"
                      checked={formData.insumosDetalhamento?.insumosAdicionais?.kitTI?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitTI]?.selecionado || false}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        console.log(`🔧 PlanilhaModal: ${item.key} checkbox changed to ${checked}`);
                        
                        const insumosAtualizados = {
                          ...formData.insumosDetalhamento,
                          insumosAdicionais: {
                            ...formData.insumosDetalhamento?.insumosAdicionais,
                            kitTI: {
                              ...formData.insumosDetalhamento?.insumosAdicionais?.kitTI,
                              [item.key]: {
                                valor: item.valor,
                                quantidade: checked ? 1 : 0,
                                selecionado: checked,
                                ...(item.key === 'outros' && { comentarios: '' })
                              }
                            }
                          }
                        };
                        
                        console.log(`🔧 PlanilhaModal: Insumos atualizados para ${item.key}:`, insumosAtualizados.insumosAdicionais?.kitTI?.[item.key as keyof typeof insumosAtualizados.insumosAdicionais.kitTI]);
                        
                        insumosAtualizados.insumosAdicionais!.total = calcularTotalInsumosAdicionais(insumosAtualizados.insumosAdicionais);
                        insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                        handleInputChange('insumosDetalhamento', insumosAtualizados);
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <Label className="text-sm font-medium leading-5 break-words">{item.label}</Label>
                    </div>
                  </div>
                  
                  {/* Inputs de valor e quantidade */}
                  <div className="grid grid-cols-2 gap-3 ml-7">
                    <div className="space-y-1">
                      <span className="text-xs text-muted-foreground">Valor (R$)</span>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={(formData.insumosDetalhamento?.insumosAdicionais?.kitTI?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitTI]?.valor ?? item.valor)}
                        onChange={(e) => {
                          const novoValor = parseFloat(e.target.value) || 0;
                          const atual = formData.insumosDetalhamento?.insumosAdicionais?.kitTI?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitTI];
                          const quantidadeAtual = atual?.quantidade ?? (novoValor > 0 ? 1 : 0);
                          const selecionadoAtual = atual?.selecionado ?? (novoValor > 0);
                          const insumosAtualizados = {
                            ...formData.insumosDetalhamento,
                            insumosAdicionais: {
                              ...formData.insumosDetalhamento?.insumosAdicionais,
                              kitTI: {
                                ...formData.insumosDetalhamento?.insumosAdicionais?.kitTI,
                                [item.key]: {
                                  valor: novoValor,
                                  quantidade: quantidadeAtual,
                                  selecionado: selecionadoAtual
                                }
                              }
                            }
                          };
                          insumosAtualizados.insumosAdicionais!.total = calcularTotalInsumosAdicionais(insumosAtualizados.insumosAdicionais);
                          insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                          handleInputChange('insumosDetalhamento', insumosAtualizados);
                        }}
                        className="w-full"
                        placeholder="0,00"
                        disabled={!formData.insumosDetalhamento?.insumosAdicionais?.kitTI?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitTI]?.selecionado}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-muted-foreground">Quantidade</span>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.insumosDetalhamento?.insumosAdicionais?.kitTI?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitTI]?.quantidade || 0}
                        onChange={(e) => {
                          const quantidade = parseFloat(e.target.value) || 0;
                          const insumosAtualizados = {
                            ...formData.insumosDetalhamento,
                            insumosAdicionais: {
                              ...formData.insumosDetalhamento?.insumosAdicionais,
                              kitTI: {
                                ...formData.insumosDetalhamento?.insumosAdicionais?.kitTI,
                                [item.key]: {
                                  valor: (formData.insumosDetalhamento?.insumosAdicionais?.kitTI?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitTI]?.valor ?? item.valor),
                                  quantidade: quantidade,
                                  selecionado: quantidade > 0
                                }
                              }
                            }
                          };
                          insumosAtualizados.insumosAdicionais!.total = calcularTotalInsumosAdicionais(insumosAtualizados.insumosAdicionais);
                          insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                          handleInputChange('insumosDetalhamento', insumosAtualizados);
                        }}
                        className="w-full"
                        placeholder="0"
                        disabled={!formData.insumosDetalhamento?.insumosAdicionais?.kitTI?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitTI]?.selecionado}
                      />
                    </div>
                  </div>
                  
                  {/* Campo de comentários apenas para "Outros" */}
                  {item.permiteComentarios && formData.insumosDetalhamento?.insumosAdicionais?.kitTI?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitTI]?.selecionado && (
                    <div className="ml-7 mt-3">
                      <div className="space-y-1">
                        <span className="text-xs text-muted-foreground">Comentários</span>
             <Textarea
               placeholder="Descreva os outros insumos..."
               value={formData.insumosDetalhamento?.insumosAdicionais?.kitTI?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitTI]?.comentarios || ''}
               onChange={(e) => {
                 const comentarios = e.target.value;
                 const insumosAtualizados = {
                   ...formData.insumosDetalhamento,
                   insumosAdicionais: {
                     ...formData.insumosDetalhamento?.insumosAdicionais,
                     kitTI: {
                       ...formData.insumosDetalhamento?.insumosAdicionais?.kitTI,
                       [item.key]: {
                         ...formData.insumosDetalhamento?.insumosAdicionais?.kitTI?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitTI],
                         comentarios: comentarios
                       }
                     }
                   }
                 };
                 handleInputChange('insumosDetalhamento', insumosAtualizados);
               }}
               className="w-full italic text-blue-600 dark:text-blue-400"
               rows={3}
             />
                      </div>
                    </div>
                  )}
                </div>
              ))}
              
              <Separator />
              
              <div className="text-center bg-orange-500/50 p-2 rounded border">
                <div className="text-sm text-muted-foreground">
                  Subtotal: <span className="font-medium text-foreground">{formatCurrency(
                    formData.insumosDetalhamento?.insumosAdicionais?.kitTI ? 
                    Object.values(formData.insumosDetalhamento.insumosAdicionais.kitTI)
                      .filter(item => item?.selecionado)
                      .reduce((total, item) => total + (item.valor * item.quantidade), 0) : 0
                  )}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Kit de EPIs */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Kit de EPIs</CardTitle>
              <p className="text-xs text-blue-600 dark:text-blue-400 italic mt-2">
                Consultar a área Administrativa para obter valores atualizados
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { key: 'capacete', label: 'Capacete', valor: 3.91 },
                { key: 'oculos', label: 'Óculos', valor: 0.83 },
                { key: 'protetorAuricular', label: 'Protetor Auricular (20 unidades)', valor: 33.80 },
                { key: 'botas', label: 'Botas', valor: 7.49 },
                { key: 'coleteReflexivo', label: 'Colete Reflexivo/Refletor', valor: 3.58 },
                { key: 'perneira', label: 'Perneira', valor: 34.09 },
                { key: 'maletaFerramentas', label: 'Maleta de Ferramentas', valor: 86.42 },
                { key: 'uniforme', label: 'Uniforme (10 camisetas por ano)', valor: 41.67 }
              ].map((item) => (
                <div key={item.key} className="p-3 border rounded-lg space-y-3">
                  {/* Header com checkbox e título */}
                  <div className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary mt-0.5 flex-shrink-0"
                      checked={formData.insumosDetalhamento?.insumosAdicionais?.kitEPIs?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitEPIs]?.selecionado || false}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        const insumosAtualizados = {
                          ...formData.insumosDetalhamento,
                          insumosAdicionais: {
                            ...formData.insumosDetalhamento?.insumosAdicionais,
                            kitEPIs: {
                              ...formData.insumosDetalhamento?.insumosAdicionais?.kitEPIs,
                              [item.key]: {
                                valor: (formData.insumosDetalhamento?.insumosAdicionais?.kitEPIs?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitEPIs]?.valor ?? item.valor),
                                quantidade: checked ? 1 : 0,
                                selecionado: checked
                              }
                            }
                          }
                        };
                        insumosAtualizados.insumosAdicionais!.total = calcularTotalInsumosAdicionais(insumosAtualizados.insumosAdicionais);
                        insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                        handleInputChange('insumosDetalhamento', insumosAtualizados);
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <Label className="text-sm font-medium leading-5 break-words">{item.label}</Label>
                    </div>
                  </div>
                  
                  {/* Inputs de valor e quantidade */}
                  <div className="grid grid-cols-2 gap-3 ml-7">
                    <div className="space-y-1">
                      <span className="text-xs text-muted-foreground">Valor (R$)</span>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={(formData.insumosDetalhamento?.insumosAdicionais?.kitEPIs?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitEPIs]?.valor ?? item.valor)}
                        onChange={(e) => {
                          const novoValor = parseFloat(e.target.value) || 0;
                          const atual = formData.insumosDetalhamento?.insumosAdicionais?.kitEPIs?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitEPIs];
                          const quantidadeAtual = atual?.quantidade ?? (novoValor > 0 ? 1 : 0);
                          const selecionadoAtual = atual?.selecionado ?? (novoValor > 0);
                          const insumosAtualizados = {
                            ...formData.insumosDetalhamento,
                            insumosAdicionais: {
                              ...formData.insumosDetalhamento?.insumosAdicionais,
                              kitEPIs: {
                                ...formData.insumosDetalhamento?.insumosAdicionais?.kitEPIs,
                                [item.key]: {
                                  valor: novoValor,
                                  quantidade: quantidadeAtual,
                                  selecionado: selecionadoAtual
                                }
                              }
                            }
                          };
                          insumosAtualizados.insumosAdicionais!.total = calcularTotalInsumosAdicionais(insumosAtualizados.insumosAdicionais);
                          insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                          handleInputChange('insumosDetalhamento', insumosAtualizados);
                        }}
                        className="w-full"
                        placeholder="0,00"
                        disabled={!formData.insumosDetalhamento?.insumosAdicionais?.kitEPIs?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitEPIs]?.selecionado}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-muted-foreground">Quantidade</span>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.insumosDetalhamento?.insumosAdicionais?.kitEPIs?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitEPIs]?.quantidade || 0}
                        onChange={(e) => {
                          const quantidade = parseFloat(e.target.value) || 0;
                          const insumosAtualizados = {
                            ...formData.insumosDetalhamento,
                            insumosAdicionais: {
                              ...formData.insumosDetalhamento?.insumosAdicionais,
                              kitEPIs: {
                                ...formData.insumosDetalhamento?.insumosAdicionais?.kitEPIs,
                                [item.key]: {
                                  valor: (formData.insumosDetalhamento?.insumosAdicionais?.kitEPIs?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitEPIs]?.valor ?? item.valor),
                                  quantidade: quantidade,
                                  selecionado: quantidade > 0
                                }
                              }
                            }
                          };
                          insumosAtualizados.insumosAdicionais!.total = calcularTotalInsumosAdicionais(insumosAtualizados.insumosAdicionais);
                          insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                          handleInputChange('insumosDetalhamento', insumosAtualizados);
                        }}
                        className="w-full"
                        placeholder="0"
                        disabled={!formData.insumosDetalhamento?.insumosAdicionais?.kitEPIs?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.kitEPIs]?.selecionado}
                      />
                    </div>
                  </div>
                </div>
              ))}
              
              <Separator />
              
              <div className="text-center bg-orange-500/50 p-2 rounded border">
                <div className="text-sm text-muted-foreground">
                  Subtotal: <span className="font-medium text-foreground">{formatCurrency(
                    formData.insumosDetalhamento?.insumosAdicionais?.kitEPIs ? 
                    Object.values(formData.insumosDetalhamento.insumosAdicionais.kitEPIs)
                      .filter(item => item?.selecionado)
                      .reduce((total, item) => total + (item.valor * item.quantidade), 0) : 0
                  )}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Programas de Segurança */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Programas de Segurança</CardTitle>
              <p className="text-xs text-blue-600 dark:text-blue-400 italic mt-2">
                Consultar a área Administrativa para obter valores atualizados
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { key: 'aso', label: 'ASO - Programa de Gerenciamento de Riscos', valor: 0.00 },
                { key: 'pcmso', label: 'PCMSO - Programa de Controle Médico de Saúde Ocupacional', valor: 0.00 },
                { key: 'pgr', label: 'PGR - Atestado de Saúde Ocupacional', valor: 0.00 },
                { key: 'nrs', label: 'NRs - Normas Regulamentadoras', valor: 0.00 }
              ].map((item) => (
                <div key={item.key} className="p-3 border rounded-lg space-y-3">
                  {/* Header com checkbox e título */}
                  <div className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary mt-0.5 flex-shrink-0"
                      checked={formData.insumosDetalhamento?.insumosAdicionais?.programasSeguranca?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.programasSeguranca]?.selecionado || false}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        const insumosAtualizados = {
                          ...formData.insumosDetalhamento,
                          insumosAdicionais: {
                            ...formData.insumosDetalhamento?.insumosAdicionais,
                            programasSeguranca: {
                              ...formData.insumosDetalhamento?.insumosAdicionais?.programasSeguranca,
                              [item.key]: {
                                valor: (formData.insumosDetalhamento?.insumosAdicionais?.programasSeguranca?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.programasSeguranca]?.valor ?? item.valor),
                                quantidade: checked ? 1 : 0,
                                selecionado: checked
                              }
                            }
                          }
                        };
                        insumosAtualizados.insumosAdicionais!.total = calcularTotalInsumosAdicionais(insumosAtualizados.insumosAdicionais);
                        insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                        handleInputChange('insumosDetalhamento', insumosAtualizados);
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <Label className="text-sm font-medium leading-5 break-words">{item.label}</Label>
                    </div>
                  </div>
                  
                  {/* Inputs de valor e quantidade */}
                  <div className="grid grid-cols-2 gap-3 ml-7">
                    <div className="space-y-1">
                      <span className="text-xs text-muted-foreground">Valor (R$)</span>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={(formData.insumosDetalhamento?.insumosAdicionais?.programasSeguranca?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.programasSeguranca]?.valor ?? item.valor)}
                        onChange={(e) => {
                          const novoValor = parseFloat(e.target.value) || 0;
                          const atual = formData.insumosDetalhamento?.insumosAdicionais?.programasSeguranca?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.programasSeguranca];
                          const quantidadeAtual = atual?.quantidade ?? (novoValor > 0 ? 1 : 0);
                          const selecionadoAtual = atual?.selecionado ?? (novoValor > 0);
                          const insumosAtualizados = {
                            ...formData.insumosDetalhamento,
                            insumosAdicionais: {
                              ...formData.insumosDetalhamento?.insumosAdicionais,
                              programasSeguranca: {
                                ...formData.insumosDetalhamento?.insumosAdicionais?.programasSeguranca,
                                [item.key]: {
                                  valor: novoValor,
                                  quantidade: quantidadeAtual,
                                  selecionado: selecionadoAtual
                                }
                              }
                            }
                          };
                          insumosAtualizados.insumosAdicionais!.total = calcularTotalInsumosAdicionais(insumosAtualizados.insumosAdicionais);
                          insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                          handleInputChange('insumosDetalhamento', insumosAtualizados);
                        }}
                        className="w-full"
                        placeholder="0,00"
                        disabled={!formData.insumosDetalhamento?.insumosAdicionais?.programasSeguranca?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.programasSeguranca]?.selecionado}
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-muted-foreground">Quantidade</span>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.insumosDetalhamento?.insumosAdicionais?.programasSeguranca?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.programasSeguranca]?.quantidade || 0}
                        onChange={(e) => {
                          const quantidade = parseFloat(e.target.value) || 0;
                          const insumosAtualizados = {
                            ...formData.insumosDetalhamento,
                            insumosAdicionais: {
                              ...formData.insumosDetalhamento?.insumosAdicionais,
                              programasSeguranca: {
                                ...formData.insumosDetalhamento?.insumosAdicionais?.programasSeguranca,
                                [item.key]: {
                                  valor: (formData.insumosDetalhamento?.insumosAdicionais?.programasSeguranca?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.programasSeguranca]?.valor ?? item.valor),
                                  quantidade: quantidade,
                                  selecionado: quantidade > 0
                                }
                              }
                            }
                          };
                          insumosAtualizados.insumosAdicionais!.total = calcularTotalInsumosAdicionais(insumosAtualizados.insumosAdicionais);
                          insumosAtualizados.total = calcularTotalInsumos(insumosAtualizados);
                          handleInputChange('insumosDetalhamento', insumosAtualizados);
                        }}
                        className="w-full"
                        placeholder="0"
                        disabled={!formData.insumosDetalhamento?.insumosAdicionais?.programasSeguranca?.[item.key as keyof typeof formData.insumosDetalhamento.insumosAdicionais.programasSeguranca]?.selecionado}
                      />
                    </div>
                  </div>
                </div>
              ))}
              
              <Separator />
              
              <div className="text-center bg-orange-500/50 p-2 rounded border">
                <div className="text-sm text-muted-foreground">
                  Subtotal: <span className="font-medium text-foreground">{formatCurrency(
                    formData.insumosDetalhamento?.insumosAdicionais?.programasSeguranca ? 
                    Object.values(formData.insumosDetalhamento.insumosAdicionais.programasSeguranca)
                      .filter(item => item?.selecionado)
                      .reduce((total, item) => total + (item.valor * item.quantidade), 0) : 0
                  )}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Total Geral */}
        <div className="mt-6 p-4 bg-orange-500/50 border rounded-lg">
          <div className="text-center">
            <div className="text-lg font-semibold text-foreground mb-1">
              Total Geral: {formatCurrency(formData.insumosDetalhamento?.insumosAdicionais?.total || 0)}
            </div>
            <p className="text-sm text-muted-foreground">
              Este valor será incluído no cálculo total dos insumos
            </p>
          </div>
        </div>

        {/* Botões de Ação */}
        <div className="flex items-center justify-end gap-3 pt-6 border-t border-border">
          <Button variant="outline" onClick={() => setShowInsumosAdicionaisModal(false)}>
            <X className="mr-2 h-4 w-4" />
            Fechar
          </Button>
          
          <Button 
            onClick={() => {
              // Salvar e fechar
              setShowInsumosAdicionaisModal(false);
              toast({
                title: "Sucesso",
                description: "Insumos adicionais configurados com sucesso!",
                variant: "default"
              });
            }}
            className="bg-gradient-primary"
          >
            <Save className="mr-2 h-4 w-4" />
            Salvar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
};