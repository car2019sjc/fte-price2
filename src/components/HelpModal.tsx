// Modal de Ajuda - MSP-FTE Professional
// Exibe atalhos de teclado e guia rápido

import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Keyboard, 
  Info, 
  BookOpen, 
  Zap,
  Mouse,
  FileText
} from 'lucide-react';

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ open, onClose }) => {
  const shortcuts = [
    { category: 'Navegação', items: [
      { keys: 'Ctrl+1', description: 'Ir para Planilhas' },
      { keys: 'Ctrl+2', description: 'Ir para Perfis' },
      { keys: 'Ctrl+3', description: 'Ir para Variáveis' },
      { keys: 'Ctrl+4', description: 'Ir para Resumo' },
      { keys: 'Ctrl+5', description: 'Ir para Global' },
    ]},
    { category: 'Ações Rápidas', items: [
      { keys: 'Ctrl+Shift+P', description: 'Nova Planilha' },
      { keys: 'Ctrl+Shift+N', description: 'Novo Perfil' },
      { keys: 'Ctrl+S', description: 'Salvar alterações' },
      { keys: 'Ctrl+K', description: 'Busca Global' },
      { keys: 'Ctrl+B', description: 'Abrir Backup' },
    ]},
    { category: 'Utilitários', items: [
      { keys: 'F1', description: 'Abrir Ajuda' },
      { keys: 'F5', description: 'Atualizar' },
      { keys: 'Ctrl+\\', description: 'Toggle Sidebar' },
      { keys: 'Esc', description: 'Fechar modal' },
    ]}
  ];

  const quickGuide = [
    {
      title: '1. Criar Planilha',
      description: 'Configure uma nova planilha com salário base, benefícios e margens.',
      icon: <FileText className="h-5 w-5 text-blue-600" />
    },
    {
      title: '2. Configurar Encargos',
      description: 'Detalhe os encargos trabalhistas para cálculo preciso.',
      icon: <FileText className="h-5 w-5 text-green-600" />
    },
    {
      title: '3. Criar Perfis',
      description: 'Vincule profissionais às planilhas e defina FTEs.',
      icon: <FileText className="h-5 w-5 text-purple-600" />
    },
    {
      title: '4. Analisar Custos',
      description: 'Visualize resumos, timelines e relatórios executivos.',
      icon: <FileText className="h-5 w-5 text-orange-600" />
    }
  ];

  const features = [
    {
      title: 'Cálculos em Tempo Real',
      description: 'Todos os valores são atualizados instantaneamente ao modificar dados.',
      icon: <Zap className="h-5 w-5 text-yellow-600" />
    },
    {
      title: 'Multi-empresa',
      description: 'Gerencie múltiplas empresas com dados independentes.',
      icon: <Info className="h-5 w-5 text-blue-600" />
    },
    {
      title: 'Backup Automático',
      description: 'Seus dados são salvos automaticamente no navegador.',
      icon: <Info className="h-5 w-5 text-green-600" />
    },
    {
      title: 'Projetos Multi-anuais',
      description: 'Suporte completo para projetos que se estendem por vários anos.',
      icon: <Info className="h-5 w-5 text-purple-600" />
    }
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <BookOpen className="h-6 w-6" />
            Central de Ajuda - MSP-FTE Professional
          </DialogTitle>
          <DialogDescription>
            Atalhos de teclado, guia rápido e funcionalidades principais
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="shortcuts" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="shortcuts" className="flex items-center gap-2">
              <Keyboard className="h-4 w-4" />
              Atalhos
            </TabsTrigger>
            <TabsTrigger value="guide" className="flex items-center gap-2">
              <Mouse className="h-4 w-4" />
              Guia Rápido
            </TabsTrigger>
            <TabsTrigger value="features" className="flex items-center gap-2">
              <Info className="h-4 w-4" />
              Funcionalidades
            </TabsTrigger>
          </TabsList>

          {/* Atalhos de Teclado */}
          <TabsContent value="shortcuts" className="space-y-4">
            {shortcuts.map((category, idx) => (
              <Card key={idx}>
                <CardHeader>
                  <CardTitle className="text-lg">{category.category}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {category.items.map((item, itemIdx) => (
                      <div key={itemIdx} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted/50">
                        <span className="text-sm">{item.description}</span>
                        <Badge variant="outline" className="font-mono">
                          {item.keys}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}

            <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                      Dica Profissional
                    </p>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      Use <Badge variant="outline" className="font-mono mx-1">Ctrl+K</Badge> para abrir a busca global e encontrar rapidamente qualquer planilha ou perfil.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Guia Rápido */}
          <TabsContent value="guide" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Como Usar o Sistema</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {quickGuide.map((step, idx) => (
                    <div key={idx}>
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1">
                          {step.icon}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm mb-1">{step.title}</h4>
                          <p className="text-sm text-muted-foreground">{step.description}</p>
                        </div>
                      </div>
                      {idx < quickGuide.length - 1 && <Separator className="my-4" />}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Fluxo de Trabalho Recomendado</CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-3 text-sm">
                  <li className="flex items-start gap-3">
                    <Badge variant="outline" className="flex-shrink-0">1</Badge>
                    <span>Configure as <strong>Variáveis Globais</strong> com benefícios e tributos padrão</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Badge variant="outline" className="flex-shrink-0">2</Badge>
                    <span>Crie <strong>Planilhas</strong> com configurações específicas por tipo de profissional</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Badge variant="outline" className="flex-shrink-0">3</Badge>
                    <span>Adicione <strong>Perfis</strong> vinculados às planilhas com quantidade de FTEs</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Badge variant="outline" className="flex-shrink-0">4</Badge>
                    <span>Visualize o <strong>Resumo</strong> com custos totais e timeline executiva</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Badge variant="outline" className="flex-shrink-0">5</Badge>
                    <span>Exporte <strong>Relatórios</strong> em Excel para análise detalhada</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Badge variant="outline" className="flex-shrink-0">6</Badge>
                    <span>Faça <strong>Backup</strong> regularmente dos seus dados</span>
                  </li>
                </ol>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Funcionalidades */}
          <TabsContent value="features" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Principais Funcionalidades</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {features.map((feature, idx) => (
                    <div key={idx} className="p-4 rounded-lg border bg-card">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1">
                          {feature.icon}
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm mb-1">{feature.title}</h4>
                          <p className="text-xs text-muted-foreground">{feature.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sistema de Cálculos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div>
                    <h4 className="font-semibold mb-2">Componentes do Custo:</h4>
                    <ul className="space-y-1 ml-4 list-disc text-muted-foreground">
                      <li>Salário Base + Remuneração Estratégica</li>
                      <li>Adicionais (Noturno, Horas Extras, Sobre Aviso)</li>
                      <li>Encargos Trabalhistas (64,70% padrão)</li>
                      <li>Benefícios (Vale Refeição, Transporte, Assistência Médica)</li>
                      <li>Despesas Administrativas</li>
                      <li>Lucro e Comissões</li>
                      <li>Tributos (ISS, COFINS, PIS, IRPJ, CSLL)</li>
                      <li>Dissídio e Ajustes Comerciais</li>
                    </ul>
                  </div>
                  <Separator />
                  <div>
                    <h4 className="font-semibold mb-2">Fórmulas Automáticas:</h4>
                    <ul className="space-y-1 ml-4 list-disc text-muted-foreground">
                      <li>INSS Patronal: 20% sobre salário base</li>
                      <li>Férias: (Salário ÷ 3) ÷ 12</li>
                      <li>13º Salário: Salário ÷ 12</li>
                      <li>Aviso Prévio: Salário ÷ 12</li>
                      <li>FGTS sobre provisões: 8% sobre total de provisões</li>
                      <li>Multa FGTS: 50% do FGTS (se projeto &gt; 3 meses)</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-green-900 dark:text-green-100">
                      Atualização Automática
                    </p>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Todos os cálculos são atualizados em tempo real. Qualquer alteração em planilhas, perfis ou variáveis globais recalcula automaticamente todos os custos e relatórios.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Separator className="my-4" />

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>MSP-FTE Professional v2.1.0</span>
          <span>Pressione <Badge variant="outline" className="font-mono mx-1">Esc</Badge> para fechar</span>
        </div>
      </DialogContent>
    </Dialog>
  );
};
