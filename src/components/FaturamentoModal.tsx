import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  BarChart3,
  X,
  Trash2,
  Calculator,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Clock,
  Minus
} from 'lucide-react';
import { FaturamentoMensal } from '../types';
import { gerarSufixoAno } from '../utils/dateUtils';

interface FaturamentoModalProps {
  aberto: boolean;
  onClose: () => void;
  onSalvarFaturamento: (faturamento: FaturamentoMensal[]) => void;
  faturamentoExistentes?: FaturamentoMensal[];
  planilhasInternas?: Record<string, any>;
  valorVendaPorMes?: Record<number, number>; // ✨ NOVO: Valores de venda calculados por mês
}

const FaturamentoModal: React.FC<FaturamentoModalProps> = ({
  aberto,
  onClose,
  onSalvarFaturamento,
  faturamentoExistentes,
  planilhasInternas,
  valorVendaPorMes // ✨ NOVO
}) => {
  const [faturamento, setFaturamento] = useState<FaturamentoMensal[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [valoresTexto, setValoresTexto] = useState<Record<number, string>>({});
  const [mesesProtegidos, setMesesProtegidos] = useState<Record<number, boolean>>({});

  const meses = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  const formatarMoeda = (valor: string): string => {
    // Remove tudo que não é dígito
    const apenasNumeros = valor.replace(/\D/g, '');
    
    if (apenasNumeros === '') return '';
    
    // Converte para número (centavos)
    const numero = parseInt(apenasNumeros);
    
    // Converte centavos para reais
    const reais = numero / 100;
    
    // Formata como moeda brasileira
    return reais.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const parseCurrency = (value: string): number => {
    if (!value) return 0;
    // Remove formatação e converte para número
    const apenasNumeros = value.replace(/\D/g, '');
    if (apenasNumeros === '') return 0;
    
    // Converte centavos para reais
    const numero = parseInt(apenasNumeros) / 100;
    return Math.round(numero * 100) / 100; // Arredondar para 2 casas decimais
  };

  // Inicialização baseada no período do projeto (igual ao TimelineModal)
  useEffect(() => {
    console.log('🔧 FaturamentoModal: useEffect aberto mudou para:', aberto);
    if (aberto) {
      // ✅ DEBUG: Verificar planilhas internas
      console.log('🔍 FaturamentoModal: planilhasInternas recebidas:', planilhasInternas);
      
      // ✅ VERIFICAÇÃO PRÉVIA: Se não há planilhas internas, não processar
      if (!planilhasInternas || Object.keys(planilhasInternas).length === 0) {
        console.log('🚫 FaturamentoModal: Nenhuma planilha interna encontrada - não exibindo faturamento');
        setFaturamento([]);
      setIsInitialized(true);
        return;
      }
      
      const planilhasAtivas = Object.values(planilhasInternas || {});
      console.log('🔍 FaturamentoModal: Total planilhas encontradas:', planilhasAtivas.length);
      
      // Debug: verificar cada planilha
      planilhasAtivas.forEach((p, index) => {
        console.log(`📋 Planilha ${index + 1}:`, {
          nome: p.nome,
          projetoDuracaoMeses: p.projetoDuracaoMeses,
          projetoInicioMes: p.projetoInicioMes
        });
      });
      
      const planilhaComPeriodo = planilhasAtivas.find(p => 
        p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
        p.projetoInicioMes && p.projetoInicioMes > 0
      );
      
      if (!planilhaComPeriodo) {
        console.log('⚠️ FaturamentoModal: Nenhuma planilha com período definido encontrada');
        console.log('📊 FaturamentoModal: Planilhas disponíveis:', planilhasAtivas.map(p => ({ 
          nome: p.nome, 
          duracao: p.projetoDuracaoMeses, 
          inicio: p.projetoInicioMes 
        })));
        setFaturamento([]);
        setIsInitialized(true);
        return;
      }
      
      const duracaoProjeto = planilhaComPeriodo.projetoDuracaoMeses;
      const inicioProjeto = planilhaComPeriodo.projetoInicioMes;
      
      console.log(`💰 FaturamentoModal: Configurando para período completo: início=${inicioProjeto}, duração=${duracaoProjeto} meses`);

      const anoInicioProjeto = planilhaComPeriodo.projetoInicioAno || new Date().getFullYear();
      const novoFaturamento: FaturamentoMensal[] = [];
      
      // Criar entradas para todos os meses do período do projeto (pode ultrapassar 12 meses)
      for (let i = 0; i < duracaoProjeto; i++) {
        const mesAbsoluto = inicioProjeto + i;
        const mes = ((mesAbsoluto - 1) % 12) + 1; // Mapear para 1-12
        const nome = meses[mes - 1];
        
        // Calcular ano real baseado no ano de início da planilha
        const anoReal = anoInicioProjeto + Math.floor((mesAbsoluto - 1) / 12);
        const sufixoAno = gerarSufixoAno(mesAbsoluto);
        
        // Verificar se este mês já passou (realizado) ou é futuro (previsto)
        const hoje = new Date();
        const mesAtual = hoje.getMonth() + 1;
        const anoAtual = hoje.getFullYear();
        const mesEhRealizado = (anoReal < anoAtual) || (anoReal === anoAtual && mes <= mesAtual);
        
        // Buscar faturamento existente usando identificação única
        const faturamentoExistente = (faturamentoExistentes || []).find(f => 
          f && (
            (f.mesAbsoluto === mesAbsoluto) || 
            (f.mes === mes && f.ano === anoReal) ||
            (f.mes === mes && !f.ano && mesEhRealizado) // Compatibilidade com dados antigos apenas para meses realizados
          )
        );
        
        // ✅ CORRIGIDO: Permitir valores previstos, mas evitar replicação incorreta de valores reais
        let valorInicial = 0;
        if (faturamentoExistente) {
          if (mesEhRealizado) {
            // Mês realizado: usar valor existente (real)
            valorInicial = faturamentoExistente.valor;
          } else if (faturamentoExistente.mesAbsoluto === mesAbsoluto || faturamentoExistente.ano === anoReal) {
            // Mês futuro com identificação única correta: usar valor previsto
            valorInicial = faturamentoExistente.valor;
          }
          // Se não tem identificação única e é futuro, manter 0 (evita replicação incorreta)
        }
        
        console.log(`💰 FaturamentoModal: Criando mês ${mesEhRealizado ? 'REALIZADO' : 'PREVISTO'} ${i + 1}/${duracaoProjeto}: ${mes} (${nome}) - absoluto: ${mesAbsoluto}, ano: ${anoReal}, valor: R$ ${valorInicial}`);
        
        novoFaturamento.push({
          mes,
          nome: `${nome} ${anoReal}${sufixoAno}`, // Indicar mês, ano real e ano do projeto
          valor: valorInicial,
          observacoes: faturamentoExistente?.observacoes || '',
          ano: anoReal,
          mesAbsoluto: mesAbsoluto
        });
      }

      setFaturamento(novoFaturamento);
      setIsInitialized(true);
      
      console.log(`💰 FaturamentoModal: Inicializado com ${novoFaturamento.length} meses de faturamento`);
    }
  }, [aberto, faturamentoExistentes, planilhasInternas]);

  // Sincronizar os textos quando o faturamento mudar
  useEffect(() => {
    const mapaValores: Record<number, string> = {};
    
    faturamento.forEach(f => {
      const chave = f.mesAbsoluto || f.mes;
      mapaValores[chave] = f.valor > 0 
        ? f.valor.toLocaleString('pt-BR', { 
            style: 'currency', 
            currency: 'BRL',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          }) 
        : '';
    });
    
    setValoresTexto(mapaValores);
  }, [faturamento]);

  const handleValorChange = (mesAbsoluto: number, valor: string) => {
    // Formatar o valor em tempo real
    const formatado = formatarMoeda(valor);
    setValoresTexto(prev => ({ ...prev, [mesAbsoluto]: formatado }));

    if (formatado === '') {
      setFaturamento(prev => 
        prev.map(f => (f.mesAbsoluto || f.mes) === mesAbsoluto ? { ...f, valor: 0 } : f)
      );
      return;
    }

    // Converter valor formatado para número
    const novoValor = parseCurrency(valor);
    setFaturamento(prev => 
      prev.map(f => (f.mesAbsoluto || f.mes) === mesAbsoluto ? { ...f, valor: novoValor } : f)
    );
    
    const faturamentoItem = faturamento.find(f => (f.mesAbsoluto || f.mes) === mesAbsoluto);
    console.log(`💰 FaturamentoModal: Usuário informou valor para mês ${faturamentoItem?.mes}/${faturamentoItem?.ano}: R$ ${novoValor.toFixed(2)}`);
  };

  const handleFaturamentoBlur = (mesAbsoluto: number) => {
    const f = faturamento.find(x => (x.mesAbsoluto || x.mes) === mesAbsoluto);
    const formatado = f && f.valor > 0
      ? f.valor.toLocaleString('pt-BR', {
          style: 'currency',
          currency: 'BRL',
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })
      : '';
    setValoresTexto(prev => ({ ...prev, [mesAbsoluto]: formatado }));
  };

  const handleObservacoesChange = (mesAbsoluto: number, observacoes: string) => {
    setFaturamento(prev => 
      prev.map(f => (f.mesAbsoluto || f.mes) === mesAbsoluto ? { ...f, observacoes } : f)
    );
  };

  const handleToggleProtecao = (mesAbsoluto: number) => {
    const isProtegido = !mesesProtegidos[mesAbsoluto];
    
    setMesesProtegidos(prev => ({
      ...prev,
      [mesAbsoluto]: !prev[mesAbsoluto]
    }));
    
    const faturamentoItem = faturamento.find(f => (f.mesAbsoluto || f.mes) === mesAbsoluto);
    console.log(`🔒 FaturamentoModal: ${isProtegido ? 'Protegendo' : 'Desprotegendo'} mês ${faturamentoItem?.mes}/${faturamentoItem?.ano} (mesAbsoluto ${mesAbsoluto})`);
    
    // Se está desprotegendo, atualizar automaticamente com valor calculado
    if (!isProtegido && valorVendaPorMes && faturamentoItem) {
      const valorCalculado = valorVendaPorMes[faturamentoItem.mes] || 0;
      console.log(`🔄 FaturamentoModal: Desprotegendo mês ${faturamentoItem.mes}/${faturamentoItem.ano} - Atualizando para valor calculado: R$ ${valorCalculado.toFixed(2)}`);
      
      setFaturamento(prev => 
        prev.map(f => (f.mesAbsoluto || f.mes) === mesAbsoluto 
          ? { 
              ...f, 
              valor: valorCalculado,
              observacoes: f.observacoes || `Previsto - Gerado automaticamente`
            } 
          : f
        )
      );
      
      // Atualizar também o texto formatado
      const formatado = valorCalculado > 0
        ? valorCalculado.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })
        : '';
      setValoresTexto(prev => ({ ...prev, [mesAbsoluto]: formatado }));
    }
  };

  const handleSalvar = () => {
    onSalvarFaturamento(faturamento);
    onClose();
  };

  const handleLimparTudo = () => {
    setFaturamento(prev => 
      prev.map(f => {
        const mesAbsoluto = f.mesAbsoluto || f.mes;
        
        // Se está protegido, não limpar
        if (mesesProtegidos[mesAbsoluto]) {
          console.log(`🔒 FaturamentoModal: Mês ${f.mes}/${f.ano} (mesAbsoluto ${mesAbsoluto}) - PROTEGIDO, mantendo valor: R$ ${f.valor.toFixed(2)}`);
          return f;
        }
        
        // Limpar apenas meses não protegidos
        console.log(`🧹 FaturamentoModal: Limpando mês ${f.mes}/${f.ano} (mesAbsoluto ${mesAbsoluto})`);
        return { ...f, valor: 0, observacoes: '' };
      })
    );
  };

  // ✨ NOVO: Preencher automaticamente com valores de venda calculados (não sobrescreve valores manuais)
  const handlePreencherAutomatico = () => {
    if (!valorVendaPorMes) {
      console.log('⚠️ FaturamentoModal: valorVendaPorMes não disponível');
      return;
    }

    const hoje = new Date();
    const anoAtual = hoje.getFullYear();
    const mesAtual = hoje.getMonth() + 1;

    console.log(`🤖 FaturamentoModal: Preenchendo automaticamente - Data atual: ${mesAtual}/${anoAtual}`);
    console.log(`📊 FaturamentoModal: valorVendaPorMes recebido:`, valorVendaPorMes);

    setFaturamento(prev => 
      prev.map(f => {
        const mesAbsoluto = f.mesAbsoluto || f.mes;
        
        // Se está protegido, não sobrescrever
        if (mesesProtegidos[mesAbsoluto]) {
          console.log(`🔒 Mês ${f.mes}/${f.ano} (mesAbsoluto ${mesAbsoluto}) - PROTEGIDO, mantendo valor: R$ ${f.valor.toFixed(2)}`);
          return f;
        }
        
        // Se já tem valor manual (> 0), não sobrescrever
        if (f.valor > 0) {
          console.log(`⏭️ Mês ${f.mes}/${f.ano} (mesAbsoluto ${mesAbsoluto}) - Mantendo valor manual: R$ ${f.valor.toFixed(2)}`);
          return f;
        }

        // ✅ CORRIGIDO: Pegar valor de venda calculado para este mês (já soma TODAS as planilhas)
        const valorVenda = valorVendaPorMes[f.mes] || 0;
        console.log(`📊 FaturamentoModal: Mês ${f.mes} - Valor de Venda (TODAS as planilhas): R$ ${valorVenda.toFixed(2)}`);
        
        // ✅ NOVO: Sempre marcar como "Previsto" quando gerado automaticamente
        // Só vira "Real" quando o usuário editar manualmente
        const observacaoAuto = `Previsto - Gerado automaticamente`;
        
        console.log(`🤖 Mês ${f.mes}/${f.ano} (${f.nome}) - Preenchendo: R$ ${valorVenda.toFixed(2)} [Previsto - Auto]`);

        return {
          ...f,
          valor: valorVenda,
          observacoes: f.observacoes || observacaoAuto // Manter observação existente se houver
        };
      })
    );

    console.log(`✅ FaturamentoModal: Preenchimento automático concluído!`);
  };

  // ✨ NOVO: Forçar recálculo de TODOS os valores (incluindo os já preenchidos)
  const handleForcarRecalculo = () => {
    if (!valorVendaPorMes) {
      console.log('⚠️ FaturamentoModal: valorVendaPorMes não disponível');
      return;
    }

    console.log(`🔄 FaturamentoModal: FORÇANDO recálculo de TODOS os valores`);
    console.log(`📊 FaturamentoModal: valorVendaPorMes:`, valorVendaPorMes);

    setFaturamento(prev => 
      prev.map(f => {
        const mesAbsoluto = f.mesAbsoluto || f.mes;
        
        // Se está protegido, não recalcular
        if (mesesProtegidos[mesAbsoluto]) {
          console.log(`🔒 Mês ${f.mes}/${f.ano} (mesAbsoluto ${mesAbsoluto}) - PROTEGIDO, mantendo valor: R$ ${f.valor.toFixed(2)}`);
          return f;
        }
        
        // ✅ FORÇAR recálculo independente de ter valor ou não
        const valorVenda = valorVendaPorMes[f.mes] || 0;
        
        const observacaoAuto = `Previsto - Gerado automaticamente (Recalculado)`;
        
        console.log(`🔄 Mês ${f.mes}/${f.ano} (${f.nome}) - FORÇANDO recálculo: R$ ${valorVenda.toFixed(2)} (antes: R$ ${f.valor.toFixed(2)})`);

        return {
          ...f,
          valor: valorVenda,
          observacoes: observacaoAuto // Sobrescrever observação para marcar como recalculado
        };
      })
    );

    console.log(`✅ FaturamentoModal: Recálculo forçado concluído!`);
  };

  const calcularResumo = () => {
    const totalFaturamento = faturamento.reduce((acc, f) => acc + (f.valor || 0), 0);
    const mesesComFaturamento = faturamento.filter(f => (f.valor || 0) > 0).length;
  const valorMedio = mesesComFaturamento > 0 ? totalFaturamento / mesesComFaturamento : 0;
    
    return { totalFaturamento, mesesComFaturamento, valorMedio };
  };

  const { totalFaturamento, mesesComFaturamento, valorMedio } = calcularResumo();
  const mesAtual = new Date().getMonth() + 1;

  // Status dos meses considerando a data de início do projeto
  const getStatusMes = (mes: number, faturamentoIndex?: number) => {
    // Obter informações do projeto para determinar o ano real do mês
    const planilhasAtivas = Object.values(planilhasInternas || {}).filter(p => 
      p.projetoDuracaoMeses && p.projetoDuracaoMeses > 0 && 
      p.projetoInicioMes && p.projetoInicioMes > 0
    );
    
    if (planilhasAtivas.length === 0) {
      // Fallback: lógica simples se não há planilhas
      const hoje = new Date();
      const mesAtual = hoje.getMonth() + 1;
      if (mes < mesAtual) return 'anterior';
      if (mes === mesAtual) return 'atual';
      return 'futuro';
    }
    
    const planilha = planilhasAtivas[0];
    const inicioProjetoMes = planilha.projetoInicioMes;
    const inicioProjetoAno = planilha.projetoInicioAno || new Date().getFullYear();
    
    // Se temos o índice do faturamento, usar para calcular o ano correto
    let anoRealDoMes = inicioProjetoAno;
    if (typeof faturamentoIndex === 'number') {
      const mesAbsoluto = inicioProjetoMes + faturamentoIndex;
      anoRealDoMes = inicioProjetoAno + Math.floor((mesAbsoluto - 1) / 12);
    } else {
      // Fallback: usar a primeira ocorrência do mês
      const duracaoProjeto = planilha.projetoDuracaoMeses;
      for (let i = 0; i < duracaoProjeto; i++) {
        const mesAbsoluto = inicioProjetoMes + i;
        const mesCalculado = ((mesAbsoluto - 1) % 12) + 1;
        
        if (mesCalculado === mes) {
          anoRealDoMes = inicioProjetoAno + Math.floor((mesAbsoluto - 1) / 12);
          break;
        }
      }
    }
    
    const hoje = new Date();
    const anoAtual = hoje.getFullYear();
    const mesAtual = hoje.getMonth() + 1;
    
    console.log(`🔍 FaturamentoModal: Analisando mês ${mes}, ano real: ${anoRealDoMes}, ano atual: ${anoAtual}, mês atual: ${mesAtual}`);
    
    // Comparar considerando ano e mês
    if (anoRealDoMes < anoAtual) return 'anterior';  // Ano passado = realizado
    if (anoRealDoMes === anoAtual && mes < mesAtual) return 'anterior';  // Mesmo ano, mês anterior = realizado
    if (anoRealDoMes === anoAtual && mes === mesAtual) return 'atual';   // Mesmo ano, mesmo mês = atual
    return 'futuro';  // Futuro = previsto
  };

  const getCorStatus = (mes: number, index?: number) => {
    const status = getStatusMes(mes, index);
    switch (status) {
      case 'anterior': return 'text-green-600'; // Verde para período realizado
      case 'atual': return 'text-amber-600'; // Amarelo para período atual
      case 'futuro': return 'text-blue-600'; // Azul para período previsto
      default: return 'text-muted-foreground';
    }
  };

  const getBadgeStatus = (mes: number, index?: number) => {
    const status = getStatusMes(mes, index);
    switch (status) {
      case 'anterior': return 'bg-green-100 text-green-800 border-green-300';
      case 'atual': return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'futuro': return 'bg-blue-100 text-blue-800 border-blue-300';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getIconeStatus = (mes: number, index?: number) => {
    const status = getStatusMes(mes, index);
    switch (status) {
      case 'anterior': return <CheckCircle className="h-3 w-3" />;
      case 'atual': return <AlertCircle className="h-3 w-3" />;
      case 'futuro': return <Clock className="h-3 w-3" />;
      default: return <Calendar className="h-3 w-3" />;
    }
  };

  if (!isInitialized) {
    return (
      <Dialog open={aberto} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <div className="flex items-center justify-center p-8">
            <RefreshCw className="h-8 w-8 animate-spin mr-3" />
            <span>Carregando timeline de faturamento...</span>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={aberto} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" />
            Timeline de Faturamento Mensal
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

          {/* Legenda de Cores */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground bg-muted/30 p-3 rounded-lg">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Período realizado do projeto</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
              <span>Período atual do projeto</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Período previsto do projeto</span>
            </div>
          </div>

          {/* Faturamento por Mês - IGUAL AO PADRÃO DO TIMELINE DE DESPESAS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Faturamento por Mês</h3>
              <div className="flex gap-2">
                <Button 
                  variant="default" 
                  size="sm" 
                  onClick={handleForcarRecalculo}
                  className="bg-green-600 hover:bg-green-700 text-white"
                  title="Recalcula TODOS os valores baseado no Valor de Venda de todas as planilhas"
                >
                  <Calculator className="h-4 w-4 mr-2" />
                  Recalcular Tudo
                </Button>
                <Button variant="outline" size="sm" onClick={handleLimparTudo}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Limpar Tudo
                </Button>
                <Button size="sm" onClick={handleSalvar}>
                  Salvar Faturamento
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {faturamento.map((fat, index) => {
                return (
                  <Card key={fat.mes} className="shadow-professional">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getIconeStatus(fat.mes, index)}
                          <CardTitle className="text-base">{fat.nome}</CardTitle>
                        </div>
                        <Badge className={`text-xs ${getBadgeStatus(fat.mes, index)}`}>
                          {getStatusMes(fat.mes, index) === 'anterior' ? 'Realizado' : 
                           getStatusMes(fat.mes, index) === 'atual' ? 'Em Andamento' : 'Previsto'}
                      </Badge>
                  </div>
                </CardHeader>
                    <CardContent className="space-y-4">
                  <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-medium">Valor (R$)</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              id={`protecao-${fat.mesAbsoluto || fat.mes}`}
                              checked={mesesProtegidos[fat.mesAbsoluto || fat.mes] || false}
                              onChange={() => handleToggleProtecao(fat.mesAbsoluto || fat.mes)}
                              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />
                            <label 
                              htmlFor={`protecao-${fat.mesAbsoluto || fat.mes}`}
                              className="text-xs text-muted-foreground cursor-pointer"
                            >
                              🔒 Proteger
                            </label>
                          </div>
                        </div>
                    <Input
                          type="text"
                          inputMode="decimal"
                      placeholder="R$ 0,00"
                          value={valoresTexto[fat.mesAbsoluto || fat.mes] ?? ''}
                          onChange={(e) => handleValorChange(fat.mesAbsoluto || fat.mes, e.target.value)}
                          onBlur={() => handleFaturamentoBlur(fat.mesAbsoluto || fat.mes)}
                          className={`text-lg font-semibold text-right ${getCorStatus(fat.mes, index)} ${mesesProtegidos[fat.mesAbsoluto || fat.mes] ? 'bg-blue-50 border-blue-300' : ''}`}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground">
                          Observações (opcional)
                        </label>
                        <Input
                          placeholder="Ex: Contrato XYZ, pagamento em 30 dias..."
                          value={fat.observacoes || ''}
                          onChange={(e) => handleObservacoesChange(fat.mesAbsoluto || fat.mes, e.target.value)}
                          className="text-sm italic text-blue-600"
                    />
                  </div>
                      {fat.valor > 0 && (
                        <div className={`text-xs p-2 rounded border ${mesesProtegidos[fat.mesAbsoluto || fat.mes] ? 'text-blue-700 bg-blue-50 border-blue-200' : 'text-muted-foreground bg-muted/50'}`}>
                          {mesesProtegidos[fat.mesAbsoluto || fat.mes] ? (
                            <>🔒 <strong>Protegido:</strong> {formatCurrency(fat.valor)}</>
                          ) : (
                            <>💰 Faturamento: {formatCurrency(fat.valor)}</>
                          )}
                        </div>
                      )}
                </CardContent>
              </Card>
                );
              })}
            </div>
          </div>

          {/* Dica de Uso */}
          <Card className="bg-blue-50/50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <TrendingUp className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium mb-1">💡 Dicas para o Faturamento:</p>
                  <ul className="space-y-1 text-xs">
                    <li>• Configure valores mensais baseados em contratos assinados ou negociações</li>
                    <li>• Use observações para identificar clientes, contratos ou condições especiais</li>
                    <li>• Valores podem variar mensalmente conforme a sazonalidade do negócio</li>
                    <li>• O faturamento considera todas as planilhas/FTEs da empresa</li>
                    <li>• <strong>🔒 Proteger:</strong> Marque para manter valores manuais. Desmarcar atualiza automaticamente</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Ações */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FaturamentoModal;