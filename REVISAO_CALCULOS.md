# 🔍 Revisão Completa dos Cálculos - MSP Price Calculator

## Data: 05/10/2025

---

## ✅ 1. CÁLCULO DE ENCARGOS

### 📍 Locais onde são calculados:
1. **`src/utils/calculations.ts`** - Função `calcularEncargos()` (linha 215-305)
2. **`src/components/EncargosModal.tsx`** - `useMemo encargosCalculados` (linha 341-462)
3. **`src/components/PlanilhaModal.tsx`** - `useMemo totalEncargosModalPreview` (linha 417-494)

### 🎯 Base de Cálculo (DEVE SER IDÊNTICA EM TODOS):
```
Base = Salário Base + Sobre Aviso + Horas Extras + Adicional Noturno
```

### ⚠️ PROBLEMAS IDENTIFICADOS:

#### ❌ **Problema 1: Inconsistência na Base de Cálculo em `calculations.ts`**
**Arquivo:** `src/utils/calculations.ts` (linhas 215-258)

**Situação Atual:**
- Quando `planilha.encargos` existe, usa apenas `salarioBase` (linha 227-228)
- Deveria usar a base completa (salário + adicionais)

**Código Problemático:**
```typescript
// Linha 227-228
const sesiSescTerceiros = salarioBase * (percentualSesiSesc / 100);
const fgtsSalario = salarioBase * (percentualFgts / 100);

// Linha 231-236 - Provisões também usam apenas salarioBase
const ferias = (salarioBase / 3) / 12;
const avisoPrevio = salarioBase / 12;
// ... etc
```

**Correção Necessária:**
```typescript
// DEVE calcular a base completa primeiro
const valorHora = salarioBase / JORNADA_MENSAL;
const sobreAviso = planilha.sobreAvisoHoras ? valorHora * FATOR_SOBRE_AVISO * (planilha.sobreAvisoHoras || 0) : 0;
const horasExtras = planilha.horasExtrasHoras && planilha.horasExtrasFator ? 
  valorHora * (1 + (planilha.horasExtrasFator / 100)) * (planilha.horasExtrasHoras || 0) : 0;
const adicionalNoturno = planilha.adicionalNoturnoHoras && planilha.adicionalNoturnoDias && planilha.adicionalNoturnoPercentual ?
  valorHora * (planilha.adicionalNoturnoPercentual / 100) * (planilha.adicionalNoturnoDias * planilha.adicionalNoturnoHoras) : 0;

const baseEncargos = salarioBase + sobreAviso + horasExtras + adicionalNoturno;

// DEPOIS usar baseEncargos em todos os cálculos
const sesiSescTerceiros = baseEncargos * (percentualSesiSesc / 100);
const fgtsSalario = baseEncargos * (percentualFgts / 100);
const ferias = (baseEncargos / 3) / 12;
const avisoPrevio = baseEncargos / 12;
// ... etc
```

---

#### ❌ **Problema 2: Uso de `??` em vez de `||` para valores padrão**
**Arquivo:** `src/utils/calculations.ts` (linhas 222-224)

**Situação Atual:**
```typescript
const percentualSesiSesc = e.terceiros ?? 7.0;
const seguroAcidente = e.seguroAcidente ?? SEGURO_ACIDENTE_FIXO;
const percentualFgts = e.fgts ?? 8.0;
```

**Problema:** O operador `??` (nullish coalescing) só retorna o valor padrão se for `null` ou `undefined`. Se o valor for `0` (zero), ele usa o `0` em vez do padrão.

**Correção Necessária:**
```typescript
const percentualSesiSesc = e.terceiros || 7.0;
const seguroAcidente = e.seguroAcidente || SEGURO_ACIDENTE_FIXO;
const percentualFgts = e.fgts || 8.0;
```

---

#### ✅ **Status dos Componentes:**

**EncargosModal.tsx** ✅ CORRETO
- Usa `baseEncargos = salarioBase + sobreAviso + horasExtras + adicionalNoturno` (linha 364)
- Aplica corretamente em todos os cálculos (linhas 368-413)

