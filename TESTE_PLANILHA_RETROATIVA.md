# 🧪 Teste - Planilha Retroativa com Faturamento Automático

## 🎯 Como Testar

Execute:
```bash
npm run dev
```

---

## 📋 PROCEDIMENTO DE TESTE

### **Cenário: Planilha Retroativa (meses anteriores)**

**Exemplo:** Hoje é 30/01/2025, vou criar uma planilha que começou em Set/2024

---

### **Passo 1: Criar Planilha Retroativa**

1. Vá para **Planilhas** (`Ctrl+1`)
2. Clique em **"Nova Planilha"** (`Ctrl+Shift+P`)
3. Configure:
   - **Nome:** "Projeto Retroativo"
   - **Salário Base:** R$ 5.000,00
   - **Duração do Projeto:** 12 meses
   - **Mês de Início:** 9 (Setembro)
   - **Ano de Início:** 2024
4. **Salve a planilha**

---

### **Passo 2: Verificar Console (F12)**

Abra o Console e procure por:

```
🤖 ResumoTab: Atualizando faturamento automaticamente {
  mesesGerados: 12,
  mesesExistentes: 0,
  temDiferencas: true,
  tamanhoMudou: true,
  amostra: [
    { mes: 9, ano: 2024, valor: "...", tipo: "Real" },
    { mes: 10, ano: 2024, valor: "...", tipo: "Real" },
    { mes: 11, ano: 2024, valor: "...", tipo: "Real" }
  ]
}
```

---

### **Passo 3: Verificar Faturamento**

1. Vá para **Resumo** (`Ctrl+4`)
2. Clique em **"Gerenciar Faturamento"**
3. **Verifique se os meses estão preenchidos:**

**Esperado para Set/2024 - Ago/2025:**

| Mês | Ano | Status | Valor | Observação |
|-----|-----|--------|-------|------------|
| Set | 2024 | ✅ Real | ~R$ 32.335,00 | Faturamento Real - Gerado automaticamente |
| Out | 2024 | ✅ Real | ~R$ 32.335,00 | Faturamento Real - Gerado automaticamente |
| Nov | 2024 | ✅ Real | ~R$ 32.335,00 | Faturamento Real - Gerado automaticamente |
| Dez | 2024 | ✅ Real | ~R$ 32.335,00 | Faturamento Real - Gerado automaticamente |
| Jan | 2025 | ✅ Real | ~R$ 32.335,00 | Faturamento Real - Gerado automaticamente |
| Fev | 2025 | 📊 Previsto | ~R$ 32.335,00 | Faturamento Previsto - Gerado automaticamente |
| Mar | 2025 | 📊 Previsto | ~R$ 32.335,00 | Faturamento Previsto - Gerado automaticamente |
| ... | ... | 📊 Previsto | ... | ... |
| Ago | 2025 | 📊 Previsto | ~R$ 32.335,00 | Faturamento Previsto - Gerado automaticamente |

---

### **Passo 4: Criar Perfil**

1. Vá para **Perfis** (`Ctrl+2`)
2. Crie um perfil:
   - Nome: "Analista Retroativo"
   - Planilha: "Projeto Retroativo"
   - FTEs: 1,0
3. **Salve**

---

### **Passo 5: Verificar Atualização**

1. Console deve mostrar:
   ```
   🤖 ResumoTab: Atualizando faturamento automaticamente (planilhas mudaram)
   ```

2. Volte para **"Gerenciar Faturamento"**

3. ✅ **Valores devem estar atualizados** (maiores, pois agora tem 1 FTE)

---

## 🐛 SE NÃO FUNCIONAR

### **Debug no Console:**

Procure por estas mensagens:

**✅ CORRETO:**
```
🤖 ResumoTab: Atualizando faturamento automaticamente
  mesesGerados: 12
  temDiferencas: true
  amostra: [ ... 3 meses com valores ... ]
```

**❌ PROBLEMA:**
```
🔒 ResumoTab: Faturamento não mudou - mantendo dados existentes
```

Se aparecer "não mudou", significa que o sistema achou que não havia diferenças.

---

### **Verificação Manual:**

1. **No console, verifique:**
   ```javascript
   // Ver faturamento atual
   JSON.parse(localStorage.getItem('msp-fte-data')).empresas[0].faturamentoMensal
   ```

2. **Deve mostrar array com 12 meses:**
   ```javascript
   [
     { mes: 9, ano: 2024, mesAbsoluto: 9, nome: "Setembro 2024", valor: 32335, ... },
     { mes: 10, ano: 2024, mesAbsoluto: 10, nome: "Outubro 2024", valor: 32335, ... },
     ...
   ]
   ```

3. **Se estiver vazio `[]`:**
   - O useEffect não foi acionado
   - Ou a condição de mudança não foi detectada

---

### **Forçar Atualização:**

Se o automático não funcionou:

1. Vá para **"Gerenciar Faturamento"**
2. Clique no botão verde **"Preencher Automaticamente"**
3. Clique em **"Salvar Timeline"**
4. ✅ Deve preencher manualmente

---

## 📊 LOGS ESPERADOS

### **Ao criar planilha retroativa:**

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🤖 PREENCHIMENTO AUTOMÁTICO DE FATURAMENTO
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📅 Projeto: Setembro 2024 - Agosto 2025 (12 meses)
📅 Data atual: 30/01/2025

Gerando faturamento:
├─ Setembro 2024 (mesAbsoluto 9): R$ 32.335,00 [Real] ✅
├─ Outubro 2024 (mesAbsoluto 10): R$ 32.335,00 [Real] ✅
├─ Novembro 2024 (mesAbsoluto 11): R$ 32.335,00 [Real] ✅
├─ Dezembro 2024 (mesAbsoluto 12): R$ 32.335,00 [Real] ✅
├─ Janeiro 2025 (mesAbsoluto 13): R$ 32.335,00 [Real] ✅
├─ Fevereiro 2025 (mesAbsoluto 14): R$ 32.335,00 [Previsto] 📊
├─ Março 2025 (mesAbsoluto 15): R$ 32.335,00 [Previsto] 📊
...
└─ Agosto 2025 (mesAbsoluto 20): R$ 32.335,00 [Previsto] 📊

🤖 ResumoTab: Atualizando faturamento automaticamente
  mesesGerados: 12
  mesesExistentes: 0
  temDiferencas: true
  tamanhoMudou: true

✅ Faturamento salvo automaticamente!
```

---

## 🔍 PONTOS DE VERIFICAÇÃO

**Checklist:**

- ⬜ Console mostra "Atualizando faturamento automaticamente"?
- ⬜ `mesesGerados` = número correto de meses do projeto?
- ⬜ `amostra` mostra valores preenchidos?
- ⬜ Modal de faturamento mostra todos os meses?
- ⬜ Meses anteriores marcados como "Real"?
- ⬜ Meses futuros marcados como "Previsto"?

---

## 📞 REPORTE O RESULTADO

Me informe:

1. **Funcionou?**
   - ✅ Meses retroativos preenchidos?
   - ✅ Classificação Real/Previsto correta?

2. **Não funcionou?**
   - ❌ Copie os logs do console
   - ❌ Informe quantos meses foram criados
   - ❌ Verifique se o modal está vazio

---

## 🔧 SOLUÇÃO ALTERNATIVA

Se o automático não funcionar, use o **botão manual**:

1. **"Gerenciar Faturamento"**
2. **"Preencher Automaticamente"** (verde)
3. **"Salvar Timeline"**

---

**Aguardo seu feedback!** 😊




