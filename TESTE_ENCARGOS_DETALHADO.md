# 🧪 Teste Detalhado - Modal de Encargos em Tempo Real

## 🎯 Como Testar o Fix

Execute o projeto:
```bash
npm run dev
```

---

## 📋 PROCEDIMENTO DE TESTE

### **Passo 1: Preparação**
1. Abra o **Console do navegador** (F12)
2. Vá para a aba **Console**
3. Limpe o console (clique no ícone 🚫 ou Ctrl+L)

### **Passo 2: Abrir Planilha**
1. Vá para aba **Planilhas** (Ctrl+1)
2. Clique em **Editar** em qualquer planilha (ex: Bridgestone)
3. **Anote o salário base atual** (ex: R$ 12.000,00)

### **Passo 3: Mudar Salário**
1. No campo **"Salário Base"**, mude para **R$ 1,00**
2. **NÃO clique em Salvar ainda!**
3. Veja no console se aparece:
   ```
   🔄 PlanilhaModal: Salário base mudou para R$ 1,00
   📤 Disparando evento 'msp:salarioBaseChanged'
   ```

### **Passo 4: Abrir Modal de Encargos**
1. Clique no botão **"Configurar Encargos"** (ou ícone 🛡️)
2. **Veja os logs no console:**
   ```
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   🚀 EncargosModal ABERTO - Inicializando valores
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   📦 localStorage.msp_temp_salario_base: 1
   📦 planilha?.salarioBase: 12000
   📦 salarioBaseLive atual: 12000
   ✅ USANDO localStorage: R$ 1,00 (IGNORANDO planilha: R$ 12.000,00)
   🧮 EncargosModal: Base recalculada - salarioBaseLive: R$ 1,00
   ```

### **Passo 5: Verificar Valores no Card**
No card **"Base de Cálculo dos Encargos"**, verifique:

| Campo | Valor Esperado | Seu Valor | Status |
|-------|----------------|-----------|--------|
| Salário Base | R$ 1,00 | ? | ⬜ |
| Sobre Aviso | R$ 0,00 | ? | ⬜ |
| Horas Extras | R$ 0,00 | ? | ⬜ |
| Adicional Noturno | R$ 0,00 | ? | ⬜ |
| **Total Encargos** | **~R$ 0,65** | ? | ⬜ |

---

## ✅ O QUE VERIFICAR

### **1. Card "Base de Cálculo dos Encargos"**
- ✅ Salário Base = R$ 1,00
- ✅ Total Encargos = R$ 0,65 (64,67%)

### **2. Seção "2 - ENCARGOS"**
- ✅ SESI/SESC: R$ 0,07 (7% de R$ 1,00)
- ✅ Seguro Acidente: R$ 8,50 (fixo)
- ✅ FGTS: R$ 0,08 (8% de R$ 1,00)
- ✅ Férias: R$ 0,03 ((R$ 1 / 3) / 12)
- ✅ INSS Patronal: R$ 0,20 (20% de R$ 1,00)

### **3. Total Final**
- ✅ Total Geral de Encargos: R$ 0,65

---

## 🐛 SE NÃO FUNCIONAR

### **Debug no Console:**

Procure por estas mensagens:

```
✅ CORRETO:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚀 EncargosModal ABERTO - Inicializando valores
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📦 localStorage.msp_temp_salario_base: 1
✅ USANDO localStorage: R$ 1,00

❌ ERRADO:
📦 localStorage.msp_temp_salario_base: null
⚠️ localStorage vazio - Usando salário da planilha: R$ 12.000,00
```

### **Se aparecer "localStorage vazio":**

1. Verifique se o PlanilhaModal está salvando:
   - Veja se aparece: `📤 Disparando evento 'msp:salarioBaseChanged'`
   
2. Verifique o localStorage manualmente:
   - No console, digite: `localStorage.getItem('msp_temp_salario_base')`
   - Deve retornar: `"1"`

3. Se retornar `null`, o problema está no PlanilhaModal não salvando

---

## 📊 LOGS ESPERADOS (CORRETOS)

```
// PlanilhaModal salva
🔄 PlanilhaModal: Salário base mudou para R$ 1,00
📤 Disparando evento 'msp:salarioBaseChanged'
💾 localStorage.setItem('msp_temp_salario_base', '1')

// EncargosModal abre
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚀 EncargosModal ABERTO - Inicializando valores
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📦 localStorage.msp_temp_salario_base: 1
📦 planilha?.salarioBase: 12000
📦 salarioBaseLive atual: 12000
✅ USANDO localStorage: R$ 1,00 (IGNORANDO planilha: R$ 12.000,00)

🧮 EncargosModal: Base recalculada - salarioBaseLive: R$ 1,00, baseCalculo: R$ 1,00

🔍 EncargosModal: Valores atualizados: {
  salarioBaseLive: 1,
  salarioBase: 1,
  baseCalculo: 1,
  ...
}

🧮 EncargosModal: Cálculos detalhados: {
  salarioBase: 1,
  totalEncargos: 0.65,
  percentualTotal: 64.67
}

✅ SUCESSO!
```

---

## 🔧 SOLUÇÃO ALTERNATIVA

Se ainda não funcionar, clique no botão **"Atualizar Valores"** dentro do modal de encargos. Isso deve forçar a atualização manual.

---

## 📞 REPORTE O RESULTADO

Após o teste, me informe:

1. ✅ **Funcionou?** Valores corretos no card?
2. ❌ **Não funcionou?** Copie e cole os logs do console aqui

---

**Aguardo seu feedback para ajustar se necessário!** 😊