**PlanilhaModal.tsx** ✅ CORRETO
- Usa `baseEncargosCard = salarioBase + sobreAviso + horasExtras + adicionalNoturno` (linha 433)
- Aplica corretamente em todos os cálculos (linhas 438-455)
- Usa `||` para valores padrão (linhas 437, 440, 442) ✅

---

## ✅ 2. CÁLCULO DE BENEFÍCIOS

### 📍 Local: `src/utils/calculations.ts` - Função `calcularBeneficios()` (linha 406-479)

### ✅ Status: **CORRETO**
- Benefícios individuais da planilha
- Assistência médica (individual ou global)
- Insumos detalhados (VT/AM personalizados)
- Insumos adicionais (calculados automaticamente)
- Benefícios globais (quando `usarBeneficiosGlobais = true`)

**Nenhuma correção necessária.**

---

## ✅ 3. CÁLCULO DE DESPESAS ADMINISTRATIVAS

### 📍 Local: `src/utils/calculations.ts` - Função `calcularDespesasAdm()` (linha 500-513)

### ❌ Status: **CORRIGIDO**

**Problema:** A base de cálculo estava usando apenas `salarioBase` quando deveria incluir os adicionais.

**Antes:**
```typescript
// Linha 119
const despesasAdm = calcularDespesasAdm(planilha, salarioBase, encargos);

// Função (linha 498-510)
function calcularDespesasAdm(planilha: PlanilhaInterna, salarioBase: number, encargos: number): number {
  if (planilha.despesasAdmPercentual) {
    return (salarioBase + encargos) * (planilha.despesasAdmPercentual / 100);
  }
  return 0;
}
```

**Depois:**
```typescript
// Linha 120-121
const baseParaDespesasAdm = salarioBase + sobreAviso + horasExtras + adicionalNoturno;
const despesasAdm = calcularDespesasAdm(planilha, baseParaDespesasAdm, encargos);

// Função (linha 500-513)
function calcularDespesasAdm(planilha: PlanilhaInterna, baseParaDespesas: number, encargos: number): number {
  if (planilha.despesasAdmPercentual) {
    return (baseParaDespesas + encargos) * (planilha.despesasAdmPercentual / 100);
  }
  return 0;
}
```

**Fórmula Correta:**
```
Despesas Adm = (Salário Base + Sobre Aviso + Horas Extras + Adicional Noturno + Encargos) * Percentual
```

**Nota:** Remuneração Estratégica NÃO entra na base de despesas administrativas.

---

## ✅ 4. FORMAÇÃO DE PREÇO (BASE DE CUSTOS)

### 📍 Local: `src/utils/calculations.ts` - Função `calcularDetalhamento()` (linha 78-184)

### ✅ Status: **CORRETO**
```typescript
// Linha 108
const salarioComAdicionais = salarioBase + remuneracaoEstrategica + adicionalNoturno + horasExtras + sobreAviso;

// Linha 123
const baseCustos = salarioComAdicionais + encargos + beneficios + despesasAdm;
```

**Nenhuma correção necessária.**

---

## ✅ 5. CÁLCULO DE IMPOSTOS

### 📍 Local: `src/utils/calculations.ts` - Função `calcularImpostos()` (linha 540-577)

### ✅ Status: **CORRETO**
- Calcula sobre a receita bruta (preço com comissões)
- Soma todos os percentuais configurados
- Retorna valor e alíquota total

**Nenhuma correção necessária.**

---

## ✅ 6. CÁLCULO DE COMISSÕES

### 📍 Local: `src/utils/calculations.ts` - Função `calcularComissoes()` (linha 489-538)

### ✅ Status: **CORRETO**
- Gerente: percentual sobre base de custos
- Account: percentual sobre (base + gerente)
- Comissão total = gerente + account

**Nenhuma correção necessária.**

---

## ✅ 7. CÁLCULO DE DISSÍDIO

### 📍 Local: `src/utils/calculations.ts` - Função `calcularDissidio()` (linha 579-614)

