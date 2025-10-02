import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Download, 
  Upload, 
  Database, 
  AlertTriangle,
  CheckCircle,
  X
} from 'lucide-react';
import { useToast } from '../hooks/use-toast';

interface BackupModalProps {
  open: boolean;
  onClose: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  open,
  onClose
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const { toast } = useToast();

  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  const generateBackup = () => {
    setIsGenerating(true);
    
    try {
      // Coletar todos os dados do localStorage (incluindo dados unificados e individuais)
      const backupData = {
        // Dados principais (unifiedStorage)
        appData: localStorage.getItem('msp-fte-data'),
        
        // Dados individuais (compatibilidade)
        empresas: localStorage.getItem('msp_empresas'),
        variaveisGlobais: localStorage.getItem('msp_variaveis_globais'),
        custosCalculados: localStorage.getItem('msp_custos_calculados'),
        versaoCalculos: localStorage.getItem('msp_versao_calculos'),
        mesReferencia: localStorage.getItem('msp_mes_referencia'),
        
        // Dados temporários
        salarioBaseTemp: localStorage.getItem('msp_temp_salario_base'),
        considerarFeriasTemp: localStorage.getItem('msp_temp_considerar_ferias'),
        
        // Configurações do usuário
        theme: localStorage.getItem('msp-fte-theme'),
        
        // Metadados do backup
        timestamp: new Date().toISOString(),
        versao: '2.0.0',
        schemaVersion: 2
      };

      // Criar arquivo de backup
      const dataStr = JSON.stringify(backupData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      
      // Gerar nome do arquivo com timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const fileName = `msp-backup-${timestamp}.json`;
      
      // Download do arquivo
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      // Calcular estatísticas do backup
      const stats = {
        empresas: backupData.empresas ? JSON.parse(backupData.empresas || '[]').length : 0,
        temAppData: !!backupData.appData,
        temTheme: !!backupData.theme,
        temDadosTemp: !!(backupData.salarioBaseTemp || backupData.considerarFeriasTemp),
        tamanhoTotal: Math.round(dataStr.length / 1024) // KB
      };

      toast({
        title: "✅ Backup gerado com sucesso!",
        description: `Arquivo ${fileName} (${stats.tamanhoTotal}KB) - ${stats.empresas} empresa(s), dados unificados: ${stats.temAppData ? 'Sim' : 'Não'}`,
        variant: "default"
      });

    } catch (error) {
      console.error('Erro ao gerar backup:', error);
      toast({
        title: "❌ Erro ao gerar backup",
        description: "Ocorreu um erro ao gerar o backup. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsRestoring(true);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const backupData = JSON.parse(e.target?.result as string);
        
        // Validar estrutura do backup (suporta versões antigas e novas)
        const isOldFormat = backupData.empresas || backupData.variaveisGlobais;
        const isNewFormat = backupData.appData || backupData.schemaVersion >= 2;
        
        if (!isOldFormat && !isNewFormat) {
          throw new Error('Arquivo de backup inválido - formato não reconhecido');
        }

        // Restaurar dados principais (novo formato)
        if (backupData.appData) {
          localStorage.setItem('msp-fte-data', backupData.appData);
        }
        
        // Restaurar dados individuais (compatibilidade com formato antigo)
        if (backupData.empresas) localStorage.setItem('msp_empresas', backupData.empresas);
        if (backupData.variaveisGlobais) localStorage.setItem('msp_variaveis_globais', backupData.variaveisGlobais);
        if (backupData.custosCalculados) localStorage.setItem('msp_custos_calculados', backupData.custosCalculados);
        if (backupData.versaoCalculos) localStorage.setItem('msp_versao_calculos', backupData.versaoCalculos);
        if (backupData.mesReferencia) localStorage.setItem('msp_mes_referencia', backupData.mesReferencia);
        
        // Restaurar dados temporários
        if (backupData.salarioBaseTemp) localStorage.setItem('msp_temp_salario_base', backupData.salarioBaseTemp);
        if (backupData.considerarFeriasTemp) localStorage.setItem('msp_temp_considerar_ferias', backupData.considerarFeriasTemp);
        
        // Restaurar configurações do usuário
        if (backupData.theme) localStorage.setItem('msp-fte-theme', backupData.theme);

        // Calcular estatísticas do restore
        const restoreStats = {
          temAppData: !!backupData.appData,
          temEmpresasIndividuais: !!backupData.empresas,
          temTheme: !!backupData.theme,
          temDadosTemp: !!(backupData.salarioBaseTemp || backupData.considerarFeriasTemp),
          versao: backupData.versao || 'desconhecida',
          schema: backupData.schemaVersion || 1
        };

        toast({
          title: "✅ Backup restaurado com sucesso!",
          description: `Versão ${restoreStats.versao} (schema ${restoreStats.schema}) - Dados: ${restoreStats.temAppData ? 'Unificados' : 'Individuais'}. Recarregando...`,
          variant: "default"
        });

        // Recarregar a página para aplicar as mudanças
        setTimeout(() => {
          window.location.reload();
        }, 2000);

      } catch (error) {
        console.error('Erro ao restaurar backup:', error);
        toast({
          title: "❌ Erro ao restaurar backup",
          description: "O arquivo de backup é inválido ou corrompido.",
          variant: "destructive"
        });
      } finally {
        setIsRestoring(false);
      }
    };
    
    reader.readAsText(file);
  };

  const getDataSize = () => {
    let totalSize = 0;
    for (let key in localStorage) {
      if (key.startsWith('msp_')) {
        totalSize += localStorage.getItem(key)?.length || 0;
      }
    }
    return (totalSize / 1024).toFixed(2) + ' KB';
  };

  const getDataCount = () => {
    let count = 0;
    for (let key in localStorage) {
      if (key.startsWith('msp_')) {
        count++;
      }
    }
    return count;
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Database className="h-5 w-5 text-primary" />
            Backup e Restauração de Dados
          </DialogTitle>
          <DialogDescription>
            Gerencie seus dados com segurança. Gere backups regulares para não perder informações importantes.
          </DialogDescription>
        </DialogHeader>

        {/* Status dos Dados */}
        <Card className="bg-gradient-accent border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <CheckCircle className="h-4 w-4" />
              Status dos Dados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Dados Armazenados</p>
                <Badge variant="outline" className="text-sm px-2 py-1">
                  {getDataCount()} itens
                </Badge>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Tamanho Total</p>
                <Badge variant="outline" className="text-sm px-2 py-1">
                  {getDataSize()}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Aviso Importante */}
        <Card className="bg-destructive/10 border-destructive/20">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
              <div>
                <h4 className="font-medium text-destructive">⚠️ ATENÇÃO CRÍTICA</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  <strong>OBRIGATÓRIO:</strong> Sempre gere um <strong>BACKUP GLOBAL</strong> antes de:
                </p>
                <ul className="text-sm text-muted-foreground mt-2 ml-4 list-disc">
                  <li>Fechar o navegador</li>
                  <li>Recarregar a página</li>
                  <li>Acessar o app em outro dispositivo</li>
                  <li>Fazer qualquer atualização do sistema</li>
                </ul>
                <p className="text-sm text-destructive font-medium mt-2">
                  Os dados são armazenados localmente e SERÃO PERDIDOS se não houver backup!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Ações de Backup */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Gerar Backup
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Baixe um arquivo com todos os seus dados para backup seguro.
              </p>
              <Button 
                onClick={generateBackup}
                disabled={isGenerating}
                className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground"
              >
                <Download className="mr-2 h-4 w-4" />
                {isGenerating ? 'Gerando Backup Global...' : '🚨 BAIXAR BACKUP GLOBAL'}
              </Button>
              <p className="text-xs text-destructive font-medium mt-2 text-center">
                ⚠️ OBRIGATÓRIO antes de sair do app!
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Restaurar Backup
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Carregue um arquivo de backup para restaurar seus dados.
              </p>
              <div className="space-y-2">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  disabled={isRestoring}
                  className="w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                />
                {isRestoring && (
                  <p className="text-sm text-muted-foreground">Restaurando backup...</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Separator />

        {/* Botões de Ação */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <Button variant="outline" onClick={onClose}>
            <X className="mr-2 h-4 w-4" />
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
