# MSP-FTE Professional - Documentação Técnica

## 🏗️ Arquitetura do Sistema

### Estrutura de Dados

#### Tipos Principais (types/index.ts)

```typescript
// Estado da aplicação
interface AppState {
  empresas: Empresa[];
  empresaAtualId: string;
  variaveisGlobais: VariaveisGlobais;
  versaoCalculos: number;
}

// Empresa
interface Empresa {
  id: string;
  nome: string;
  planilhasInternas: Record<string, PlanilhaInterna>;
  perfis: Perfil[];
}

// Planilha Interna
interface PlanilhaInterna {
  nome: string;
  titulo: string;
  salarioBase: number;
  localidadePadrao?: string;
  remuneracaoEstrategica?: number;
  // Adicionais
  adicionalNoturnoHoras?: number;
  adicionalNoturnoDias?: number;
  adicionalNoturnoPercentual?: number;
  horasExtrasHoras?: number;
  horasExtrasFator?: number;
  sobreAvisoHoras?: number;
  // Benefícios
  beneficios?: BeneficiosDetalhados;
  // Margens
  despesasAdmValor?: number;
  despesasAdmPercentual?: number;
  lucroValor?: number;
  lucroPercentual?: number;
  gerentePercentual?: number;
  accountPercentual?: number;
  // Encargos
  encargos?: EncargosDetalhados;
  // Tributos
  tributos?: TributosDetalhados;
  ultimaAtualizacao: string;
}

// Perfil
interface Perfil {
  id: string;
  perfil: string;
  planilhaInterna: string;
  ftes: number;
  localidade: string;
  ativo: boolean;
}

// Variáveis Globais
interface VariaveisGlobais {
  projetoDuracaoMeses: number;
  projetoInicioMes: number;
  valorContrato?: number;
  tributos: {
    inss: number;
    pis: number;
    cofins: number;
    irpj: number;
    csll: number;
  };
}
```

### Motor de Cálculos (utils/calculations.ts)

#### Função Principal: calcularCustoPerfil

```typescript
export function calcularCustoPerfil(
  perfil: Perfil,
  planilhasInternas: Record<string, PlanilhaInterna>,
  variaveisGlobais: VariaveisGlobais
): CustoCalculado
```

**Fluxo de Cálculo:**
1. **Remuneração Base**: Salário base + remuneração estratégica
2. **Adicionais**: Adicional noturno + horas extras + sobre aviso
3. **Encargos**: Cálculo baseado em fórmulas específicas
4. **Benefícios**: Vale refeição + vale transporte + assistência médica
5. **Despesas Administrativas**: Valor fixo + percentual sobre base
6. **Lucro**: Valor fixo ou percentual sobre custos
7. **Comissões**: Gerente + Account sobre preço final
8. **Tributos**: Impostos sobre o valor total

#### Fórmulas de Encargos

```typescript
// INSS Patronal (fixo)
const inssPatronal = salarioBase * 0.20; // 20%

// Férias (fixo)
const ferias = (salarioBase / 3) / 12;

// Aviso Prévio (fixo)
const avisoPrevio = salarioBase / 12;

// 13º Salário (fixo)
const decimoTerceiro = salarioBase / 12;

// FGTS sobre salário (editável)
const fgtsSalario = salarioBase * (percentualFgts / 100);

// FGTS sobre provisões (fixo)
const fgtsProvisoes = (ferias + avisoPrevio + adicionalAvisoPrevio + decimoTerceiro) * 0.08;

// Multa FGTS (condicional)
const multaFgts = duracaoProjetoMeses > 3 ? (fgtsSalario + fgtsProvisoes) * 0.5 : 0;
```

## 🔄 Sistema de Estado

### Gerenciamento de Estado (MSPApp.tsx)

```typescript
// Estado principal
const [appState, setAppState] = useState<AppState>(getInitialState());

// Cálculos em tempo real
const custosCalculados = useMemo(() => {
  return calcularCustosTodosPerfis(empresaAtual?.perfis || [], 
                                  empresaAtual?.planilhasInternas || {}, 
                                  appState.variaveisGlobais);
}, [empresaAtual, appState.variaveisGlobais, appState.versaoCalculos]);
```