### ✅ Status: **CORRETO**
- Base: salário + sobre aviso + adicional noturno + horas extras + encargos
- Considera mês de início e duração do projeto
- Calcula fração do período até dezembro

**Nenhuma correção necessária.**

---

## 📋 RESUMO DAS CORREÇÕES NECESSÁRIAS

### 🔴 CRÍTICO - Corrigir Imediatamente:

1. **`src/utils/calculations.ts` - Função `calcularEncargos()`** ✅ CORRIGIDO
   - ✅ Linha 227-250: Usar `baseEncargos` (salário + adicionais) em vez de apenas `salarioBase`
   - ✅ Linha 222-224: Trocar `??` por `||` para valores padrão

2. **`src/utils/calculations.ts` - Função `calcularDespesasAdm()`** ✅ CORRIGIDO
   - ✅ Linha 119-121: Usar `baseParaDespesasAdm` (salário + adicionais) em vez de apenas `salarioBase`
   - ✅ Linha 500-513: Atualizar parâmetro e comentários da função

### 🟡 OBSERVAÇÕES:

2. **Cobertura de Férias**
   - ✅ Implementado corretamente em todos os locais
   - ✅ Usa `localStorage` para sincronização em tempo real
   - ✅ Fórmula: `(base + base * 0.4489) / 12`

3. **INSS Patronal**
   - ✅ Sempre 20% sobre a base de encargos
   - ✅ Consistente em todos os locais

4. **Seguro Acidente**
   - ✅ Valor fixo de R$ 8,50 (editável no modal)
   - ✅ Consistente em todos os locais

---

## 🎯 PLANO DE AÇÃO

### Prioridade 1: Corrigir `calculations.ts`
1. Modificar função `calcularEncargos()` para usar base completa
2. Trocar `??` por `||` nos valores padrão
3. Testar com diferentes cenários

### Prioridade 2: Validação
1. Testar com salário base = R$ 9.000
2. Testar com adicionais (sobre aviso, horas extras, adicional noturno)
3. Comparar valores entre:
   - EncargosModal
   - Card-Cálculos (PlanilhaModal)
   - Cálculo do núcleo (calculations.ts)

### Prioridade 3: Documentação
1. Atualizar documentação técnica
2. Adicionar exemplos de cálculo
3. Documentar fórmulas utilizadas

---

## 📊 TABELA DE CONSISTÊNCIA

| Componente | Base Correta | Valores Padrão | Status |
|------------|--------------|----------------|--------|
| **EncargosModal** | ✅ Sim | ✅ Sim (`\|\|`) | ✅ OK |
| **PlanilhaModal** | ✅ Sim | ✅ Sim (`\|\|`) | ✅ OK |
| **calculations.ts** | ❌ Não | ❌ Não (`??`) | ❌ CORRIGIR |

---

## 🧪 CASOS DE TESTE RECOMENDADOS

### Teste 1: Salário Simples
- Salário Base: R$ 9.000
- Sem adicionais
- **Esperado:** Encargos = R$ 5.822,75 (64,7%)

### Teste 2: Com Sobre Aviso
- Salário Base: R$ 9.000
- Sobre Aviso: 40 horas
- **Esperado:** Base = R$ 9.000 + (9.000/220 * 0.30 * 40) = R$ 9.490,91
- **Encargos:** 64,7% de R$ 9.490,91 = R$ 6.140,62

### Teste 3: Com Todos os Adicionais
- Salário Base: R$ 9.000
- Sobre Aviso: 40 horas
- Horas Extras: 20 horas (50%)
- Adicional Noturno: 5 dias x 7 horas (20%)
- **Esperado:** Calcular base total e aplicar 64,7%

---

## 📝 NOTAS FINAIS

- Todos os cálculos devem usar a **mesma base** (salário + adicionais)
- Valores padrão devem usar `||` para incluir `0` como falsy
- Cobertura de férias é opcional e controlada por flag
- INSS Patronal sempre 20% sobre a base
- Total de encargos aproximadamente 64,7% da base (sem cobertura de férias)

---

**Revisado por:** Assistente IA  
**Data:** 05/10/2025  
**Versão:** 1.0
