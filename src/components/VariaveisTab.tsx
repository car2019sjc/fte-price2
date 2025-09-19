// MSP-FTE Professional Variáveis Tab Component

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  Settings, 
  Calendar, 
  DollarSign, 
  Receipt, 
  Save,
  RotateCcw,
  Clock,
  MapPin
} from 'lucide-react';
import { VariaveisGlobais } from '../types';
import { useToast } from '../hooks/use-toast';
import { STORAGE_KEY } from '../data/initialData';
import { unifiedStorage } from '../data/storage';

interface VariaveisTabProps {
  variaveisGlobais: VariaveisGlobais;
  onSalvarVariaveis: (variaveis: VariaveisGlobais) => void;
}

export const VariaveisTab: React.FC<VariaveisTabProps> = ({
  variaveisGlobais,
  onSalvarVariaveis
}) => {
  const [formData, setFormData] = useState<VariaveisGlobais>(variaveisGlobais);
  const [hasChanges, setHasChanges] = useState(false);
  const { toast } = useToast();

  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  const normalizeNumber = (raw: any): number => {
    if (typeof raw === 'number') return isNaN(raw) ? 0 : raw;
    if (typeof raw === 'string') {
      const normalized = raw.replace(',', '.');
      const parsed = parseFloat(normalized);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  };

  const handleInputChange = (field: keyof VariaveisGlobais, value: any) => {
    const parsed = typeof value === 'string' ? normalizeNumber(value) : value;
    setFormData(prev => ({
      ...prev,
      [field]: parsed
    }));
    setHasChanges(true);
  };

  const handleTributoChange = (campo: string, valor: number | string) => {
    const parsed = typeof valor === 'string' ? normalizeNumber(valor) : valor;
    setFormData(prev => ({
      ...prev,
      tributos: {
        ...prev.tributos!,
        [campo]: parsed
      }
    }));
    setHasChanges(true);
  };

  const handleSave = () => {
    onSalvarVariaveis(formData);
    setHasChanges(false);
    toast({
      title: "Variáveis salvas com sucesso",
      description: "As configurações globais foram atualizadas.",
    });
  };

  const handleReset = () => {
    setFormData(variaveisGlobais);
    setHasChanges(false);
  };

  const handleRestoreDefaults = () => {
    const defaults: VariaveisGlobais = {
      projetoDuracaoMeses: formData.projetoDuracaoMeses || 12,
      projetoInicioMes: formData.projetoInicioMes || 1,
      valeRefeicao: 560,
      valeTransporte: 220,
      assistenciaMedica: 174.5,
      ixer: 80,
      tributos: {
        iss: 2.00,
        cofins: 5.40,
        pis: 0.00,
        contribuicaoSocial: 0.00,
        irpj: 3.45,
        adicionalIrpj: 0.00,
        inss: 15.75
      }
    };
    setFormData(defaults);
    setHasChanges(true);
    toast({
      title: 'Padrões restaurados',
      description: 'Valores padrão de benefícios aplicados (VR 560, VT 220, AM 174,50, IXER 80).'
    });
  };

  const meses = [
    { value: 1, label: 'Janeiro' },
    { value: 2, label: 'Fevereiro' },
    { value: 3, label: 'Março' },
    { value: 4, label: 'Abril' },
    { value: 5, label: 'Maio' },
    { value: 6, label: 'Junho' },
    { value: 7, label: 'Julho' },
    { value: 8, label: 'Agosto' },
    { value: 9, label: 'Setembro' },
    { value: 10, label: 'Outubro' },
    { value: 11, label: 'Novembro' },
    { value: 12, label: 'Dezembro' }
  ];

  const totalTributos = formData.tributos ? Object.values(formData.tributos).reduce((a, b) => a + b, 0) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="heading-lg">Variáveis Globais</h2>
          <p className="text-muted-foreground">
            Configure parâmetros globais do projeto e benefícios padrão
          </p>
        </div>
        
        <div className="flex gap-2">
          {hasChanges && (
            <Button 
              variant="outline"
              onClick={handleReset}
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Desfazer
            </Button>
          )}
          
          <Button 
            onClick={handleSave}
            disabled={!hasChanges}
            className="bg-gradient-primary hover:opacity-90 transition-professional shadow-elevated"
          >
            <Save className="mr-2 h-4 w-4" />
            Salvar Alterações
          </Button>

          <Button 
            type="button"
            variant="outline"
            onClick={handleRestoreDefaults}
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Restaurar padrões
          </Button>

          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              if (confirm('Deseja limpar todos os dados do aplicativo (localStorage)?')) {
                try {
                  unifiedStorage.clear();
                  window.location.reload();
                } catch {}
              }
            }}
          >
            Limpar dados do app
          </Button>

          {/* Botões de backup por empresa agora estão no header */}
        </div>
      </div>

      {/* Status Badge */}
      {hasChanges && (
        <Badge className="bg-warning text-warning-foreground">
          <Clock className="mr-1 h-3 w-3" />
          Alterações pendentes
        </Badge>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Configurações do Projeto */}
        <Card className="shadow-professional">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Configurações do Projeto
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="duracao">Duração do Projeto (meses)</Label>
                <Input
                  id="duracao"
                  type="number"
                  min="1"
                  max="60"
                  value={formData.projetoDuracaoMeses}
                  onChange={(e) => handleInputChange('projetoDuracaoMeses', parseInt(e.target.value) || 1)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="inicio">Mês de Início</Label>
                <select
                  id="inicio"
                  className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
                  value={formData.projetoInicioMes}
                  onChange={(e) => handleInputChange('projetoInicioMes', parseInt(e.target.value))}
                >
                  {meses.map(mes => (
                    <option key={mes.value} value={mes.value}>
                      {mes.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-muted/50 p-3 rounded-lg">
              <p className="text-sm text-muted-foreground">
                <MapPin className="inline h-3 w-3 mr-1" />
                Projeto de {formData.projetoDuracaoMeses} meses iniciando em{' '}
                {meses.find(m => m.value === formData.projetoInicioMes)?.label}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Benefícios Globais */}
        <Card className="shadow-professional">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-success" />
              Benefícios Globais Padrão
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <Label htmlFor="valeRefeicao">Vale Refeição</Label>
                <Input
                  id="valeRefeicao"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0,00"
                  value={formData.valeRefeicao || ''}
                  onChange={(e) => handleInputChange('valeRefeicao', e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="valeTransporte">Vale Transporte</Label>
                <Input
                  id="valeTransporte"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0,00"
                  value={formData.valeTransporte || ''}
                  onChange={(e) => handleInputChange('valeTransporte', e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="assistenciaMedica">Assistência Médica</Label>
                <Input
                  id="assistenciaMedica"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0,00"
                  value={formData.assistenciaMedica || ''}
                  onChange={(e) => handleInputChange('assistenciaMedica', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ixer">Isenção de IR (IXER)</Label>
                <Input
                  id="ixer"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0,00"
                  value={formData.ixer || ''}
                  onChange={(e) => handleInputChange('ixer', e.target.value)}
                />
              </div>
            </div>

            <div className="bg-success/10 p-3 rounded-lg">
              <p className="text-sm text-success">
                Total mensal por funcionário: {formatCurrency([
                  formData.valeRefeicao,
                  formData.valeTransporte,
                  formData.assistenciaMedica,
                  formData.ixer
                ].map((v) => Number(v) || 0).reduce((a, b) => a + b, 0))}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Tributos */}
        <Card className="shadow-professional lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5 text-destructive" />
              Tributos e Impostos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="iss">ISS (%)</Label>
                <Input
                  id="iss"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={formData.tributos?.iss || ''}
                  onChange={(e) => handleTributoChange('iss', e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="cofins">COFINS (%)</Label>
                <Input
                  id="cofins"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={formData.tributos?.cofins || ''}
                  onChange={(e) => handleTributoChange('cofins', e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="pis">PIS (%)</Label>
                <Input
                  id="pis"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={formData.tributos?.pis || ''}
                  onChange={(e) => handleTributoChange('pis', e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="contribuicaoSocial">Contrib. Social (%)</Label>
                <Input
                  id="contribuicaoSocial"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={formData.tributos?.contribuicaoSocial || ''}
                  onChange={(e) => handleTributoChange('contribuicaoSocial', e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="irpj">IRPJ (%)</Label>
                <Input
                  id="irpj"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={formData.tributos?.irpj || ''}
                  onChange={(e) => handleTributoChange('irpj', e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="adicionalIrpj">Adicional IRPJ (%)</Label>
                <Input
                  id="adicionalIrpj"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={formData.tributos?.adicionalIrpj || ''}
                  onChange={(e) => handleTributoChange('adicionalIrpj', e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="inss">INSS (%)</Label>
                <Input
                  id="inss"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={formData.tributos?.inss || ''}
                  onChange={(e) => handleTributoChange('inss', e.target.value)}
                />
              </div>

              <div className="flex items-end">
                <div className="bg-destructive/10 p-4 rounded-lg w-full">
                  <div className="text-center">
                    <p className="text-lg font-bold text-destructive">
                      {totalTributos.toFixed(2)}%
                    </p>
                    <p className="text-sm font-medium text-destructive/80">
                      Total de Tributos
                    </p>
                    <div className="mt-2">
                      <Badge className="bg-success text-success-foreground text-xs">
                        ✓ Aplicado automaticamente
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      em todas as planilhas
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};