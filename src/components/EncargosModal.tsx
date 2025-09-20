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
  Info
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

  // Base de cálculo: salário base + remuneração estratégica + sobre aviso + horas extras + adicional noturno
  const salarioBase = planilha?.salarioBase || 0;
  const remuneracaoEstrategica = planilha?.remuneracaoEstrategica || 0;
  const sobreAviso = planilha?.sobreAvisoHoras ? (salarioBase / 220) * 0.30 * (planilha.sobreAvisoHoras || 0) : 0;
  const horasExtras = planilha?.horasExtrasHoras && planilha?.horasExtrasFator ? 
    (salarioBase / 220) * (1 + (planilha.horasExtrasFator / 100)) * (planilha.horasExtrasHoras || 0) : 0;
  const adicionalNoturno = planilha?.adicionalNoturnoHoras && planilha?.adicionalNoturnoDias && planilha?.adicionalNoturnoPercentual ?
    (salarioBase / 220) * (planilha.adicionalNoturnoPercentual / 100) * (planilha.adicionalNoturnoDias * planilha.adicionalNoturnoHoras) : 0;
  
  const baseCalculo = salarioBase + remuneracaoEstrategica + sobreAviso + horasExtras + adicionalNoturno;

  // Debug: Log quando a planilha mudar
  useEffect(() => {
    if (planilha && open) {
      console.log(`🔍 EncargosModal: Planilha recebida - Salário: R$ ${salarioBase.toFixed(2)}, Rem. Estratégica: R$ ${remuneracaoEstrategica.toFixed(2)}, Base: R$ ${baseCalculo.toFixed(2)}`);
    }
  }, [planilha, salarioBase, remuneracaoEstrategica, baseCalculo, open]);

  // Inicializar dados dos encargos
  useEffect(() => {
    if (planilha?.encargos && open) {
      setEncargosData({
        ...encargosData,
        ...planilha.encargos
      });
    }
  }, [planilha, open]);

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

    // 2.2 - SESI/SESC/Terceiros/Fat. Prev. (percentual editável sobre salário base)
    const percentualSesiSesc = encargosData.sesiSescTerceiros || 7.0;
    const sesiSescTerceiros = salarioBase * (percentualSesiSesc / 100);

    // 2.3 - Seguro Acidente (valor editável)
    const seguroAcidente = encargosData.seguroAcidente || SEGURO_ACIDENTE_FIXO;

    // 2.4 - FGTS sobre salário (percentual editável sobre salário base)
    const percentualFgts = encargosData.fgtsSalario || 8.0;
    const fgtsSalario = salarioBase * (percentualFgts / 100);

    // 2.5 - Férias ((salário/3)/12 - fixo)
    const ferias = (salarioBase / 3) / 12;

    // 2.6 - Aviso Prévio (salário/12 - fixo)
    const avisoPrevio = salarioBase / 12;

    // 2.6.1 - Adicional sobre aviso prévio (aviso prévio/10 - fixo)
    const adicionalAvisoPrevio = avisoPrevio / 10;

    // 2.6.2 - Proporc Férias s/ Aviso Prévio (aviso prévio/12 - fixo)
    const proporcFeriasAviso = avisoPrevio / 12;

    // 2.7 - 13º Salário (salário/12 - fixo)
    const decimoTerceiro = salarioBase / 12;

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

    // 2.12 - Cobertura de férias (0,00%)
    const coberturaFerias = 0;

    // 2.14 - INSS patronal (20,00% sobre salário base)
    const inssPatronal = salarioBase * 0.20;

    // Total
    const totalEncargos = sesiSescTerceiros + seguroAcidente + fgtsSalario + ferias + 
                         avisoPrevio + adicionalAvisoPrevio + proporcFeriasAviso + 
                         decimoTerceiro + proporcDecimoAviso + fgtsProvisoes + 
                         encargosProvisoes + multaFgts + coberturaFerias + inssPatronal;

    const percentualTotal = baseCalculo > 0 ? (totalEncargos / baseCalculo) * 100 : 0;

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
  }, [baseCalculo, salarioBase, encargosData]);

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

    // Preparar objeto de encargos com total calculado
    const encargosCompletos: EncargosDetalhados = {
      ...encargosData,
      totalEncargos: encargosCalculados.totalEncargos
    };

    const planilhaAtualizada: PlanilhaInterna = {
      ...planilha,
      encargos: encargosCompletos,
      ultimaAtualizacao: new Date().toISOString()
    };

    console.log(`💼 EncargosModal: Salvando encargos - Total: R$ ${encargosCalculados.totalEncargos.toFixed(2)}`);
    
    onSalvar(planilhaKey, planilhaAtualizada);
    
    toast({
      title: "✅ Encargos salvos com sucesso",
      description: `Total de encargos: ${formatCurrency(encargosCalculados.totalEncargos)} (${encargosCalculados.percentualTotal.toFixed(2)}%)`,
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Base Total para Encargos</p>
                <Badge className="bg-primary text-primary-foreground text-lg px-4 py-2">
                  {formatCurrency(baseCalculo)}
                </Badge>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Total Encargos ({encargosCalculados.percentualTotal.toFixed(2)}%)</p>
                <Badge className="bg-success text-success-foreground text-lg px-4 py-2">
                  {formatCurrency(encargosCalculados.totalEncargos)}
                </Badge>
              </div>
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
                      value={encargosData.sesiSescTerceiros || 7.0}
                      onChange={(e) => handleInputChange('sesiSescTerceiros', parseFloat(e.target.value) || 0)}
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
                      value={encargosData.fgtsSalario || 8.0}
                      onChange={(e) => handleInputChange('fgtsSalario', parseFloat(e.target.value) || 0)}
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

              <Separator className="my-4" />

              {/* Total Final */}
              <div className="bg-primary/5 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-primary">Total Encargos</span>
                  <div className="flex items-center gap-4">
                    <Badge className="bg-primary text-primary-foreground text-lg px-6 py-2">
                      {formatCurrency(encargosCalculados.totalEncargos)}
                    </Badge>
                    <Badge variant="outline" className="text-lg px-4 py-2">
                      {encargosCalculados.percentualTotal.toFixed(2)}%
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Resumo Final */}
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-primary">Total Geral de Encargos</h3>
                <p className="text-sm text-muted-foreground">
                  Será utilizado prioritariamente nos cálculos da planilha
                </p>
              </div>
              <Badge className="bg-primary text-primary-foreground text-xl px-6 py-3">
                {formatCurrency(encargosCalculados.totalEncargos)}
              </Badge>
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