import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  BarChart3,
  X,
  Trash2
} from 'lucide-react';
import { FaturamentoMensal } from '../types';

interface FaturamentoModalProps {
  aberto: boolean;
  onClose: () => void;
  onSalvarFaturamento: (faturamento: FaturamentoMensal[]) => void;
  faturamentoExistentes: FaturamentoMensal[];
}

const FaturamentoModal: React.FC<FaturamentoModalProps> = ({
  aberto,
  onClose,
  onSalvarFaturamento,
  faturamentoExistentes
}) => {
  const [faturamento, setFaturamento] = useState<FaturamentoMensal[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  const meses = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  useEffect(() => {
    console.log('🔧 FaturamentoModal: useEffect aberto mudou para:', aberto);
    if (aberto) {
      // Inicializar com dados existentes ou criar estrutura vazia
      const faturamentoInicial = faturamentoExistentes.length > 0 
        ? faturamentoExistentes 
        : meses.map((nome, index) => ({
            mes: index + 1,
            nome,
            valor: 0
          }));
      
      console.log('🔧 FaturamentoModal: Inicializando com dados:', faturamentoInicial);
      setFaturamento(faturamentoInicial);
      setIsInitialized(true);
    } else {
      console.log('🔧 FaturamentoModal: Modal fechado, resetando isInitialized');
      setIsInitialized(false);
    }
  }, [aberto]);

  // Persistir dados automaticamente quando o usuário digita
  // TEMPORARIAMENTE DESABILITADO PARA TESTE
  // useEffect(() => {
  //   if (faturamento.length > 0 && aberto && isInitialized) {
  //     // Salvar automaticamente após 3 segundos de inatividade (aumentado para dar mais tempo)
  //     const timeoutId = setTimeout(() => {
  //       console.log('💾 FaturamentoModal: Salvando dados automaticamente...', faturamento);
  //       onSalvarFaturamento(faturamento);
  //     }, 3000);

  //     return () => clearTimeout(timeoutId);
  //   }
  // }, [faturamento, aberto, isInitialized, onSalvarFaturamento]);

  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  const handleFaturamentoChange = (mes: number, valorInput: string) => {
    console.log('handleFaturamentoChange:', mes, valorInput); // Debug
    
    // Limpar e parsear o valor numérico
    const cleanedValue = valorInput.replace(/\./g, '').replace(',', '.');
    const valorNumerico = parseFloat(cleanedValue) || 0;
    
    console.log('Valor numérico calculado:', valorNumerico); // Debug

    setFaturamento(prev => {
      const novo = prev.map(f => (f.mes === mes ? { ...f, valor: valorNumerico } : f));
      console.log('Novo faturamento:', novo); // Debug
      return novo;
    });
  };

  const handleBlur = (mes: number, valorInput: string) => {
    console.log('handleBlur:', mes, valorInput); // Debug
    
    const cleanedValue = valorInput.replace(/\./g, '').replace(',', '.');
    const valorNumerico = parseFloat(cleanedValue) || 0;
    
    console.log('Valor final no blur:', valorNumerico); // Debug
    
    setFaturamento(prev => {
      const novo = prev.map(f => (f.mes === mes ? { ...f, valor: valorNumerico } : f));
      console.log('Faturamento atualizado no blur:', novo); // Debug
      return novo;
    });
  };

  const handleLimparTudo = () => {
    const faturamentoZerado = meses.map((nome, index) => ({
      mes: index + 1,
      nome,
      valor: 0
    }));
    setFaturamento(faturamentoZerado);
  };

  const handleSalvar = () => {
    console.log('💾 FaturamentoModal: Salvando faturamento manualmente:', faturamento); // Debug
    onSalvarFaturamento(faturamento);
    onClose();
  };

  const totalFaturamento = faturamento.reduce((total, f) => total + f.valor, 0);
  const mesesComFaturamento = faturamento.filter(f => f.valor > 0).length;
  const valorMedio = mesesComFaturamento > 0 ? totalFaturamento / mesesComFaturamento : 0;

  return (
    <Dialog open={aberto} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" />
            Gerenciar Faturamento Mensal
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Resumo */}
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Resumo do Faturamento
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{formatCurrency(totalFaturamento)}</p>
                  <p className="text-sm text-muted-foreground">Total Faturamento</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{mesesComFaturamento}</p>
                  <p className="text-sm text-muted-foreground">Meses com Faturamento</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{formatCurrency(valorMedio)}</p>
                  <p className="text-sm text-muted-foreground">Valor Médio/Mês</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Inputs por Mês */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {faturamento.map((faturamentoItem) => (
              <Card key={faturamentoItem.mes} className="border border-border/50">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium">{faturamentoItem.nome}</CardTitle>
                    {faturamentoItem.valor > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        {formatCurrency(faturamentoItem.valor)}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-2">
                    <Label htmlFor={`faturamento-${faturamentoItem.mes}`} className="text-xs">
                      Valor do Faturamento
                    </Label>
                    <Input
                      id={`faturamento-${faturamentoItem.mes}`}
                      type="text"
                      inputMode="decimal"
                      defaultValue={faturamentoItem.valor > 0 ? faturamentoItem.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : ''}
                      onChange={(e) => handleFaturamentoChange(faturamentoItem.mes, e.target.value)}
                      onBlur={(e) => handleBlur(faturamentoItem.mes, e.target.value)}
                      placeholder="0,00"
                      className="text-right"
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Gráfico Simples */}
          {totalFaturamento > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Distribuição do Faturamento
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {faturamento
                    .filter(f => f.valor > 0)
                    .sort((a, b) => b.valor - a.valor)
                    .map((faturamentoItem) => {
                      const percentual = (faturamentoItem.valor / totalFaturamento) * 100;
                      return (
                        <div key={faturamentoItem.mes} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium">{faturamentoItem.nome}</span>
                            <span className="text-muted-foreground">
                              {formatCurrency(faturamentoItem.valor)} ({percentual.toFixed(1)}%)
                            </span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full transition-all duration-300"
                              style={{ width: `${percentual}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Botões de Ação */}
          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={handleLimparTudo}
              className="flex items-center gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Limpar Tudo
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button onClick={handleSalvar} className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Salvar Faturamento
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FaturamentoModal;