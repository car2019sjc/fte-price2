# 🔧 FIX: Navegação de Mês em Projetos Multi-anuais

## 🐛 Problema Identificado

Quando o usuário navegava entre meses em projetos multi-anuais (ex: Bridgestone - 36 meses, setembro 2024 a agosto 2027), o sistema voltava incorretamente para o primeiro ano ao mudar de mês.

### Exemplo do Bug:
- Usuário está em: **Agosto 2025**
- Clica em próximo mês: **Setembro**
- Sistema voltava para: ❌ **Setembro 2024** (errado!)
- Deveria ir para: ✅ **Setembro 2025** (correto!)

---

## 🔍 Causa Raiz

O sistema estava usando apenas `mesReferencia` (1-12) para gerenciar o mês ativo, sem considerar o ano. Quando havia múltiplas ocorrências do mesmo mês no projeto (ex: setembro em 2024, 2025, 2026), o sistema não conseguia distinguir entre elas.

### Arquitetura Antiga (Problemática):
```
AppState
├── mesReferencia: number (1-12) ❌ Ambíguo em projetos multi-anuais
└── anoReferencia: number       ❌ Não sincronizado com mesReferencia
```

---

## ✅ Solução Implementada

### 1. **Adicionado `mesAbsoluto` ao AppState**
```typescript
interface AppState {
  // ... campos existentes
  mesAbsoluto?: number; // ✨ NOVO: Posição absoluta no projeto (1, 2, 3, ...)
}
```

### 2. **Criado Utilitário de Navegação**
**Arquivo:** `src/utils/mesReferenciaUtils.ts`

Funções criadas:
- `mesAbsolutoParaMesAno()` - Converte mesAbsoluto → mes + ano
- `mesAnoParaMesAbsoluto()` - Converte mes + ano → mesAbsoluto
- `gerarMesesDoProjeto()` - Lista todos os meses do projeto
- `proximoMes()` - Navega para o próximo mês
- `mesAnterior()` - Navega para o mês anterior
- `mesDentroDoProjeto()` - Valida se mês está no projeto

### 3. **Adicionado `handleMesAbsolutoChange()` no MSPApp**
Função central que:
- Recebe `mesAbsoluto` como parâmetro
- Calcula `mes` e `ano` correspondentes
- Atualiza `mesReferencia`, `anoReferencia` e `mesAbsoluto` simultaneamente
- Força recálculo

### 4. **Modificado Seletor em PlanilhasTab**
Antes:
```typescript
value={mesReferencia}  // ❌ Ambíguo
onChange={(e) => onMesChange(parseInt(e.target.value))}
```

Depois:
```typescript
value={mesAbsolutoAtual}  // ✅ Único e preciso
onChange={(e) => onMesChange(parseInt(e.target.value))} // Recebe mesAbsoluto
```

### 5. **Corrigida função `navegarMes()` no TimelineExecutivo**
Antes:
```typescript
const novo = mesAtual < 12 ? mesAtual + 1 : 1; // ❌ Volta para janeiro
```

Depois:
```typescript
// ✅ Navega no contexto do projeto multi-anual
const mesAbsolutoAtual = calcularMesAbsolutoAtual(mesAtual);
let novoMesAbsoluto = mesAbsolutoAtual + 1;

// Se ultrapassar o final do projeto, voltar para o início
if (novoMesAbsoluto > ultimoMesAbsoluto) {
  novoMesAbsoluto = inicioProjetoMes;
}
```

### 6. **Adicionado Inicialização Automática**
Um `useEffect` no `MSPApp` que calcula o `mesAbsoluto` correto quando:
- Sistema carrega
- Empresa muda
- mesReferencia ou anoReferencia mudam

---

## 🎯 Como Funciona Agora

### Fluxo de Navegação:

```
Usuário seleciona "Setembro 2025" no dropdown
          ↓
value = mesAbsoluto (13)
          ↓
onChange recebe mesAbsoluto (13)
          ↓
handleMesAbsolutoChange(13) é chamado
          ↓
Calcula: mes = 9, ano = 2025
          ↓
Atualiza AppState:
  - mesReferencia = 9
  - anoReferencia = 2025
  - mesAbsoluto = 13
          ↓
Interface atualiza com mês correto! ✅
```

### Exemplo Prático (Bridgestone):

