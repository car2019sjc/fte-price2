// MSP-FTE Timeline Modal - Gestão de Despesas Mensais

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, DollarSign, TrendingUp, TrendingDown, Calculator } from 'lucide-react';
import { DespesaMensal } from '../types';

interface TimelineModalProps {
  aberto: boolean;
  onClose: () => void;
  valorContrato: number;
  custoTotal: number;
  onSalvarDespesas: (despesas: DespesaMensal[]) => void;
  despesasExistentes?: DespesaMensal[];
}

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export function TimelineModal({ 
  aberto, 
  onClose, 
  valorContrato, 
  custoTotal,
  onSalvarDespesas,
  despesasExistentes = []
}: TimelineModalProps) {
  const [despesas, setDespesas] = useState<DespesaMensal[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [totalDespesas, setTotalDespesas] = useState(0);
  const [diferenca, setDiferenca] = useState(0);
  const [margem, setMargem] = useState(0);
  const [valoresTexto, setValoresTexto] = useState<Record<number, string>>({});

  // Atualizar despesas quando o modal abrir
  useEffect(() => {
    console.log('🔧 TimelineModal: useEffect aberto mudou para:', aberto);
    if (aberto) {
      console.log('🔧 TimelineModal: Atualizando despesas...', { despesasExistentes });
      if (despesasExistentes && despesasExistentes.length > 0) {
        console.log('🔧 TimelineModal: Usando despesas existentes');
        setDespesas(despesasExistentes);
      } else {
        // Se não há despesas existentes, inicializar com estrutura vazia
        console.log('🔧 TimelineModal: Inicializando com estrutura vazia');
        setDespesas(MESES.map((nome, index) => ({
          mes: index + 1,
          nome,
          valor: 0
        })));
      }
      setIsInitialized(true);
    } else {
      console.log('🔧 TimelineModal: Modal fechado, resetando isInitialized');
      setIsInitialized(false);
    }
  }, [aberto]);

  // Persistir dados automaticamente quando o usuário digita
  // TEMPORARIAMENTE DESABILITADO PARA TESTE
  // useEffect(() => {
  //   if (despesas.length > 0 && aberto && isInitialized) {
  //     // Salvar automaticamente após 1 segundo de inatividade
  //     const timeoutId = setTimeout(() => {
  //       console.log('💾 TimelineModal: Salvando dados automaticamente...', despesas);
  //       onSalvarDespesas(despesas);
  //     }, 1000);

  //     return () => clearTimeout(timeoutId);
  //   }
  // }, [despesas, aberto, isInitialized, onSalvarDespesas]);

  // Calcular totais quando despesas mudam
  useEffect(() => {
    console.log('🔧 TimelineModal: Recalculando totais...', { despesas });
    const total = despesas.reduce((acc, despesa) => acc + despesa.valor, 0);
    setTotalDespesas(total);
    
    const dif = valorContrato - total;
    setDiferenca(dif);
    
    const margemCalculada = valorContrato > 0 ? (dif / valorContrato) * 100 : 0;
    setMargem(margemCalculada);
    
    console.log('🔧 TimelineModal: Totais calculados:', { total, dif, margemCalculada });
  }, [despesas, valorContrato]);

  // Sincronizar os textos quando as despesas mudarem (ex.: ao abrir modal ou restaurar)
  useEffect(() => {
    const mapa: Record<number, string> = {};
    despesas.forEach(d => {
      mapa[d.mes] = d.valor > 0
        ? d.valor.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })
        : '';
    });
    setValoresTexto(mapa);
  }, [despesas]);

  const formatarMoeda = (valor: string): string => {
    // Remove tudo que não é dígito
    const apenasNumeros = valor.replace(/\D/g, '');
    
    if (apenasNumeros === '') return '';
    
    // Converte para número e divide por 100 para ter centavos
    const numero = parseInt(apenasNumeros) / 100;
    
    // Formata como moeda brasileira
    return numero.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const handleDespesaChange = (mes: number, valor: string) => {
    // Formatar o valor em tempo real
    const formatado = formatarMoeda(valor);
    setValoresTexto(prev => ({ ...prev, [mes]: formatado }));

    if (formatado === '') {
      setDespesas(prev => prev.map(d => d.mes === mes ? { ...d, valor: 0 } : d));
      return;
    }

    // Converter valor formatado para número
    const apenasNumeros = valor.replace(/\D/g, '');
    const numerico = parseInt(apenasNumeros) / 100;
    setDespesas(prev => prev.map(d => d.mes === mes ? { ...d, valor: numerico } : d));
  };

  const handleDespesaBlur = (mes: number) => {
    const d = despesas.find(x => x.mes === mes);
    const formatado = d && d.valor > 0
      ? d.valor.toLocaleString('pt-BR', {
          style: 'currency',
          currency: 'BRL',
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })
      : '';
    setValoresTexto(prev => ({ ...prev, [mes]: formatado }));
  };

  const handleSalvar = () => {
    console.log('💾 TimelineModal: Salvando despesas manualmente:', despesas);
    onSalvarDespesas(despesas);
    onClose();
  };

  const handleLimpar = () => {
    const despesasZeradas = despesas.map(d => ({ ...d, valor: 0 }));
    setDespesas(despesasZeradas);
  };

  const getStatusColor = (valor: number) => {
    if (valor === 0) return 'bg-gray-100 text-gray-600';
    if (valor < valorContrato / 12) return 'bg-green-100 text-green-700';
    if (valor < valorContrato / 6) return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
  };

  const getStatusIcon = (valor: number) => {
    if (valor === 0) return <Calculator className="h-4 w-4" />;
    if (valor < valorContrato / 12) return <TrendingUp className="h-4 w-4" />;
    if (valor < valorContrato / 6) return <TrendingDown className="h-4 w-4" />;
    return <TrendingDown className="h-4 w-4" />;
  };

  console.log('🔧 TimelineModal: Renderizando com despesas:', despesas);

  return (
    <Dialog open={aberto} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Timeline de Despesas Mensais
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Cards de Resumo */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Valor do Contrato
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  R$ {valorContrato.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Despesas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  R$ {totalDespesas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Diferença
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${diferenca >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  R$ {diferenca.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Margem
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${margem >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {margem.toFixed(1)}%
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Timeline de Despesas */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Despesas por Mês</h3>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleLimpar}>
                  Limpar Tudo
                </Button>
                <Button size="sm" onClick={handleSalvar}>
                  Salvar Despesas
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {despesas.map((despesa) => (
                <Card key={despesa.mes} className="relative">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">
                        {despesa.nome}
                      </CardTitle>
                      <Badge className={getStatusColor(despesa.valor)}>
                        {getStatusIcon(despesa.valor)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Label htmlFor={`despesa-${despesa.mes}`}>
                        Valor (R$)
                      </Label>
                      <Input
                        id={`despesa-${despesa.mes}`}
                        type="text"
                        inputMode="decimal"
                        value={valoresTexto[despesa.mes] ?? ''}
                        onChange={(e) => handleDespesaChange(despesa.mes, e.target.value)}
                        onBlur={() => handleDespesaBlur(despesa.mes)}
                        placeholder="0,00"
                        className="text-right text-yellow-600 font-semibold"
                      />
                      {despesa.valor > 0 && (
                        <div className="text-xs text-muted-foreground">
                          Média mensal: R$ {(valorContrato / 12).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Gráfico de Barras Simples */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Visualização das Despesas</h3>
            <div className="space-y-2">
              {despesas.map((despesa) => {
                const percentual = valorContrato > 0 ? (despesa.valor / valorContrato) * 100 : 0;
                const corBarra = percentual === 0 ? 'bg-gray-200' : 
                                percentual < 8.33 ? 'bg-green-400' : 
                                percentual < 16.67 ? 'bg-yellow-400' : 'bg-red-400';
                
                return (
                  <div key={despesa.mes} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{despesa.nome}</span>
                      <span className="text-muted-foreground">
                        R$ {despesa.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} 
                        ({percentual.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${corBarra}`}
                        style={{ width: `${Math.min(percentual * 6, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Ações */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button onClick={handleSalvar}>
              <DollarSign className="h-4 w-4 mr-2" />
              Salvar Timeline
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
