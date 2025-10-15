# MSP Price Calculator - Documentação Completa

## Índice
1. [Visão Geral](#visão-geral)
2. [Arquitetura do Sistema](#arquitetura-do-sistema)
3. [Estrutura de Dados](#estrutura-de-dados)
4. [Componentes Principais](#componentes-principais)
5. [Funcionalidades](#funcionalidades)
6. [Cálculos e Algoritmos](#cálculos-e-algoritmos)
7. [Interface do Usuário](#interface-do-usuário)
8. [Sistema de Armazenamento](#sistema-de-armazenamento)
9. [Validações e Sanitização](#validações-e-sanitização)
10. [Auditoria e Logs](#auditoria-e-logs)
11. [Configuração e Deploy](#configuração-e-deploy)
12. [Troubleshooting](#troubleshooting)
13. [Roadmap e Melhorias](#roadmap-e-melhorias)

---

## Visão Geral

### Propósito
O **MSP Price Calculator** é uma aplicação web desenvolvida para calcular custos de recursos humanos em projetos de Managed Service Provider (MSP), considerando todos os encargos trabalhistas, benefícios, impostos e margens comerciais.

### Principais Características
- ✅ Cálculo automático de encargos trabalhistas
- ✅ Gestão de múltiplas empresas e planilhas
- ✅ Timeline executivo com projeções mensais
- ✅ Sistema de perfis e localidades
- ✅ Cálculo de impostos e tributos
- ✅ Exportação para PDF e Excel
- ✅ Interface responsiva e moderna
- ✅ Sistema de auditoria completo

### Tecnologias Utilizadas
- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Build**: Vite
- **Storage**: IndexedDB + localStorage
- **Icons**: Lucide React
- **Charts**: Recharts
- **PDF**: jsPDF
- **Excel**: SheetJS

---

## Arquitetura do Sistema

### Estrutura de Pastas
```
src/
├── components/          # Componentes React
│   ├── ui/             # Componentes base (shadcn/ui)
│   ├── MSPApp.tsx      # Componente principal
│   ├── Navigation.tsx  # Navegação principal
│   └── ...
├── hooks/              # Hooks personalizados
├── utils/              # Utilitários e cálculos
├── types/              # Definições TypeScript
├── data/               # Dados iniciais e storage
└── pages/              # Páginas da aplicação
```

### Fluxo de Dados
```
MSPApp (Estado Global)
├── Empresas
│   ├── Planilhas Internas
│   ├── Perfis
│   └── Variáveis Globais
├── Modais (Estado Local)
└── Storage (Persistência)
```

### Padrões de Desenvolvimento
- **Componentes Funcionais**: Uso exclusivo de React Hooks
- **TypeScript**: Tipagem forte em todo o código
- **Composição**: Componentes pequenos e reutilizáveis
- **Estado Local**: useState para estado de componentes
- **Estado Global**: Context API para dados compartilhados
- **Memoização**: useMemo e useCallback para performance

---

## Estrutura de Dados

### Tipos Principais

#### Empresa
```typescript
interface Empresa {
  id: string;
  nome: string;
  planilhasInternas: Record<string, PlanilhaInterna>;
  perfis: Perfil[];
  variaveisGlobais: VariaveisGlobais;
  despesasMensais: DespesaMensal[];
  faturamentoMensal: FaturamentoMensal[];
  ultimaAtualizacao: string;
}
```

#### PlanilhaInterna
```typescript
interface PlanilhaInterna {
  nome: string;
  titulo: string;
  salarioBase: number;
  localidadePadrao: string;
  
  // Parâmetros do Projeto
  projetoDuracaoMeses: number;
  projetoInicioMes: number;
  
  // Adicionais de Horário
  adicionalNoturnoHoras: number;
  adicionalNoturnoDias: number;
  adicionalNoturnoPercentual: number;
  horasExtrasHoras: number;
  horasExtrasFator: number;
  sobreAvisoHoras: number;
  
  // Remuneração Estratégica
  mobilidade: number;
  valeAlimentacao: number;
  cestaBeneficios: number;
  
  // Benefícios Individuais
  confraternizacao: number;
  bonus: number;
  demaisInsumos: number;
  km: number;
  outrosCelular: number;
  assistenciaMedica: number;
  assistenciaFamiliar: number;
  
  // Encargos
  encargos?: EncargosDetalhados;
  considerarFerias: boolean;
  
  // Despesas Administrativas
  despesasAdmValor?: number;
  despesasAdmPercentual?: number;
  
  // Margem e Lucro
  lucroValor?: number;
  lucroPercentual?: number;
  
  // Comissões
  accountPercentual: number;
  gerentePercentual: number;
  
  // Impostos
  impostosPercentual?: number;
  
  // Dissídio
  dissidioPercentual: number;
  
  // Ajustes Finais
  valorAdicional?: number;
  fatorAjusteTotal?: number;
  descontoPercentual?: number;
  
  // Insumos Detalhados
  insumosDetalhamento?: InsumosDetalhamento;
  
  ultimaAtualizacao: string;
}
```

#### Perfil
```typescript
interface Perfil {
  id: string;
  perfil: string;
  localidade: string;
  planilhaInterna: string;
  ftes: number;
  ativo: boolean;
}
```

#### VariaveisGlobais
```typescript
interface VariaveisGlobais {
  valeRefeicao: number;
  valeTransporte: number;
  ixer: number;
  assistenciaMedica: number;
  valorContrato: number;
  tributos?: TributosDetalhados;
  anoReferencia: number;
  mesReferencia: number;
}
```

---

## Componentes Principais

### MSPApp.tsx
**Componente raiz da aplicação**
- Gerencia o estado global da aplicação
- Controla modais e navegação
- Implementa handlers para todas as operações CRUD
- Sistema de notificações com toast

**Principais Funcionalidades:**
- Gestão de empresas e planilhas
- Criação e edição de perfis
- Sistema de modais
- Persistência de dados
- Validações e sanitização

### Navigation.tsx
**Sistema de navegação principal**
- Tabs principais: Planilhas, Perfis, Resumo, Consolidado
- Indicadores de status
- Controles de timeline
- Seletor de empresa

### PlanilhaModal.tsx
**Modal de edição de planilhas**
- Formulário completo com validações
- Cálculos em tempo real
- Card de cálculos com preview
- Integração com modal de encargos
- Sistema de tabs organizadas

**Tabs Disponíveis:**
- Básico: Dados fundamentais
- Adicionais: Horas extras, adicional noturno, sobre aviso
- Benefícios: Benefícios individuais
- Insumos: Insumos detalhados e adicionais
- Margem: Lucro, comissões, impostos
- Dissídio: Configuração de dissídio

### EncargosModal.tsx
**Modal de configuração de encargos**
- Cálculo detalhado de encargos trabalhistas
- Base de cálculo em tempo real
- Parâmetros editáveis
- Preview de valores
- Atualização automática

**Encargos Calculados:**
- SESI/SESC/Terceiros
- Seguro Acidente
- FGTS sobre salário
- Férias, Aviso Prévio, 13º Salário
- FGTS sobre provisões
- Multa FGTS
- Cobertura de férias
- INSS Patronal

### TimelineExecutivo.tsx
**Timeline executivo com projeções**
- Visualização mensal de custos
- Gráficos interativos
- Indicadores de performance
- Comparação entre meses
- Exportação de dados

### ResumoTab.tsx
**Aba de resumo executivo**
- Visão consolidada dos custos
- Indicadores principais
- Gestão de despesas mensais
- Faturamento automático
- Exportação para PDF/Excel

---

## Funcionalidades

### Gestão de Empresas
- ✅ Criação e edição de empresas
- ✅ Clonagem de empresas
- ✅ Backup e restore
- ✅ Múltiplas empresas simultâneas

### Gestão de Planilhas
- ✅ Criação de planilhas internas
- ✅ Configuração completa de parâmetros
- ✅ Cálculos automáticos
- ✅ Validações em tempo real
- ✅ Sistema de encargos detalhado

### Gestão de Perfis
- ✅ Criação de perfis por planilha
- ✅ Configuração de FTEs
- ✅ Gestão de localidades
- ✅ Ativação/desativação
- ✅ Timeline de ativação

### Cálculos Automáticos
- ✅ Encargos trabalhistas completos
- ✅ Benefícios e insumos
- ✅ Impostos e tributos
- ✅ Margem comercial
- ✅ Dissídio proporcional
- ✅ Ajustes finais

### Timeline e Projeções
- ✅ Projeção mensal de custos
- ✅ Timeline executivo
- ✅ Indicadores de performance
- ✅ Comparação entre períodos
- ✅ Gestão de despesas

### Exportação e Relatórios
- ✅ Exportação para PDF
- ✅ Exportação para Excel
- ✅ Relatórios consolidados
- ✅ Detalhamento por perfil
- ✅ Timeline executivo

---

## Cálculos e Algoritmos

### Cálculo de Encargos
```typescript
// Base de cálculo
const salarioBase = planilha.salarioBase;
const valorHora = salarioBase / 220; // Jornada mensal

// Adicionais
const sobreAviso = valorHora * 0.30 * horas;
const horasExtras = valorHora * (1 + fator/100) * horas;
const adicionalNoturno = valorHora * (percentual/100) * (dias * horas);

// Encargos trabalhistas
const sesiSescTerceiros = salarioBase * (percentual/100);
const fgtsSalario = salarioBase * 0.08;
const ferias = (salarioBase / 3) / 12;
const avisoPrevio = salarioBase / 12;
const decimoTerceiro = salarioBase / 12;
const inssPatronal = salarioBase * 0.20;

// Total
const totalEncargos = sesiSescTerceiros + seguroAcidente + fgtsSalario + 
                     ferias + avisoPrevio + decimoTerceiro + 
                     fgtsProvisoes + encargosProvisoes + multaFgts + 
                     coberturaFerias + inssPatronal;
```

### Cálculo de Dissídio
```typescript
// Fórmula oficial
const mesesAte13 = 13 - inicio;
const fatorMensal = percentual / 12;
const fracaoPeriodo = (duracao - mesesAte13) / duracao;
const resultado = baseDissidio * (fatorMensal * mesesAte13) * fracaoPeriodo;

// Aplicação condicional
const dissidio = duracao + inicio > 13 ? resultado : 0;
```

### Cálculo de Impostos (Gross-up)
```typescript
// Alíquota total dos tributos
const aliquotaTotal = (iss + cofins + pis + contribuicaoSocial + 
                      irpj + adicionalIrpj + inss) / 100;

// Gross-up calculation
const valorComImpostos = precoSemImpostos / (1 - aliquotaTotal);
const impostos = valorComImpostos - precoSemImpostos;
```

### Cálculo de Benefícios
```typescript
// Benefícios individuais
const beneficiosIndividuais = confraternizacao + bonus + demaisInsumos + 
                             km + outrosCelular + assistenciaMedica + 
                             assistenciaFamiliar;

// Benefícios globais (quando não há detalhamento)
const beneficiosGlobais = valeRefeicao + ixer + valeTransporte + 
                         assistenciaMedica;

// Total
const totalBeneficios = beneficiosIndividuais + beneficiosGlobais + 
                       insumosDetalhados + insumosAdicionais;
```

---

## Interface do Usuário

### Design System
- **Cores**: Sistema de cores baseado em Tailwind CSS
- **Tipografia**: Inter font family
- **Espaçamento**: Sistema de spacing consistente
- **Componentes**: shadcn/ui como base
- **Ícones**: Lucide React
- **Responsividade**: Mobile-first approach

### Componentes UI Personalizados
- **Cards**: Diferentes estilos para diferentes contextos
- **Badges**: Indicadores de status e valores
- **Modals**: Sistema de modais padronizado
- **Forms**: Componentes de formulário consistentes
- **Tables**: Tabelas responsivas e interativas
- **Charts**: Gráficos com Recharts

### Navegação
- **Tabs**: Navegação principal por tabs
- **Breadcrumbs**: Navegação contextual
- **Sidebar**: Menu lateral (mobile)
- **Timeline**: Navegação temporal
- **Search**: Busca global

### Estados da Interface
- **Loading**: Estados de carregamento
- **Empty**: Estados vazios
- **Error**: Estados de erro
- **Success**: Estados de sucesso
- **Warning**: Estados de aviso

---

## Sistema de Armazenamento

### Estratégia de Persistência
```typescript
// IndexedDB (prioritário) + localStorage (fallback)
const unifiedStorage = {
  async load<T>(key: string): Promise<T | null> {
    // IndexedDB first
    const fromIdb = await idbGet<T>(key);
    if (fromIdb) return fromIdb;
    
    // localStorage fallback
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  },
  
  async save<T>(key: string, value: T): Promise<void> {
    await idbSet<T>(key, value);
    localStorage.setItem(key, JSON.stringify(value));
  }
};
```

### Chaves de Armazenamento
- `msp-app-state`: Estado completo da aplicação
- `msp-temp-salario-base`: Salário base temporário
- `msp-temp-considerar-ferias`: Flag de férias temporária
- `msp-audit-trail`: Trilha de auditoria

### Backup e Restore
- ✅ Exportação completa do estado
- ✅ Importação de dados
- ✅ Backup automático
- ✅ Versionamento de dados

---

## Validações e Sanitização

### Validações de Planilha
```typescript
interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const validatePlanilha = (planilha: PlanilhaInterna): ValidationResult => {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // Validações obrigatórias
  if (!planilha.nome.trim()) {
    errors.push('Nome da planilha é obrigatório');
  }
  
  if (planilha.salarioBase <= 0) {
    errors.push('Salário base deve ser maior que zero');
  }
  
  if (planilha.projetoDuracaoMeses <= 0) {
    errors.push('Duração do projeto deve ser maior que zero');
  }
  
  // Avisos
  if (planilha.salarioBase < 1000) {
    warnings.push('Salário base muito baixo');
  }
  
  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
};
```

### Sanitização de Dados
```typescript
const sanitizePlanilha = (planilha: PlanilhaInterna): PlanilhaInterna => {
  return {
    ...planilha,
    nome: planilha.nome.trim(),
    titulo: planilha.titulo.trim(),
    salarioBase: Math.max(0, planilha.salarioBase),
    // ... outras sanitizações
  };
};
```

---

## Auditoria e Logs

### Sistema de Auditoria
```typescript
interface AuditEntry {
  id: string;
  timestamp: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  entity: 'PLANILHA' | 'PERFIL' | 'EMPRESA';
  entityId: string;
  entityName: string;
  changes?: ChangeDetail[];
  user?: string;
}

interface ChangeDetail {
  field: string;
  oldValue: any;
  newValue: any;
}
```

### Logs de Sistema
- ✅ Criação de planilhas
- ✅ Atualizações de dados
- ✅ Cálculos realizados
- ✅ Exportações
- ✅ Erros e exceções

### Detecção de Mudanças
```typescript
const detectChanges = (old: any, new_: any): ChangeDetail[] => {
  const changes: ChangeDetail[] = [];
  
  for (const key in new_) {
    if (old[key] !== new_[key]) {
      changes.push({
        field: key,
        oldValue: old[key],
        newValue: new_[key]
      });
    }
  }
  
  return changes;
};
```

---

## Configuração e Deploy

### Variáveis de Ambiente
```bash
# Desenvolvimento
VITE_APP_VERSION=2.2.0
VITE_APP_ENV=development

# Produção
VITE_APP_VERSION=2.2.0
VITE_APP_ENV=production
```

### Build e Deploy
```bash
# Instalação
npm install

# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview da build
npm run preview
```

### Deploy no Netlify
```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
    X-Content-Type-Options = "nosniff"
```

### Deploy no Vercel
```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build"
    }
  ]
}
```

---

## Troubleshooting

### Problemas Comuns

#### 1. Valores de Encargos Incorretos
**Sintoma**: Valores diferentes entre modal e card de cálculos
**Solução**: Verificar consistência dos campos nos cálculos
```typescript
// Verificar se os campos estão corretos
const percentualSesiSesc = e.terceiros ?? 7.0; // ✅ Correto
const percentualFgts = e.fgts ?? 8.0; // ✅ Correto
```

#### 2. Cálculos Não Atualizando
**Sintoma**: Valores não refletem mudanças em tempo real
**Solução**: Verificar dependências do useMemo
```typescript
// Garantir que todas as dependências estão incluídas
const totalEncargos = useMemo(() => {
  // cálculo...
}, [salarioBase, encargos, considerarFerias]); // ✅ Dependências corretas
```

#### 3. Dados Não Persistindo
**Sintoma**: Dados perdidos ao recarregar página
**Solução**: Verificar sistema de storage
```typescript
// Verificar se o storage está funcionando
const testStorage = async () => {
  await unifiedStorage.save('test', { data: 'test' });
  const result = await unifiedStorage.load('test');
  console.log('Storage test:', result);
};
```

#### 4. Performance Lenta
**Sintoma**: Interface lenta com muitos dados
**Solução**: Otimizar cálculos e memoização
```typescript
// Usar useMemo para cálculos pesados
const custosCalculados = useMemo(() => {
  return calcularCustos(perfis, planilhas, variaveisGlobais);
}, [perfis, planilhas, variaveisGlobais]);
```

### Debug e Logs
```typescript
// Habilitar logs detalhados
const DEBUG_MODE = true;

if (DEBUG_MODE) {
  console.log('🔍 Debug info:', {
    planilha: formData,
    calculos: detalhesCalculados,
    encargos: encargosCalculados
  });
}
```

---

## Roadmap e Melhorias

### Versão Atual (2.2.0)
- ✅ Sistema de encargos detalhado
- ✅ Timeline executivo
- ✅ Exportação PDF/Excel
- ✅ Sistema de auditoria
- ✅ Validações completas
- ✅ Interface responsiva

### Próximas Versões

#### v2.3.0 - Auto-save e Sincronização
- 🔄 Sistema de auto-save
- 🔄 Sincronização em tempo real
- 🔄 Backup automático
- 🔄 Versionamento de dados

#### v2.4.0 - Relatórios Avançados
- 📊 Dashboard executivo
- 📊 Relatórios personalizados
- 📊 Comparação entre empresas
- 📊 Análise de tendências

#### v2.5.0 - Integrações
- 🔗 API REST
- 🔗 Integração com ERPs
- 🔗 Webhooks
- 🔗 Autenticação

#### v3.0.0 - Multi-tenant
- 🏢 Multi-tenancy
- 🏢 Roles e permissões
- 🏢 Workspaces
- 🏢 Colaboração em equipe

### Melhorias Técnicas
- ⚡ Otimização de performance
- ⚡ PWA (Progressive Web App)
- ⚡ Offline support
- ⚡ Real-time updates
- ⚡ Advanced caching

### Melhorias de UX
- 🎨 Design system aprimorado
- 🎨 Animações e transições
- 🎨 Acessibilidade (WCAG)
- 🎨 Internacionalização
- 🎨 Temas personalizáveis

---

## Conclusão

O MSP Price Calculator é uma aplicação robusta e completa para cálculo de custos de recursos humanos em projetos MSP. Com sua arquitetura modular, sistema de cálculos preciso e interface intuitiva, oferece uma solução profissional para gestão de custos trabalhistas.

### Principais Diferenciais
- ✅ Cálculos precisos e atualizados
- ✅ Interface moderna e responsiva
- ✅ Sistema de auditoria completo
- ✅ Exportação profissional
- ✅ Arquitetura escalável
- ✅ Código bem documentado

### Suporte e Manutenção
- 📧 Suporte técnico disponível
- 📚 Documentação completa
- 🔄 Atualizações regulares
- 🐛 Correção de bugs
- ✨ Novas funcionalidades

---

**Versão da Documentação**: 2.2.0  
**Última Atualização**: Dezembro 2024  
**Autor**: Equipe de Desenvolvimento MSP Price Calculator