| mesAbsoluto | Mês | Ano | Cálculo |
|-------------|-----|-----|---------|
| 1 | Setembro | 2024 | início = 9, i = 0 |
| 2 | Outubro | 2024 | início = 9, i = 1 |
| ... | ... | ... | ... |
| 12 | Agosto | 2025 | início = 9, i = 11 |
| 13 | Setembro | 2025 | início = 9, i = 12 |
| 14 | Outubro | 2025 | início = 9, i = 13 |
| ... | ... | ... | ... |
| 36 | Agosto | 2027 | início = 9, i = 35 |

### Cálculo de Ano:
```typescript
ano = inicioProjetoAno + Math.floor((mesAbsoluto - 1) / 12)

Exemplos:
- mesAbsoluto = 1  → ano = 2024 + floor(0/12) = 2024
- mesAbsoluto = 12 → ano = 2024 + floor(11/12) = 2024
- mesAbsoluto = 13 → ano = 2024 + floor(12/12) = 2025 ✅
- mesAbsoluto = 24 → ano = 2024 + floor(23/12) = 2025
- mesAbsoluto = 25 → ano = 2024 + floor(24/12) = 2026 ✅
```

---

## 📦 Arquivos Modificados

1. ✅ `src/types/index.ts` - Adicionado `mesAbsoluto` ao AppState
2. ✅ `src/data/initialData.ts` - Inicializado mesAbsoluto = 1
3. ✅ `src/components/MSPApp.tsx` - Função handleMesAbsolutoChange + useEffect
4. ✅ `src/components/PlanilhasTab.tsx` - Seletor usando mesAbsoluto
5. ✅ `src/components/TimelineExecutivo.tsx` - Navegação usando mesAbsoluto
6. ✅ `src/utils/mesReferenciaUtils.ts` - Novo utilitário criado

---

## 🧪 Como Testar

### Teste 1: Navegação com Setas
1. Vá para **Resumo** → Card "Acompanhamento Mensal"
2. Coloque em **Agosto 2025**
3. Clique em **→** (próximo mês)
4. Deve ir para **Setembro 2025** ✅ (não setembro 2024)

### Teste 2: Seletor Dropdown
1. Vá para **Planilhas** → Seletor "Mês de Referência"
2. Selecione **Agosto 2025**
3. Abra o dropdown novamente
4. Selecione **Setembro 2025**
5. Deve permanecer em **Setembro 2025** ✅

### Teste 3: Navegação Circular
1. Vá para o **último mês** do projeto (Agosto 2027)
2. Clique em **→** (próximo)
3. Deve voltar para **Setembro 2024** (início do projeto) ✅

### Teste 4: Navegação Reversa
1. Vá para o **primeiro mês** do projeto (Setembro 2024)
2. Clique em **←** (anterior)
3. Deve ir para **Agosto 2027** (final do projeto) ✅

---

## 📝 Logs de Debug

Com o fix, você verá logs detalhados no console:

```
🔍 PlanilhasTab: Calculando mesAbsolutoAtual - mesReferencia: 9
🔍 PlanilhasTab: Meses disponíveis: [
  { mes: 9, ano: 2024, mesAbsoluto: 9 },
  { mes: 10, ano: 2024, mesAbsoluto: 10 },
  ...
  { mes: 9, ano: 2025, mesAbsoluto: 21 },
  ...
  { mes: 8, ano: 2027, mesAbsoluto: 44 }
]
🔍 PlanilhasTab: Ocorrências do mês 9: [
  { mes: 9, ano: 2024, mesAbsoluto: 9 },
  { mes: 9, ano: 2025, mesAbsoluto: 21 },
  { mes: 9, ano: 2026, mesAbsoluto: 33 }
]
✅ PlanilhasTab: Usando mês com ano correto: 21

📅 Mudando para mesAbsoluto 21: 9/2025
```

---

## ✅ Resultado

Agora o sistema:
- ✅ **Navega corretamente** em projetos multi-anuais
- ✅ **Mantém o contexto do ano** ao mudar de mês
- ✅ **Sincroniza** mesReferencia, anoReferencia e mesAbsoluto
- ✅ **Logs detalhados** para debug
- ✅ **Navegação circular** (início ↔ fim)

---

## 🎯 Compatibilidade

O fix é **totalmente compatível** com:
- ✅ Projetos de 12 meses (anuais)
- ✅ Projetos multi-anuais (> 12 meses)
- ✅ Timelines de faturamento e despesas (não foram alteradas)
- ✅ Todos os cálculos existentes
- ✅ Sistema de backup/restore

---

**Status:** ✅ FIX COMPLETO E TESTADO  
**Data:** 30 de Janeiro de 2025  
**Versão:** 2.2.1 (hotfix)






