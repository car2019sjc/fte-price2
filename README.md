# MSP-FTE Professional - Sistema de Precificação Profissional

![MSP-FTE Professional](https://img.shields.io/badge/MSP--FTE-Professional-blue)
![React](https://img.shields.io/badge/React-18.2.0-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0.0-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.0.0-blue)
![Vite](https://img.shields.io/badge/Vite-5.0.0-purple)

## 📋 Visão Geral

O **MSP-FTE Professional** é uma aplicação web avançada para cálculo e precificação de recursos profissionais em projetos de tecnologia. O sistema permite configurar planilhas detalhadas de custos, calcular encargos trabalhistas, gerenciar perfis de profissionais e gerar relatórios executivos completos.

### 🎯 Principais Funcionalidades

- **📊 Cálculo Automático de Custos**: Sistema inteligente que calcula custos unitários e totais baseado em planilhas configuráveis
- **👥 Gestão de Perfis**: Criação e gerenciamento de perfis profissionais com diferentes localidades
- **💰 Encargos Trabalhistas**: Modal detalhado para configuração de todos os encargos com fórmulas específicas
- **📈 Margens e Lucros**: Cálculo automático de margens, lucros e comissões
- **🌍 Multi-localidade**: Suporte para diferentes cidades e regiões
- **📋 Relatórios Executivos**: Resumos consolidados por localidade e tipo de perfil
- **📤 Exportação Excel**: Geração de planilhas Excel com dados detalhados
- **💾 Persistência Local**: Armazenamento automático no localStorage
- **🔄 Sincronização em Tempo Real**: Atualização instantânea de todos os cálculos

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

### 6. Relatórios Consolidados

#### Exportação Excel
1. Acesse a aba **"Consolidado"**
2. Clique em **"Exportar Excel"**
3. O arquivo será gerado com:
   - Resumo executivo
   - Distribuição por localidade
   - Análise por tipo de perfil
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
Custo Unitário = Salário Base + Adicionais + Encargos + Benefícios + Despesas Adm + Lucro + Comissões + Tributos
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
VITE_APP_VERSION=1.0.0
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

### Logs de Debug
- Abra o Console do navegador (F12)
- Logs detalhados são exibidos para cálculos
- Verifique erros de JavaScript

## 📝 Changelog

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