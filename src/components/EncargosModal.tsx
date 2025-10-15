// MSP-FTE Professional Encargos Modal Component

import React, { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Save, 
  X, 
  Calculator,
  Shield,
  AlertCircle,
  TrendingUp,
  Info,
  RefreshCw
} from 'lucide-react';
import { PlanilhaInterna, EncargosDetalhados } from '../types';
import { useToast } from '../hooks/use-toast';

interface EncargosModalProps {
  open: boolean;
  onClose: () => void;
  planilha?: PlanilhaInterna;
  planilhaKey?: string;
  onSalvar: (key: string, planilha: PlanilhaInterna) => void;
}

const INSS_PATRONAL_PERCENTUAL = 20; // 20%
const SEGURO_ACIDENTE_FIXO = 8.50; // R$ 8,50

export const EncargosModal: React.FC<EncargosModalProps> = ({
  open,
  onClose,
  planilha,
  planilhaKey,
  onSalvar
}) => {
  const [salarioBaseLive, setSalarioBaseLive] = useState<number>(0);
  const [considerarFeriasLive, setConsiderarFeriasLive] = useState<boolean>(!!planilha?.considerarFerias);
  const [forceUpdate, setForceUpdate] = useState<number>(0);
  const [encargosData, setEncargosData] = useState<EncargosDetalhados>({
    // Encargos Diretos (percentuais)
    fgts: 8.0,
    rat: 1.0,
    salarioEducacao: 2.5,
    incra: 0.2,
    sebrae: 0.6,
    sest: 1.5,
    senat: 1.0,
    terceiros: 0.0,

    // Provisões (calculadas automaticamente)
    ferias: 0,
    avisoPrevio: 0,
    decimoTerceiro: 0,
    feriasProvisionadas: 0,
    decimoTerceiroProvisionado: 0,
    multa40Fgts: 0,
    auxilioDoenca: 0,
    acidenteTrabalho: 0,

    // Valores calculados
    inssPatronal: 0,
    seguroAcidente: SEGURO_ACIDENTE_FIXO,
    totalEncargos: 0
  });

  const { toast } = useToast();

const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  // Função para atualizar valores automaticamente (mesma lógica do botão "Atualizar Valores")
  const atualizarValoresAutomaticamente = () => {
    console.log('🔄 Atualizando valores automaticamente da base de cálculo dos encargos');
    
    // Priorizar o valor da planilha atual
    const novoSalarioBase = planilha?.salarioBase || 0;
    const novoConsiderarFerias = !!planilha?.considerarFerias;
    
    console.log('🔄 Atualizando valores automaticamente:', {
      planilhaSalarioBase: planilha?.salarioBase || 0,
      salarioBaseLiveAtual: salarioBaseLive,
      novoSalarioBase: novoSalarioBase,
      planilhaConsiderarFerias: planilha?.considerarFerias,
      novoConsiderarFerias: novoConsiderarFerias
    });
    
    setSalarioBaseLive(novoSalarioBase);
    setConsiderarFeriasLive(novoConsiderarFerias);
    
    // Forçar re-render do componente para recalcular todos os valores
    setForceUpdate(prev => prev + 1);
    
    console.log('✅ Valores atualizados automaticamente:', {
      novoSalarioBase: novoSalarioBase,
      remuneracaoEstrategica: planilha?.remuneracaoEstrategica || 0,
      sobreAvisoHoras: planilha?.sobreAvisoHoras || 0,
      horasExtrasHoras: planilha?.horasExtrasHoras || 0,
      adicionalNoturnoHoras: planilha?.adicionalNoturnoHoras || 0
    });
  };

  // ✅ Base de cálculo recalculada reativamente com useMemo
  const { salarioBase, baseCalculo, sobreAviso, horasExtras, adicionalNoturno, remuneracaoEstrategica } = useMemo(() => {
    const salarioBase = salarioBaseLive || 0;
    const remuneracaoEstrategica = planilha?.remuneracaoEstrategica || 0;
    const sobreAviso = planilha?.sobreAvisoHoras ? (salarioBase / 220) * 0.30 * (planilha.sobreAvisoHoras || 0) : 0;
    const horasExtras = planilha?.horasExtrasHoras && planilha?.horasExtrasFator ? 
      (salarioBase / 220) * (1 + (planilha.horasExtrasFator / 100)) * (planilha.horasExtrasHoras || 0) : 0;
    const adicionalNoturno = planilha?.adicionalNoturnoHoras && planilha?.adicionalNoturnoDias && planilha?.adicionalNoturnoPercentual ?
      (salarioBase / 220) * (planilha.adicionalNoturnoPercentual / 100) * (planilha.adicionalNoturnoDias * planilha.adicionalNoturnoHoras) : 0;
    
    const baseCalculo = salarioBase + remuneracaoEstrategica + sobreAviso + horasExtras + adicionalNoturno;
    
    console.log(`🧮 EncargosModal: Base recalculada - salarioBaseLive: R$ ${salarioBaseLive.toFixed(2)}, baseCalculo: R$ ${baseCalculo.toFixed(2)}`);
    
    return { salarioBase, baseCalculo, sobreAviso, horasExtras, adicionalNoturno, remuneracaoEstrategica };
  }, [salarioBaseLive, planilha?.remuneracaoEstrategica, planilha?.sobreAvisoHoras, planilha?.horasExtrasHoras, planilha?.horasExtrasFator, planilha?.adicionalNoturnoHoras, planilha?.adicionalNoturnoDias, planilha?.adicionalNoturnoPercentual, forceUpdate]);

  // ✅ Debug: Log quando valores importantes mudarem
  useEffect(() => {
    if (open) {
      console.log(`🔍 EncargosModal: Valores atualizados:`, {
        planilhaKey,
        planilhaSalarioBase: planilha?.salarioBase || 0,
        salarioBaseLive: salarioBaseLive,
        salarioBase: salarioBase,
        remuneracaoEstrategica: remuneracaoEstrategica,
        sobreAviso: sobreAviso,
        horasExtras: horasExtras,
        adicionalNoturno: adicionalNoturno,
        baseCalculo: baseCalculo
      });
    }
  }, [open, planilhaKey, planilha?.salarioBase, salarioBaseLive, salarioBase, remuneracaoEstrategica, sobreAviso, horasExtras, adicionalNoturno, baseCalculo]);

  // Inicializar dados dos encargos
  useEffect(() => {
    if (planilha?.encargos && open) {
      setEncargosData({
        ...encargosData,
        ...planilha.encargos
      });
    }
  }, [planilha?.encargos, open]);

  // Inicializar com valores da planilha quando o modal abrir
  useEffect(() => {
    if (!open) return;
    
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`🚀 EncargosModal ABERTO - Inicializando valores`);
    console.log(`📦 planilha?.salarioBase: ${planilha?.salarioBase}`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    
    // Sempre usar o salário atual da planilha
    if (planilha?.salarioBase !== undefined) {
      console.log(`✅ Usando salário da planilha: R$ ${planilha.salarioBase.toFixed(2)}`);
      setSalarioBaseLive(planilha.salarioBase);
      setForceUpdate(prev => prev + 1);
    }
    
      setConsiderarFeriasLive(!!planilha?.considerarFerias);
    
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  }, [planilha?.salarioBase, planilha?.considerarFerias, open]);

  // ✨ NOVO: Atualização automática dos valores quando o modal abrir
  useEffect(() => {
    if (open && planilha) {
      // Pequeno delay para garantir que todos os estados estejam inicializados
      const timeoutId = setTimeout(() => {
        console.log('🔄 Executando atualização automática dos valores...');
        atualizarValoresAutomaticamente();
      }, 100);
      
      return () => clearTimeout(timeoutId);
    }
  }, [open, planilha?.salarioBase, planilha?.considerarFerias]);

  // ✨ NOVO: Escutar mudanças do salário base em tempo real do PlanilhaModal
  useEffect(() => {
    if (!open) return;

    const handleSalarioBaseChanged = (event: CustomEvent) => {
      const novoSalarioBase = Number(event.detail) || 0;
      console.log(`🔄 EncargosModal: Evento salarioBaseChanged recebido - Atualizando para R$ ${novoSalarioBase.toFixed(2)}`);
      setSalarioBaseLive(novoSalarioBase);
      setForceUpdate(prev => prev + 1); // Forçar re-render
    };

    const handleConsiderarFeriasChanged = (event: CustomEvent) => {
      const novoValor = !!event.detail;
      console.log(`🔄 EncargosModal: Evento considerarFeriasChanged recebido - Atualizando para ${novoValor}`);
      setConsiderarFeriasLive(novoValor);
      setForceUpdate(prev => prev + 1);
    };

    // @ts-ignore
    window.addEventListener('msp:salarioBaseChanged', handleSalarioBaseChanged);
    // @ts-ignore
    window.addEventListener('msp:considerarFeriasChanged', handleConsiderarFeriasChanged);

    return () => {
      // @ts-ignore
      window.removeEventListener('msp:salarioBaseChanged', handleSalarioBaseChanged);
      // @ts-ignore
      window.removeEventListener('msp:considerarFeriasChanged', handleConsiderarFeriasChanged);
    };
  }, [open]);

  // Reset e inicialização quando o modal abrir
  useEffect(() => {
    if (open && planilha?.salarioBase !== undefined) {
      console.log(`🚀 EncargosModal: Modal aberto - Resetando e inicializando valores (planilhaKey: ${planilhaKey})`);
      setSalarioBaseLive(planilha.salarioBase);
      setConsiderarFeriasLive(!!planilha.considerarFerias);
      console.log(`🚀 EncargosModal: salarioBase: R$ ${planilha.salarioBase.toFixed(2)}, considerarFerias: ${!!planilha.considerarFerias}`);
    }
  }, [open, planilhaKey]); // Removido planilha?.salarioBase das dependências para evitar loops

  // Forçar atualização quando a planilha mudar (para diferentes empresas/planilhas)
  useEffect(() => {
    if (planilha?.salarioBase !== undefined) {
      console.log(`🔄 EncargosModal: Planilha mudou - Atualizando salarioBaseLive para R$ ${planilha.salarioBase.toFixed(2)} (planilhaKey: ${planilhaKey})`);
      setSalarioBaseLive(planilha.salarioBase);
    }
  }, [planilha?.salarioBase, planilhaKey]);

  // Debug: Log quando salarioBaseLive mudar
  useEffect(() => {
    console.log(`📊 EncargosModal: salarioBaseLive atualizado para R$ ${salarioBaseLive.toFixed(2)}`);
  }, [salarioBaseLive]);

  // Ouvir mudanças do salário base feitas no PlanilhaModal e refletir em tempo real
  useEffect(() => {
    const handler = (e: any) => {
      const novo = Number(e?.detail || 0);
      if (!isNaN(novo)) {
        setSalarioBaseLive(novo);
        console.log(`🔔 EncargosModal: salárioBase alterado externamente para R$ ${novo.toFixed(2)}`);
      }
    };
    // @ts-ignore
    window.addEventListener('msp:salarioBaseChanged', handler);
    return () => {
      // @ts-ignore
      window.removeEventListener('msp:salarioBaseChanged', handler);
    };
  }, []);

  // Ouvir mudanças completas da base dos encargos (salário + adicionais) para espelhar imediatamente o cabeçalho
  useEffect(() => {
    const handler = (e: any) => {
      const data = e?.detail as {
        salarioBase: number;
        remuneracaoEstrategica: number;
        sobreAviso: number;
        horasExtras: number;
        adicionalNoturno: number;
        considerarFerias?: boolean;
      };
      if (data && typeof data.salarioBase === 'number') {
        setSalarioBaseLive(data.salarioBase);
        console.log('🔔 EncargosModal: base de encargos alterada externamente', data);
      }
      if (typeof data?.considerarFerias === 'boolean') {
        setConsiderarFeriasLive(data.considerarFerias);
      }
    };
    // @ts-ignore
    window.addEventListener('msp:encargosBaseChanged', handler);
    return () => {
      // @ts-ignore
      window.removeEventListener('msp:encargosBaseChanged', handler);
    };
  }, []);

  // Verificar localStorage periodicamente para pegar mudanças do salário base
  useEffect(() => {
    const checkSalarioBase = () => {
      const salarioBaseTemp = localStorage.getItem('msp_temp_salario_base');
      const considerarFeriasTemp = localStorage.getItem('msp_temp_considerar_ferias');
      
      if (salarioBaseTemp) {
        const novoSalarioBase = parseFloat(salarioBaseTemp);
        if (novoSalarioBase !== salarioBaseLive) {
          setSalarioBaseLive(novoSalarioBase);
          console.log('🔄 EncargosModal: Salário base atualizado do localStorage:', novoSalarioBase);
        }
      }
      
      if (considerarFeriasTemp !== null) {
        const novoFlag = considerarFeriasTemp === 'true';
        if (novoFlag !== considerarFeriasLive) {
          setConsiderarFeriasLive(novoFlag);
          console.log('🔄 EncargosModal: considerarFerias atualizado do localStorage:', novoFlag);
          // Forçar re-render para recalcular encargos
          setForceUpdate(prev => prev + 1);
        }
      }
    };

    // Verificar imediatamente
    checkSalarioBase();

    // Verificar a cada 500ms
    const interval = setInterval(checkSalarioBase, 500);

    return () => clearInterval(interval);
  }, [salarioBaseLive]);

  // Ouvir mudança direta da flag de férias
  useEffect(() => {
    const handler = (e: any) => {
      const novo = Boolean(e?.detail);
      setConsiderarFeriasLive(novo);
      console.log('🔔 EncargosModal: considerarFerias alterado externamente para', novo);
    };
    // @ts-ignore
    window.addEventListener('msp:considerarFeriasChanged', handler);
    return () => {
      // @ts-ignore
      window.removeEventListener('msp:considerarFeriasChanged', handler);
    };
  }, []);

  // Forçar re-render quando a planilha mudar (para atualizar baseCalculo)
  useEffect(() => {
    // Este effect força o re-render quando a planilha muda
    // O useMemo do encargosCalculados já depende de baseCalculo
    console.log(`🔄 EncargosModal: Recalculando encargos - Base: R$ ${baseCalculo.toFixed(2)}`);
  }, [planilha?.salarioBase, planilha?.remuneracaoEstrategica, planilha?.sobreAvisoHoras, planilha?.horasExtrasHoras, planilha?.adicionalNoturnoHoras, baseCalculo]);

  // Calcular encargos seguindo a estrutura da planilha exemplo
  const encargosCalculados = useMemo(() => {
    if (baseCalculo === 0) {
      return {
        sesiSescTerceiros: 0,
        seguroAcidente: SEGURO_ACIDENTE_FIXO,
        fgtsSalario: 0,
        ferias: 0,
        avisoPrevio: 0,
        adicionalAvisoPrevio: 0,
        proporcFeriasAviso: 0,
        decimoTerceiro: 0,
        proporcDecimoAviso: 0,
        fgtsProvisoes: 0,
        encargosProvisoes: 0,
        multaFgts: 0,
        coberturaFerias: 0,
        inssPatronal: 0,
        totalEncargos: 0,
        percentualTotal: 0
      };
    }

    // Base para encargos alinhada ao card: salário + sobre aviso + horas extras + adicional noturno
    const baseEncargos = salarioBase + sobreAviso + horasExtras + adicionalNoturno;

    // 2.2 - SESI/SESC/Terceiros/Fat. Prev. (percentual editável sobre a base de encargos)
    const percentualSesiSesc = encargosData.terceiros || 7.0;
    const sesiSescTerceiros = baseEncargos * (percentualSesiSesc / 100);

    // 2.3 - Seguro Acidente (valor editável)
    const seguroAcidente = encargosData.seguroAcidente || SEGURO_ACIDENTE_FIXO;

    // 2.4 - FGTS sobre a base (percentual editável sobre a base de encargos)
    const percentualFgts = encargosData.fgts || 8.0;
    const fgtsSalario = baseEncargos * (percentualFgts / 100);

    // 2.5 - Férias (base/3)/12 - fixo
    const ferias = (baseEncargos / 3) / 12;

    // 2.6 - Aviso Prévio (base/12 - fixo)
    const avisoPrevio = baseEncargos / 12;

    // 2.6.1 - Adicional sobre aviso prévio (aviso prévio/10 - fixo)
    const adicionalAvisoPrevio = avisoPrevio / 10;

    // 2.6.2 - Proporc Férias s/ Aviso Prévio (aviso prévio/12 - fixo)
    const proporcFeriasAviso = avisoPrevio / 12;

    // 2.7 - 13º Salário (base/12 - fixo)
    const decimoTerceiro = baseEncargos / 12;

    // 2.7.1 - Proporc 13º Salário s/ Aviso Prévio (aviso prévio/12 - fixo)
    const proporcDecimoAviso = avisoPrevio / 12;

    // 2.8 - FGTS sobre provisões (2.5 + 2.6 + 2.6.1 + 2.6.2 + 2.7) * 0.08 - fixo
    const fgtsProvisoes = (ferias + avisoPrevio + adicionalAvisoPrevio + proporcFeriasAviso + decimoTerceiro) * 0.08;

    // 2.9 - Encargos (terceiros) sobre provisões (2.5 + 2.6 + 2.6.1 + 2.7) * 0.07 - fixo
    const encargosProvisoes = (ferias + avisoPrevio + adicionalAvisoPrevio + decimoTerceiro) * 0.07;

    // 2.9 - Indenização Adicional (Multa FGTS) - condicional
    // SE(12>3;((FGTS sobre salário+ FGTS sobre provisões )*0,5);0)
    // Assumindo que 12 se refere à duração do projeto em meses
    const duracaoProjetoMeses = 12; // Pode ser ajustado conforme necessário
    const multaFgts = duracaoProjetoMeses > 3 ? (fgtsSalario + fgtsProvisoes) * 0.5 : 0;

    // 2.12 - Cobertura de férias: considerar quando habilitado na planilha (sempre em tempo real)
    const coberturaFerias = considerarFeriasLive ? ((baseEncargos + (baseEncargos * 0.4489)) / 12) : 0;
    
    console.log('🏖️ EncargosModal: Cobertura de férias - considerarFeriasLive:', considerarFeriasLive, 'valor:', coberturaFerias);

    // 2.14 - INSS patronal (20,00% sobre a base de encargos)
    const inssPatronal = baseEncargos * 0.20;

    // Total
    const totalEncargos = sesiSescTerceiros + seguroAcidente + fgtsSalario + ferias + 
                         avisoPrevio + adicionalAvisoPrevio + proporcFeriasAviso + 
                         decimoTerceiro + proporcDecimoAviso + fgtsProvisoes + 
                         encargosProvisoes + multaFgts + coberturaFerias + inssPatronal;

    const percentualTotal = baseEncargos > 0 ? (totalEncargos / baseEncargos) * 100 : 0;

    // Debug: Log dos cálculos detalhados
    console.log('🧮 EncargosModal: Cálculos detalhados:', {
      salarioBase: salarioBase,
      sesiSescTerceiros: sesiSescTerceiros,
      seguroAcidente: seguroAcidente,
      fgtsSalario: fgtsSalario,
      ferias: ferias,
      avisoPrevio: avisoPrevio,
      adicionalAvisoPrevio: adicionalAvisoPrevio,
      proporcFeriasAviso: proporcFeriasAviso,
      decimoTerceiro: decimoTerceiro,
      proporcDecimoAviso: proporcDecimoAviso,
      fgtsProvisoes: fgtsProvisoes,
      encargosProvisoes: encargosProvisoes,
      multaFgts: multaFgts,
      coberturaFerias: coberturaFerias,
      inssPatronal: inssPatronal,
      totalEncargos: totalEncargos,
      percentualTotal: percentualTotal
    });

    return {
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
      totalEncargos,
      percentualTotal
    };
  }, [baseCalculo, salarioBase, salarioBaseLive, considerarFeriasLive, encargosData, forceUpdate]);

  const handleInputChange = (field: keyof EncargosDetalhados, value: number) => {
    setEncargosData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSalvar = () => {
    if (!planilhaKey || !planilha) {
      toast({
        title: "Erro",
        description: "Dados da planilha não encontrados.",
        variant: "destructive"
      });
      return;
    }

    // Salvar apenas os parâmetros configuráveis (percentuais editáveis)
    const encargosParametros: EncargosDetalhados = {
      ...encargosData,
      // NÃO salvar totalEncargos - será sempre calculado em tempo real
    };

    const planilhaAtualizada: PlanilhaInterna = {
      ...planilha,
      encargos: encargosParametros,
      ultimaAtualizacao: new Date().toISOString()
    };

    console.log(`💼 EncargosModal: Salvando parâmetros de encargos (cálculo automático ativado)`);
    
    onSalvar(planilhaKey, planilhaAtualizada);
    
    toast({
      title: "✅ Parâmetros salvos com sucesso",
      description: `Encargos serão calculados automaticamente: ${formatCurrency(encargosCalculados.totalEncargos)} (${encargosCalculados.percentualTotal.toFixed(2)}%)`,
    });
    
    onClose();
  };

  const handleFechar = () => {
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Configuração de Encargos Trabalhistas
          </DialogTitle>
          <DialogDescription>
            Configure os percentuais de encargos e visualize as provisões calculadas automaticamente
          </DialogDescription>
        </DialogHeader>

        {/* Informações da Base de Cálculo */}
        <Card className="bg-gradient-accent border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <Info className="h-4 w-4" />
              Base de Cálculo dos Encargos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Salário Base</p>
                <Badge variant="outline" className="text-sm px-2 py-1">
                  {formatCurrency(salarioBase)}
                </Badge>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Sobre Aviso</p>
                <Badge variant="outline" className="text-sm px-2 py-1">
                  {formatCurrency(sobreAviso)}
                </Badge>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Horas Extras</p>
                <Badge variant="outline" className="text-sm px-2 py-1">
                  {formatCurrency(horasExtras)}
                </Badge>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Adicional Noturno</p>
                <Badge variant="outline" className="text-sm px-2 py-1">
                  {formatCurrency(adicionalNoturno)}
                </Badge>
              </div>
            </div>
            <Separator className="my-4" />
            <div className="flex justify-center">
                <Button 
                  onClick={atualizarValoresAutomaticamente}
                  variant="outline" 
                  size="sm"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Atualizar Valores
                </Button>
            </div>
          </CardContent>
        </Card>

        {/* Detalhamento dos Encargos seguindo a estrutura da planilha */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              2 - ENCARGOS (Detalhamento Conforme Especificação)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">2.2 - SESI/SESC/Terceiros/Fat. Prev.</span>
                <div className="flex items-center gap-4">
                  <Badge variant="outline">{formatCurrency(encargosCalculados.sesiSescTerceiros)}</Badge>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={encargosData.terceiros || 7.0}
                      onChange={(e) => handleInputChange('terceiros', parseFloat(e.target.value) || 0)}
                      className="w-16 h-6 text-xs text-center"
                      step="0.1"
                      min="0"
                      max="100"
                    />
                    <span className="text-xs text-muted-foreground">%</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">2.3 - Seguro Acidente</span>
                <div className="flex items-center gap-4">
                  <Badge variant="outline">{formatCurrency(encargosCalculados.seguroAcidente)}</Badge>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">R$</span>
                    <Input
                      type="number"
                      value={encargosData.seguroAcidente || SEGURO_ACIDENTE_FIXO}
                      onChange={(e) => handleInputChange('seguroAcidente', parseFloat(e.target.value) || 0)}
                      className="w-20 h-6 text-xs text-center"
                      step="0.01"
                      min="0"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">2.4 - FGTS sobre salário</span>
                <div className="flex items-center gap-4">
                  <Badge variant="outline">{formatCurrency(encargosCalculados.fgtsSalario)}</Badge>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={encargosData.fgts || 8.0}
                      onChange={(e) => handleInputChange('fgts', parseFloat(e.target.value) || 0)}
                      className="w-16 h-6 text-xs text-center"
                      step="0.1"
                      min="0"
                      max="100"
                    />
                    <span className="text-xs text-muted-foreground">%</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">2.5 - Férias</span>
                <div className="flex items-center gap-4">
                  <Badge variant="outline">{formatCurrency(encargosCalculados.ferias)}</Badge>
                  <Badge variant="secondary">(salário/3)/12</Badge>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">2.6 - Aviso Prévio</span>
                <div className="flex items-center gap-4">
                  <Badge variant="outline">{formatCurrency(encargosCalculados.avisoPrevio)}</Badge>
                  <Badge variant="secondary">salário/12</Badge>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 border-b pl-4">
                <span className="font-medium">2.6.1 - Adicional sobre aviso prévio</span>
                <div className="flex items-center gap-4">
                  <Badge variant="outline">{formatCurrency(encargosCalculados.adicionalAvisoPrevio)}</Badge>
                  <Badge variant="secondary">aviso prévio/10</Badge>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 border-b pl-4">
                <span className="font-medium">2.6.2 - Proporc Férias s/ Aviso Prévio</span>
                <div className="flex items-center gap-4">
                  <Badge variant="outline">{formatCurrency(encargosCalculados.proporcFeriasAviso)}</Badge>
                  <Badge variant="secondary">aviso prévio/12</Badge>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">2.7 - 13º Salário</span>
                <div className="flex items-center gap-4">
                  <Badge variant="outline">{formatCurrency(encargosCalculados.decimoTerceiro)}</Badge>
                  <Badge variant="secondary">salário/12</Badge>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 border-b pl-4">
                <span className="font-medium">2.7.1 - Proporc 13º Salário s/ Aviso Prévio</span>
                <div className="flex items-center gap-4">
                  <Badge variant="outline">{formatCurrency(encargosCalculados.proporcDecimoAviso)}</Badge>
                  <Badge variant="secondary">aviso prévio/12</Badge>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">2.8 - FGTS sobre provisões (2.5, 2.6, 2.6.1, 2.6.2 e 2.7)</span>
                <div className="flex items-center gap-4">
                  <Badge variant="outline">{formatCurrency(encargosCalculados.fgtsProvisoes)}</Badge>
                  <Badge variant="secondary">(2.5+2.6+2.6.1+2.6.2+2.7)*8%</Badge>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">2.9 - Encargos (terceiros) sobre provisões</span>
                <div className="flex items-center gap-4">
                  <Badge variant="outline">{formatCurrency(encargosCalculados.encargosProvisoes)}</Badge>
                  <Badge variant="secondary">(2.5+2.6+2.6.1+2.7)*7%</Badge>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">2.9 - Indenização Adicional (Multa FGTS)</span>
                <div className="flex items-center gap-4">
                  <Badge variant="outline">{formatCurrency(encargosCalculados.multaFgts)}</Badge>
                  <Badge variant="secondary">SE(12&gt;3;(FGTS sal.+prov.)*50%;0)</Badge>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">2.12 - Cobertura de férias</span>
                <div className="flex items-center gap-4">
                  <Badge variant="outline">{formatCurrency(encargosCalculados.coberturaFerias)}</Badge>
                  <Badge variant="secondary">0,00%</Badge>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">2.14 - INSS patronal</span>
                <div className="flex items-center gap-4">
                  <Badge variant="outline" className="bg-warning text-warning-foreground">
                    {formatCurrency(encargosCalculados.inssPatronal)}
                  </Badge>
                  <Badge variant="secondary">20,00%</Badge>
                </div>
              </div>

            </div>
          </CardContent>
        </Card>

        {/* Card de Resumo/Totais */}
        <Card className="border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Calculator className="h-5 w-5 text-primary" />
              Resumo dos Encargos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Detalhamento da Soma */}
            <div className="bg-white/70 dark:bg-gray-800/70 p-4 rounded-lg space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">2.2 - SESI/SESC/Terceiros</span>
                <span className="font-medium">{formatCurrency(encargosCalculados.sesiSescTerceiros)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">2.3 - Seguro Acidente</span>
                <span className="font-medium">{formatCurrency(encargosCalculados.seguroAcidente)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">2.4 - FGTS sobre salário</span>
                <span className="font-medium">{formatCurrency(encargosCalculados.fgtsSalario)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">2.5 - Férias</span>
                <span className="font-medium">{formatCurrency(encargosCalculados.ferias)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">2.6 - Aviso Prévio</span>
                <span className="font-medium">{formatCurrency(encargosCalculados.avisoPrevio)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">2.6.1 - Adicional aviso prévio</span>
                <span className="font-medium">{formatCurrency(encargosCalculados.adicionalAvisoPrevio)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">2.6.2 - Proporc Férias Aviso</span>
                <span className="font-medium">{formatCurrency(encargosCalculados.proporcFeriasAviso)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">2.7 - 13º Salário</span>
                <span className="font-medium">{formatCurrency(encargosCalculados.decimoTerceiro)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">2.7.1 - Proporc 13º Aviso</span>
                <span className="font-medium">{formatCurrency(encargosCalculados.proporcDecimoAviso)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">2.8 - FGTS sobre provisões</span>
                <span className="font-medium">{formatCurrency(encargosCalculados.fgtsProvisoes)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">2.9 - Encargos sobre provisões</span>
                <span className="font-medium">{formatCurrency(encargosCalculados.encargosProvisoes)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">2.9 - Multa FGTS</span>
                <span className="font-medium">{formatCurrency(encargosCalculados.multaFgts)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">2.12 - Cobertura de férias</span>
                <span className="font-medium">{formatCurrency(encargosCalculados.coberturaFerias)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">2.14 - INSS patronal</span>
                <span className="font-medium">{formatCurrency(encargosCalculados.inssPatronal)}</span>
              </div>
              
              <Separator className="my-2" />
              
              {/* Total */}
              <div className="flex justify-between items-center pt-2">
                <span className="font-bold text-primary text-base">TOTAL GERAL</span>
                <Badge className="bg-primary text-primary-foreground text-lg px-4 py-2">
                {formatCurrency(encargosCalculados.totalEncargos)}
              </Badge>
              </div>
            </div>

            {/* Resumo em Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Percentual */}
              <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-lg text-center">
                <p className="text-sm text-muted-foreground mb-2">Percentual Total</p>
                <Badge variant="outline" className="text-xl px-6 py-3 border-2 border-primary">
                  {encargosCalculados.percentualTotal.toFixed(2)}%
                </Badge>
              </div>

              {/* Base de Cálculo */}
              <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-lg text-center">
                <p className="text-sm text-muted-foreground mb-2">Base de Cálculo</p>
                <Badge variant="secondary" className="text-xl px-6 py-3">
                  {formatCurrency(salarioBase + sobreAviso + horasExtras + adicionalNoturno)}
                </Badge>
              </div>
            </div>

            {/* Informação adicional */}
            <div className="p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg">
              <p className="text-sm text-blue-800 dark:text-blue-200 text-center">
                ℹ️ Este valor será utilizado automaticamente nos cálculos da planilha
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Botões de Ação */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Button variant="outline" onClick={handleFechar}>
            <X className="mr-2 h-4 w-4" />
            Cancelar
          </Button>
          
          <Button onClick={handleSalvar} className="bg-gradient-primary">
            <Save className="mr-2 h-4 w-4" />
            Salvar Encargos
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};