### Persistência (data/storage.ts)

```typescript
// Salvar no localStorage
export function saveToStorage(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// Carregar do localStorage
export function loadFromStorage(): AppState | null {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : null;
}
```

## 🎨 Sistema de Componentes

### Hierarquia de Componentes

```
MSPApp (Root)
├── Navigation
├── Tabs Content
│   ├── PlanilhasTab
│   ├── PerfisTab
│   ├── ResumoTab
│   ├── ConsolidadoTab
│   └── VariaveisTab
└── Modals
    ├── PlanilhaModal
    └── EncargosModal
```

### Componentes Principais

#### MSPApp.tsx
- **Responsabilidade**: Gerenciamento de estado global
- **Props**: Nenhuma (componente raiz)
- **Estado**: appState, activeTab, modals

#### PlanilhaModal.tsx
- **Responsabilidade**: Edição de planilhas
- **Props**: open, onClose, planilha, planilhaKey, variaveisGlobais, onSalvar, onAbrirEncargos, onForcarRecalculo
- **Estado**: formData, isRecalculating

#### EncargosModal.tsx
- **Responsabilidade**: Configuração detalhada de encargos
- **Props**: open, onClose, planilha, planilhaKey, onSalvar
- **Estado**: encargosData, salarioBase, baseCalculo

## 🔧 Hooks Customizados

### useToast
```typescript
const { toast } = useToast();

// Uso
toast({
  title: "Sucesso",
  description: "Operação realizada com sucesso!",
  variant: "default"
});
```

### useMobile
```typescript
const isMobile = useMobile();
```

## 📊 Sistema de Cálculos

### Fluxo de Cálculo Detalhado

1. **Entrada**: Perfil + Planilha + Variáveis Globais
2. **Remuneração Base**: 
   - Salário base
   - Remuneração estratégica
3. **Adicionais**:
   - Adicional noturno: `valorHora × percentual × dias × horas`
   - Horas extras: `valorHora × (1 + fator) × horas`
   - Sobre aviso: `valorHora × 0.30 × horas`
4. **Encargos**:
   - Prioridade 1: Total já calculado no modal
   - Prioridade 2: Cálculo automático baseado em fórmulas
   - Prioridade 3: Detalhamento individual
5. **Benefícios**:
   - Vale refeição: Valor fixo ou percentual
   - Vale transporte: Valor fixo ou percentual
   - Assistência médica: Valor fixo ou percentual
6. **Despesas Administrativas**:
   - Valor fixo OU
   - Percentual sobre (salário base + encargos)
7. **Lucro**:
   - Valor fixo OU
   - Percentual sobre base de custos
8. **Comissões**:
   - Gerente: Percentual sobre preço sem impostos
   - Account: Percentual sobre preço sem impostos
9. **Tributos**:
   - INSS, PIS, COFINS, IRPJ, CSLL
   - Calculados sobre valor final

### Otimizações de Performance

```typescript
// useMemo para cálculos pesados
const custosCalculados = useMemo(() => {
  return calcularCustosTodosPerfis(...);
}, [dependencias]);

// useCallback para funções
const handleSalvarPlanilha = useCallback((key: string, planilha: PlanilhaInterna) => {
  // lógica de salvamento
}, [dependencias]);
```

## 🔄 Sistema de Sincronização

### Versão de Cálculos
```typescript
// Incremento da versão força recálculo
setAppState(prev => ({
  ...prev,
  versaoCalculos: prev.versaoCalculos + 1
}));
```

### Botão "Recalcular Tudo"
```typescript
const handleForcarRecalculo = useCallback(() => {
  setAppState(prev => ({
    ...prev,
    versaoCalculos: prev.versaoCalculos + 1
  }));
}, []);
```

## 📤 Sistema de Exportação

