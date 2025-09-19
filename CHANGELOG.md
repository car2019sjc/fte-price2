# Changelog - MSP-FTE Professional

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

## [1.0.0] - 2024-12-19

### ✨ Funcionalidades Adicionadas

#### 🏗️ Sistema Base
- **Sistema completo de precificação profissional** com React + TypeScript
- **Interface moderna** com Tailwind CSS e Shadcn/ui
- **Arquitetura modular** com componentes reutilizáveis
- **Sistema de estado global** com persistência automática

#### 📊 Gestão de Planilhas
- **Criação e edição de planilhas** com configurações detalhadas
- **Aba Básico**: Salário base, remuneração estratégica, localidade padrão
- **Aba Adicionais**: Horas extras, adicional noturno, sobre aviso
- **Aba Benefícios**: Vale refeição, vale transporte, assistência médica
- **Aba Insumos**: Configurações de insumos detalhados
- **Aba Margens**: Despesas administrativas, lucro, comissões, dissídio
- **Cálculos em tempo real** com visualização imediata dos resultados

#### 👥 Gestão de Perfis
- **Criação de perfis profissionais** vinculados a planilhas
- **Configuração de FTEs** (Full-Time Equivalent) por perfil
- **Gestão de localidades** específicas por perfil
- **Edição inline** de quantidade de FTEs
- **Visualização de custos** unitários e totais em tempo real

#### 💰 Sistema de Encargos
- **Modal detalhado de encargos** com fórmulas específicas
- **Encargos editáveis**:
  - SESI/SESC/Terceiros: Percentual editável (padrão: 7%)
  - Seguro Acidente: Valor editável (padrão: R$ 8,50)
  - FGTS sobre salário: Percentual editável (padrão: 8%)
- **Encargos fixos com fórmulas automáticas**:
  - INSS Patronal: 20% do salário base
  - Férias: (salário/3)/12
  - Aviso Prévio: salário/12
  - Adicional sobre aviso prévio: aviso prévio/10
  - Proporc Férias s/ Aviso Prévio: aviso prévio/12
  - 13º Salário: salário/12
  - Proporc 13º Salário s/ Aviso Prévio: aviso prévio/12
  - FGTS sobre provisões: (férias + aviso + adicional + proporcional) × 8%
  - Encargos sobre provisões: (férias + aviso + adicional + 13º) × 7%
  - Multa FGTS: Condicional baseada na duração do projeto

#### 📈 Resumo Executivo
- **Métricas principais**: Total FTEs, perfis ativos, custo médio por FTE
- **Valor do contrato**: Campo editável para configuração do valor total
- **Lucro total**: Soma dos lucros individuais por planilha
- **Margem percentual**: Cálculo automático da margem sobre o contrato
- **Resumo por localidade**: Distribuição de perfis e custos por cidade

#### 📋 Relatórios Consolidados
- **Análise por localidade**: Distribuição de FTEs e custos
- **Análise por tipo de perfil**: Agrupamento por planilha base
- **Exportação Excel**: Geração de planilhas com dados detalhados
- **Múltiplas abas**: Resumo, Localidade, Tipo de Perfil, Detalhado

#### ⚙️ Variáveis Globais
- **Duração do projeto**: Configuração em meses
- **Mês de início**: Seleção do mês inicial (1-12)
- **Valor do contrato**: Valor total do projeto
- **Tributos**: Percentuais de impostos (INSS, PIS, COFINS, IRPJ, CSLL)

#### 🔄 Sistema de Sincronização
- **Botão "Recalcular Tudo"**: Força atualização de todos os cálculos
- **Sincronização em tempo real**: Atualização automática de todos os componentes
- **Versão de cálculos**: Sistema de controle para forçar recálculos
- **Eliminação de bugs**: Não é mais necessário fechar/reabrir o app

#### 💾 Sistema de Persistência
- **Armazenamento local**: Dados salvos automaticamente no localStorage
- **Backup global**: Exportação de todas as empresas e dados
- **Backup por empresa**: Exportação de dados específicos
- **Restore**: Importação de dados de arquivos JSON
- **Persistência automática**: Salvamento a cada alteração

#### 🎨 Interface e UX
- **Design profissional**: Paleta de cores azul com acentos
- **Interface responsiva**: Adaptável para desktop e tablet
- **Navegação intuitiva**: Sistema de tabs e breadcrumbs
- **Feedback visual**: Notificações toast e estados de loading
- **Modais não-intrusivos**: Interface limpa e organizada

#### 📱 Responsividade
- **Layout adaptativo**: Grid responsivo para diferentes telas
- **Componentes flexíveis**: Adaptação automática ao tamanho da tela
- **Navegação móvel**: Interface otimizada para dispositivos móveis

### 🐛 Correções de Bugs

#### Cálculos
- **Despesas Administrativas**: Corrigida fórmula para usar salário base + encargos
- **INSS Patronal**: Corrigido para sempre usar 20% do salário base
- **FGTS sobre salário**: Corrigido para usar salário base em vez de base de cálculo
- **Fórmulas de encargos**: Todas as fórmulas fixas implementadas corretamente
- **Sincronização**: Eliminados problemas de valores desatualizados

#### Interface
- **Erro de sintaxe JSX**: Corrigido escape de caracteres especiais em fórmulas
- **Discrepância de valores**: Corrigida inconsistência entre painéis
- **Cálculos em tempo real**: Garantida atualização imediata de todos os valores

### 🔧 Melhorias Técnicas

#### Performance
- **useMemo**: Otimização de cálculos pesados
- **useCallback**: Otimização de funções de callback
- **Re-renderização**: Redução de renders desnecessários
- **Lazy loading**: Carregamento otimizado de componentes

#### Código
- **TypeScript**: Tipagem completa para melhor manutenibilidade
- **ESLint**: Configuração de linting para qualidade de código
- **Estrutura modular**: Componentes organizados e reutilizáveis
- **Documentação**: Código bem documentado e comentado

#### Arquitetura
- **Separação de responsabilidades**: Componentes com funções específicas
- **Estado global**: Gerenciamento centralizado de dados
- **Motor de cálculos**: Lógica de negócio isolada
- **Sistema de hooks**: Custom hooks para funcionalidades específicas

### 📚 Documentação

#### README.md
- **Guia completo de instalação** e configuração
- **Documentação de funcionalidades** detalhada
- **Exemplos de uso** para cada recurso
- **Troubleshooting** para problemas comuns

#### TECHNICAL_DOCS.md
- **Arquitetura do sistema** detalhada
- **Estrutura de dados** completa
- **Fluxo de cálculos** explicado
- **Documentação técnica** para desenvolvedores

#### CHANGELOG.md
- **Histórico completo** de mudanças
- **Versões e datas** de lançamento
- **Detalhes de funcionalidades** e correções

### 🚀 Deploy

#### GitHub
- **Repositório público**: https://github.com/car2019sjc/MSP-FTE-Price.git
- **Documentação completa**: README e documentação técnica
- **Código fonte**: Totalmente disponível e comentado
- **Histórico de commits**: Rastreamento completo de mudanças

---

## 📋 Próximas Versões

### [1.1.0] - Planejado
- [ ] Histórico de alterações
- [ ] Comparação de cenários
- [ ] Templates de planilhas
- [ ] Modo escuro

### [1.2.0] - Planejado
- [ ] Integração com APIs
- [ ] Relatórios avançados
- [ ] Dashboard executivo
- [ ] Notificações por email

### [2.0.0] - Planejado
- [ ] Sistema multi-usuário
- [ ] Permissões e roles
- [ ] API REST completa
- [ ] Mobile app

---

**Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/)**
