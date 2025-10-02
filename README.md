# MSP-FTE Professional - Sistema de Precificação Profissional

![MSP-FTE Professional](https://img.shields.io/badge/MSP--FTE-Professional-blue)
![React](https://img.shields.io/badge/React-18.2.0-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0.0-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.0.0-blue)
![Vite](https://img.shields.io/badge/Vite-5.0.0-purple)

## 📋 Visão Geral

O **MSP-FTE Professional** é uma aplicação web avançada para cálculo e precificação de recursos profissionais em projetos de tecnologia. O sistema permite configurar planilhas detalhadas de custos, calcular encargos trabalhistas, gerenciar perfis de profissionais e gerar relatórios executivos completos.

### 🎯 Principais Funcionalidades

#### Core Features
- **📊 Cálculo Automático de Custos**: Sistema inteligente que calcula custos unitários e totais baseado em planilhas configuráveis
- **👥 Gestão de Perfis**: Criação e gerenciamento de perfis profissionais com diferentes localidades
- **💰 Encargos Trabalhistas**: Modal detalhado para configuração de todos os encargos com fórmulas específicas
- **📈 Margens e Lucros**: Cálculo automático de margens, lucros e comissões
- **🌍 Multi-localidade**: Suporte para diferentes cidades e regiões
- **🏢 Gestão Multi-empresa**: Dados separados por empresa com independência total
- **📅 Faturamento Mensal**: Gestão detalhada de faturamento mês a mês por empresa
- **💸 Despesas Mensais**: Timeline de despesas com formatação de moeda brasileira
- **🌐 Visão Global**: Aba consolidada com dados de todas as empresas
- **📊 Análise Detalhada**: Modal "Outras Despesas" com colunas separadas para Sobre Aviso e Adicional Noturno
- **📋 Relatórios Executivos**: Resumos consolidados por localidade e tipo de perfil
- **📤 Exportação Excel**: Geração de planilhas Excel com dados detalhados incluindo faturamento e despesas mensais
- **💾 Persistência Local**: Armazenamento automático no localStorage
- **🔄 Sincronização em Tempo Real**: Atualização instantânea de todos os cálculos
- **🎨 Interface Aprimorada**: Perfis inativos destacados, formatação de moeda automática, botões padronizados
- **🎛️ Insumos Personalizados**: Sistema de flags para personalização de Vale Transporte e Assistência Médica
- **📦 Insumos Adicionais**: Modal para configuração de kits de TI, EPIs e programas de segurança
- **⚙️ Variáveis Globais**: Sistema flexível que permite override de valores padrão com valores personalizados

#### 🆕 Novidades v2.2.0 - Melhorias Profissionais
- **⚡ Performance Otimizada**: Cache inteligente com ganho de 30-50% em velocidade
- **🛡️ Validações Robustas**: 40+ regras de validação automática
- **⌨️ Atalhos de Teclado**: 15 comandos para produtividade máxima
- **📖 Central de Ajuda**: Modal interativo com guias e documentação (F1)
- **🔍 Busca Global**: Encontre qualquer coisa em < 100ms (Ctrl+K)
- **🔔 Notificações Inteligentes**: Alertas contextuais em 3 níveis de prioridade
- **📄 Exportação PDF**: Relatórios profissionais prontos para apresentação
- **📝 Audit Trail**: Histórico completo de alterações com busca avançada
- **🎯 Sanitização Automática**: Limpeza e normalização de dados

## 🚀 Tecnologias Utilizadas

- **Frontend**: React 18.2.0 + TypeScript
- **Build Tool**: Vite 5.0.0
- **Styling**: Tailwind CSS 3.0.0
- **UI Components**: Shadcn/ui
- **Icons**: Lucide React
- **Charts**: Recharts
- **Excel Export**: SheetJS

## 📦 Instalação e Configuração

### Pré-requisitos

- Node.js 18+ 
- npm ou yarn

### Passos para Instalação

1. **Clone o repositório**
   ```bash
   git clone https://github.com/car2019sjc/MSP-FTE-Price.git
   cd MSP-FTE-Price
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Execute o projeto**
   ```bash
   npm run dev
   ```

4. **Acesse a aplicação**
   ```
   http://localhost:5173
   ```

## ⌨️ Atalhos de Teclado (v2.2.0)

### Navegação Rápida
- `Ctrl+1` → Ir para **Planilhas**
- `Ctrl+2` → Ir para **Perfis**
- `Ctrl+3` → Ir para **Variáveis**
- `Ctrl+4` → Ir para **Resumo**
- `Ctrl+5` → Ir para **Global**

### Ações Rápidas
- `Ctrl+Shift+P` → **Nova Planilha**
- `Ctrl+Shift+N` → **Novo Perfil**
- `Ctrl+S` → **Salvar/Recalcular**
- `Ctrl+K` → **Busca Global**
- `Ctrl+B` → **Backup**
- `F1` → **Central de Ajuda**

> 💡 **Dica**: Pressione `F1` para ver todos os atalhos disponíveis e guia completo de uso!

## 🏗️ Estrutura do Projeto

```
src/
├── components/           # Componentes React
│   ├── ui/              # Componentes base (Shadcn/ui)
│   ├── MSPApp.tsx       # Componente principal
│   ├── Navigation.tsx   # Navegação principal
│   ├── PlanilhasTab.tsx # Aba de planilhas
│   ├── PerfisTab.tsx    # Aba de perfis
│   ├── ResumoTab.tsx    # Aba de resumo executivo
│   ├── ConsolidadoTab.tsx # Aba consolidada
│   ├── VariaveisTab.tsx # Aba de variáveis globais
│   ├── PlanilhaModal.tsx # Modal de edição de planilhas
│   └── EncargosModal.tsx # Modal de encargos detalhados
├── data/                # Dados e storage
│   ├── initialData.ts   # Dados iniciais
│   └── storage.ts       # Persistência local
├── hooks/               # Custom hooks
├── types/               # Definições TypeScript
├── utils/               # Utilitários e cálculos
│   └── calculations.ts  # Motor de cálculos
└── pages/               # Páginas da aplicação
```

## 📖 Guia de Uso

### 1. Configuração Inicial

#### Variáveis Globais
Acesse a aba **"Variáveis Globais"** para configurar:
- **Duração do Projeto**: Período em meses
- **Mês de Início**: Mês de início do projeto (1-12)
- **Valor do Contrato**: Valor total do contrato (opcional)
- **Tributos**: Percentuais de impostos (INSS, PIS, COFINS, IRPJ, CSLL)

### 2. Gestão de Planilhas

#### Criando uma Planilha
1. Acesse a aba **"Planilhas"**
2. Clique em **"Nova Planilha"**
3. Configure os parâmetros básicos:
   - Nome e título
   - Salário base
   - Localidade padrão
   - Remuneração estratégica

#### Configuração Detalhada
- **Básico**: Salário base, remuneração estratégica, localidade
- **Adicionais**: Horas extras, adicional noturno, sobre aviso
- **Benefícios**: Vale refeição, vale transporte, assistência médica
- **Margens**: Despesas administrativas, lucro, comissões
- **Tributos**: Impostos e encargos
- **Insumos Personalizados**: Flags para personalização de Vale Transporte e Assistência Médica
- **Insumos Adicionais**: Kits de TI, EPIs e programas de segurança

### 3. Encargos Trabalhistas

#### Acessando o Modal de Encargos
1. Na aba **"Planilhas"**, clique no ícone de **encargos** (escudo)
2. Configure cada item de encargo:

#### Encargos Configuráveis
- **SESI/SESC/Terceiros**: Percentual editável (padrão: 7%)
- **Seguro Acidente**: Valor editável (padrão: R$ 8,50)
- **FGTS sobre salário**: Percentual editável (padrão: 8%)

#### Encargos Fixos (Fórmulas Automáticas)
- **INSS Patronal**: 20% do salário base
- **Férias**: (salário/3)/12
- **Aviso Prévio**: salário/12
- **13º Salário**: salário/12
- **FGTS sobre provisões**: (férias + aviso + adicional + proporcional) × 8%
- **Encargos sobre provisões**: (férias + aviso + adicional + 13º) × 7%
- **Multa FGTS**: Condicional baseada na duração do projeto

### 4. Gestão de Perfis

#### Criando Perfis
1. Acesse a aba **"Perfis"**
2. Clique em **"Novo Perfil"**
3. Configure:
   - Nome do perfil
   - Planilha base
   - Quantidade de FTEs
   - Localidade específica

#### Gerenciando FTEs
- Edite a quantidade de FTEs diretamente nos cards
- Visualize custos unitários e totais em tempo real
- Gerencie múltiplos perfis por localidade

### 5. Resumo Executivo

#### Métricas Principais
- **Total de FTEs**: Soma de todos os perfis ativos
- **Perfis Ativos**: Quantidade de perfis em uso
- **Custo Médio por FTE**: Média ponderada dos custos
- **Valor do Contrato**: Valor total do projeto
- **Lucro Total**: Soma dos lucros por planilha
- **Margem Percentual**: Percentual de lucro sobre o contrato

#### Resumo por Localidade
- Distribuição de perfis e FTEs por cidade
- Custos totais por localidade
- Análise comparativa regional

### 6. Sistema de Insumos Personalizados

#### Vale Transporte Personalizado
1. Acesse a aba **"Planilhas"** e edite uma planilha
2. Na aba **"Insumos"**, localize o card **"Vale Transporte"**
3. Configure:
   - **Flag "Usar valor personalizado"**: Ativa/desativa personalização
   - **Valor por Dia**: Valor diário personalizado (quando ativo)
   - **Dias por Mês**: Quantidade de dias (padrão: 22)
   - **Valor Mensal**: Cálculo automático (Valor × Dias)

#### Assistência Médica Personalizada
1. Na aba **"Insumos"**, localize o card **"Assistência Médica Personalizada"**
2. Configure:
   - **Flag "Usar valor personalizado"**: Ativa/desativa personalização
   - **Plano Individual**: Valor individual personalizado
   - **Plano Familiar**: Valor familiar personalizado
   - **Valor Padrão**: Exibido com fundo amarelo quando não personalizado

#### Insumos Adicionais
1. Na aba **"Insumos"**, clique no card **"Insumos Adicionais"**
2. Configure os kits disponíveis:

##### Kit de Tecnologia (TI)
- **Caderno/SW**: Valor e quantidade editáveis
- **Headset**: Valor e quantidade editáveis
- **Rato**: Valor e quantidade editáveis
- **SaaS/PaaS**: Valor e quantidade editáveis
- **Monitores/CFTV**: Valor e quantidade editáveis
- **Viagens Uberlândia**: Valor e quantidade editáveis

##### Kit de EPIs
- **Capacete**: Valor e quantidade editáveis
- **Óculos**: Valor e quantidade editáveis
- **Protetor Auricular**: Valor e quantidade editáveis
- **Botas**: Valor e quantidade editáveis
- **Colete Reflexivo**: Valor e quantidade editáveis
- **Perneira**: Valor e quantidade editáveis
- **Maleta de Ferramentas**: Valor e quantidade editáveis
- **Uniforme**: Valor e quantidade editáveis

##### Programas de Segurança
- **ASO**: Programa de Gerenciamento de Riscos
- **PCMSO**: Programa de Controle Médico de Saúde Ocupacional
- **PGR**: Atestado de Saúde Ocupacional
- **NRs**: Normas Regulamentadoras

#### Funcionalidades dos Insumos
- **Cálculo em Tempo Real**: Valores atualizados instantaneamente
- **Flags de Seleção**: Marque/desmarque itens para incluir/excluir do cálculo
- **Valores Editáveis**: Configure preços e quantidades conforme necessário
- **Subtotais por Categoria**: Visualização organizada por tipo de insumo
- **Total Geral**: Soma de todos os insumos selecionados
- **Integração Automática**: Valores incluídos automaticamente no cálculo total

### 7. Gestão de Faturamento e Despesas Mensais

#### Faturamento Mensal
1. Acesse a aba **"Resumo"**
2. Clique em **"Gerenciar Faturamento"**
3. Configure valores mensais:
   - Formatação automática em moeda brasileira
   - Salvamento manual (botão "Salvar Timeline")
   - Visualização de totais e margens

#### Despesas Mensais
1. Na aba **"Resumo"**, clique em **"Timeline de Despesas Mensais"**
2. Configure despesas por mês:
   - Formatação automática (R$ 391.744,35)
   - Campos com cor amarela para melhor visibilidade
   - Gráfico de barras para visualização
   - Cálculo automático de percentuais

### 8. Aba Global - Visão Consolidada

#### Visão Geral de Todas as Empresas
1. Acesse a aba **"Global"**
2. Visualize:
   - Total de FTEs por empresa
   - Custos totais por empresa
   - Perfis ativos independentes
   - Cálculos separados por empresa

#### Independência de Dados
- Cada empresa mantém seus próprios dados
- Perfis ativos/inativos são independentes
- Faturamento e despesas específicos por empresa
- Backup/restore por empresa

### 9. Modal "Outras Despesas - Análise Detalhada"

#### Resumo Geral
- Total FTEs e perfis ativos
- Cartões individuais para cada categoria:
  - **Sobre Aviso**: Valores específicos
  - **Adicional Noturno**: Valores específicos
  - **Horas Extras**: Valores totais
  - **Lucro, Account, Gerente**: Comissões
  - **Despesas Administrativas**: Custos operacionais
  - **Ajustes Comerciais**: Fatores de ajuste

#### Detalhamento por Perfil
- Grid com 9 colunas organizadas:
  1. Horas Extras
  2. Sobre Aviso
  3. Adicional Noturno
  4. Lucro
  5. Account
  6. Gerente
  7. Desp. Adm
  8. Ajustes Comerciais
- Valores individuais multiplicados por FTEs
- Cores distintas para cada categoria

### 10. Relatórios Consolidados

#### Exportação Excel Aprimorada
1. Acesse a aba **"Consolidado"**
2. Clique em **"Exportar Excel"**
3. O arquivo será gerado com:
   - Resumo executivo
   - Distribuição por localidade
   - Análise por tipo de perfil
   - **Novo**: Planilha "Despesas Mensais"
   - **Novo**: Planilha "Faturamento Mensal"
   - Dados detalhados por perfil

## 🔧 Funcionalidades Avançadas

### Botão "Recalcular Tudo"
- Localizado no modal de edição de planilhas
- Força a atualização de todos os cálculos
- Sincroniza todos os componentes em tempo real
- Elimina a necessidade de recarregar a página

### Sistema de Backup
- **Backup Global**: Exporta todas as empresas e dados
- **Backup por Empresa**: Exporta dados de uma empresa específica
- **Restore**: Importa dados de arquivos JSON

### Persistência Automática
- Todos os dados são salvos automaticamente no localStorage
- Não há perda de dados ao recarregar a página
- Backup automático a cada alteração

## 📊 Fórmulas de Cálculo

### Custo Unitário por FTE
```
Custo Unitário = Salário Base + Adicionais + Encargos + Benefícios + Insumos Personalizados + Insumos Adicionais + Despesas Adm + Lucro + Comissões + Tributos
```

### Encargos Trabalhistas
```
INSS Patronal = Salário Base × 20%
Férias = (Salário Base ÷ 3) ÷ 12
Aviso Prévio = Salário Base ÷ 12
13º Salário = Salário Base ÷ 12
FGTS sobre Provisões = (Férias + Aviso + Adicional + Proporcional) × 8%
```

### Despesas Administrativas
```
Despesas Adm = Valor Fixo + ((Salário Base + Encargos) × Percentual ÷ 100)
```

### Margem de Lucro
```
Margem = (Lucro Total ÷ Valor do Contrato) × 100
```

### Insumos Personalizados
```
Vale Transporte Personalizado = Valor Diário × Dias por Mês (quando flag ativo)
Assistência Médica Personalizada = Plano Individual + Plano Familiar (quando flag ativo)
```

### Insumos Adicionais
```
Total Insumos Adicionais = Σ(Valor × Quantidade) para todos os itens selecionados
Kit TI = Caderno + Headset + Rato + SaaS/PaaS + Monitores + Viagens
Kit EPIs = Capacete + Óculos + Protetor + Botas + Colete + Perneira + Maleta + Uniforme
Programas Segurança = ASO + PCMSO + PGR + NRs
```

## 🎨 Interface e UX

### Design System
- **Paleta de Cores**: Azul profissional com acentos em verde e laranja
- **Tipografia**: Sistema tipográfico hierárquico
- **Componentes**: Biblioteca Shadcn/ui para consistência
- **Responsividade**: Adaptável para desktop e tablet

### Navegação
- **Tabs Principais**: Planilhas, Perfis, Resumo, Consolidado, Variáveis
- **Breadcrumbs**: Navegação contextual
- **Modais**: Interface não-intrusiva para configurações detalhadas

### Feedback Visual
- **Notificações**: Toast notifications para ações
- **Loading States**: Indicadores de carregamento
- **Validações**: Feedback imediato de erros
- **Cálculos em Tempo Real**: Atualização instantânea

### Melhorias de Interface (v2.0)
- **Perfis Inativos**: Destacados com fundo laranja e borda mais grossa
- **Formatação de Moeda**: Campos de entrada com formatação automática em tempo real
- **Botões Padronizados**: Header com estilo consistente entre todos os botões
- **Cores Organizadas**: Sistema de cores hierárquico para diferentes tipos de dados
- **Grid Responsivo**: Layout adaptável para diferentes tamanhos de tela

## 🔒 Segurança e Dados

### Armazenamento Local
- Dados armazenados no localStorage do navegador
- Criptografia não aplicada (dados locais)
- Backup manual via exportação JSON

### Validações
- Validação de campos obrigatórios
- Verificação de tipos de dados
- Prevenção de valores negativos
- Validação de percentuais (0-100%)

## 🚀 Deploy e Produção

### Build de Produção
```bash
npm run build
```

### Servidor de Produção
```bash
npm run preview
```

### Variáveis de Ambiente
Crie um arquivo `.env` para configurações específicas:
```env
VITE_APP_TITLE=MSP-FTE Professional
VITE_APP_VERSION=2.0.0
```

## 🐛 Troubleshooting

### Problemas Comuns

#### Cálculos não atualizam
- Use o botão **"Recalcular Tudo"** no modal da planilha
- Verifique se todos os campos obrigatórios estão preenchidos
- Recarregue a página se necessário

#### Dados não salvam
- Verifique se o localStorage está habilitado
- Exporte um backup antes de fazer alterações
- Limpe o cache do navegador

#### Performance lenta
- Feche modais não utilizados
- Reduza a quantidade de perfis ativos
- Use o botão de recálculo para otimizar

#### Problemas com Faturamento/Despesas Mensais
- Verifique se está na empresa correta
- Confirme que os dados estão sendo salvos manualmente
- Use o botão "Salvar Timeline" após fazer alterações
- Verifique o console para logs de debug

#### Problemas na Aba Global
- Confirme que os perfis estão ativos na empresa correta
- Verifique se os cálculos estão sendo processados independentemente
- Use os logs de debug para verificar quais perfis estão sendo incluídos

#### Problemas no Modal "Outras Despesas"
- Verifique se os perfis não começam com "Cópia" (são automaticamente filtrados)
- Confirme que os perfis têm custos calculados
- Use os logs de debug para verificar valores de adicional noturno e sobre aviso

### Logs de Debug
- Abra o Console do navegador (F12)
- Logs detalhados são exibidos para cálculos
- Verifique erros de JavaScript
- **Novo**: Logs específicos para faturamento, despesas e análise detalhada
- **Novo**: Debug de perfis específicos e filtragem

## 📝 Changelog

### v2.1.0 (2024) - Sistema de Insumos Personalizados
- ✅ **Sistema de Flags Personalizados**: Flags para personalização de Vale Transporte e Assistência Médica
- ✅ **Vale Transporte Personalizado**: Override de valores globais com valores customizados
- ✅ **Assistência Médica Personalizada**: Sistema de personalização com valores individuais e familiares
- ✅ **Modal Insumos Adicionais**: Configuração de kits de TI, EPIs e programas de segurança
- ✅ **Kit de Tecnologia (TI)**: 6 itens configuráveis com valores e quantidades editáveis
- ✅ **Kit de EPIs**: 8 itens de equipamentos de proteção individual
- ✅ **Programas de Segurança**: ASO, PCMSO, PGR e NRs configuráveis
- ✅ **Cálculo em Tempo Real**: Atualização instantânea de todos os valores
- ✅ **Interface Visual Aprimorada**: Fundos amarelos para valores padrão, fundos laranja para totais
- ✅ **Integração Automática**: Insumos adicionais incluídos automaticamente no cálculo total
- ✅ **Persistência de Dados**: Salvamento automático de configurações personalizadas
- ✅ **Sanitização de Dados**: Limpeza automática de dados não utilizados ao salvar

### v2.0.0 (2024) - Atualização Major
- ✅ **Separação de dados por empresa**: Faturamento e despesas mensais agora são específicos por empresa
- ✅ **Modal de Faturamento Mensal**: Gestão detalhada de faturamento mês a mês
- ✅ **Modal de Despesas Mensais**: Timeline de despesas com formatação de moeda brasileira
- ✅ **Sistema de backup aprimorado**: Inclui dados específicos por empresa
- ✅ **Aba Global consolidada**: Visão geral de todas as empresas com cálculos independentes
- ✅ **Modal "Outras Despesas"**: Análise detalhada com colunas separadas para Sobre Aviso e Adicional Noturno
- ✅ **Correções de cálculos**: Ajustes comerciais e despesas administrativas corrigidos
- ✅ **Interface aprimorada**: Perfis inativos destacados em laranja, botões padronizados
- ✅ **Formatação de moeda**: Campos de entrada com formatação automática em tempo real
- ✅ **Logs de debug**: Sistema de debug aprimorado para troubleshooting
- ✅ **Performance otimizada**: Cálculos desnecessários removidos do Navigation

### v1.0.0 (2024)
- ✅ Sistema completo de precificação
- ✅ Gestão de planilhas e perfis
- ✅ Modal de encargos detalhados
- ✅ Cálculos em tempo real
- ✅ Exportação Excel
- ✅ Sistema de backup/restore
- ✅ Interface responsiva

## 🤝 Contribuição

### Como Contribuir
1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

### Padrões de Código
- Use TypeScript para tipagem
- Siga as convenções do ESLint
- Documente funções complexas
- Teste suas alterações

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 👥 Autores

- **Desenvolvimento**: Sistema MSP-FTE Professional
- **Repositório**: https://github.com/car2019sjc/MSP-FTE-Price.git

## 📞 Suporte

Para suporte técnico ou dúvidas:
- Abra uma issue no GitHub
- Verifique a documentação completa
- Consulte o troubleshooting

---

**MSP-FTE Professional** - Sistema profissional para precificação de recursos em projetos de tecnologia.