### Exportação Excel (ConsolidadoTab.tsx)
```typescript
const handleExportarExcel = () => {
  const workbook = XLSX.utils.book_new();
  
  // Resumo Executivo
  const resumoRows = [...];
  const shResumo = XLSX.utils.json_to_sheet(resumoRows);
  XLSX.utils.book_append_sheet(workbook, shResumo, 'Resumo');
  
  // Localidades
  const localidadeRows = [...];
  const shLoc = XLSX.utils.json_to_sheet(localidadeRows);
  XLSX.utils.book_append_sheet(workbook, shLoc, 'Localidade');
  
  // Tipos de Perfil
  const tipoRows = [...];
  const shTipo = XLSX.utils.json_to_sheet(tipoRows);
  XLSX.utils.book_append_sheet(workbook, shTipo, 'Tipo de Perfil');
  
  // Dados Detalhados
  const detalhesRows = [...];
  const shDetalhes = XLSX.utils.json_to_sheet(detalhesRows);
  XLSX.utils.book_append_sheet(workbook, shDetalhes, 'Detalhado');
  
  XLSX.writeFile(workbook, `${empresaNome}_MSP_FTE.xlsx`);
};
```

## 🎨 Sistema de Design

### Paleta de Cores
```css
:root {
  --primary: 221.2 83.2% 53.3%;
  --secondary: 210 40% 98%;
  --success: 142.1 76.2% 36.3%;
  --warning: 38 92% 50%;
  --destructive: 0 84.2% 60.2%;
}
```

### Componentes Base (Shadcn/ui)
- Button, Input, Label, Card, Badge
- Dialog, Tabs, Separator
- Table, Toast, Alert

## 🔒 Validações e Segurança

### Validações de Entrada
```typescript
// Validação de campos obrigatórios
if (!formData.nome.trim()) {
  toast({
    title: "Erro",
    description: "Nome da planilha é obrigatório.",
    variant: "destructive"
  });
  return;
}

// Validação de valores numéricos
if (formData.salarioBase <= 0) {
  toast({
    title: "Erro", 
    description: "Salário base deve ser maior que zero.",
    variant: "destructive"
  });
  return;
}
```

### Sanitização de Dados
```typescript
// Limpeza de strings
const nomeLimpo = formData.nome.trim();

// Validação de números
const salarioValido = Math.max(0, formData.salarioBase || 0);
```

## 🚀 Build e Deploy

### Scripts de Build
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0"
  }
}
```

### Configuração Vite
```typescript
// vite.config.ts
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

## 📱 Responsividade

### Breakpoints
```css
/* Tailwind CSS */
sm: 640px   /* Small devices */
md: 768px   /* Medium devices */
lg: 1024px  /* Large devices */
xl: 1280px  /* Extra large devices */
```

### Layout Adaptativo
```typescript
// Grid responsivo
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
```

## 🐛 Debug e Logs

### Sistema de Logs
```typescript
console.log('🔍 calcularDetalhamento: Processando planilha', planilha.nome);
console.log('💰 Salário com Adicionais:', salarioComAdicionais);
console.log('💼 Encargos Total:', encargos);
console.log('🎁 Benefícios Total:', beneficios);
```

### Debug de Cálculos
```typescript
// Logs detalhados para troubleshooting
console.log('🧮 CÁLCULO VALOR SEM IMPOSTOS - DETALHAMENTO:');
console.log('💰 Salário com Adicionais:', salarioComAdicionais);
console.log('💼 Encargos:', estimativaEncargos);
console.log('🎁 Total Benefícios:', totalBeneficios);
```

## 🔄 Fluxo de Dados

### 1. Entrada de Dados
```
Usuário → Interface → Estado Local → Estado Global
```

### 2. Processamento
```
Estado Global → Motor de Cálculos → Resultados
```

### 3. Exibição
```
Resultados → Componentes → Interface → Usuário
```

### 4. Persistência
```
Estado Global → Storage → LocalStorage → Backup
```

## 🎯 Melhorias Futuras

### Performance
- [ ] Virtualização de listas grandes
- [ ] Lazy loading de componentes
- [ ] Memoização avançada

### Funcionalidades
- [ ] Histórico de alterações
- [ ] Comparação de cenários
- [ ] Templates de planilhas
- [ ] Integração com APIs

### UX/UI
- [ ] Modo escuro
- [ ] Personalização de temas
- [ ] Atalhos de teclado
- [ ] Drag & drop

---

**Documentação Técnica v1.0.0** - MSP-FTE Professional
