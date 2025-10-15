# 🧪 TESTE: Despesas Administrativas

## 📋 DADOS DO SEU EXEMPLO

**Card-Cálculos atual:**
- Salário Base: R$ 9.000,00
- Rem. Estratégica: R$ 5.000,00
- Adicionais (Sobre Aviso, Horas Extras, Adicional Noturno): R$ 0,00
- Encargos: R$ 5.822,75
- **Despesas Adm exibidas:** R$ 1.750,04 ❌
- Percentual: 11%

---

## ✅ CÁLCULO CORRETO (APÓS CORREÇÕES)

### Fórmula:
```
Base = Salário Base + Sobre Aviso + Horas Extras + Adicional Noturno
Despesas Adm = (Base + Encargos) × Percentual
```

### Cálculo:
```
Base = 9.000 + 0 + 0 + 0 = 9.000
Base + Encargos = 9.000 + 5.822,75 = 14.822,75
Despesas Adm = 14.822,75 × 11% = 1.630,50 ✅
```

---

## 🔍 COMO TESTAR

### 1. **Limpar Cache do Navegador**
   - Pressione `Ctrl + Shift + Delete` (Windows) ou `Cmd + Shift + Delete` (Mac)
   - Selecione "Imagens e arquivos em cache"
   - Clique em "Limpar dados"
   - **OU** use `Ctrl + F5` para recarregar forçando atualização

### 2. **Abrir Console do Navegador**
   - Pressione `F12`
   - Vá para a aba "Console"

### 3. **Abrir a Planilha**
   - Abra a planilha com os dados acima
   - Salário: R$ 9.000
   - Percentual Desp. Adm: 11%

### 4. **Verificar Logs no Console**
   Procure por estas linhas:
   ```
   🏢 [DEBUG] Base para Despesas Adm: salarioBase(9000) + sobreAviso(0) + horasExtras(0) + adicionalNoturno(0) = 9000
   🏢 [DEBUG] Base + Encargos: 9000 + 5822.75 = 14822.75
   🏢 [DEBUG] Percentual: 11%
   🏢 Despesas Adm: R$ 1630.50
   ```

### 5. **Verificar Valor no Card**
   - O Card-Cálculos deve exibir:
   ```
   🏢 Despesas Administrativas
   Total Despesas Adm: R$ 1.630,50 ✅
   Percentual: 11%
   ```

---

## ❌ SE AINDA MOSTRAR R$ 1.750,04

Isso significa que o navegador está usando código em cache. Soluções:

### Opção 1: Hard Refresh
```
Windows: Ctrl + Shift + R
Mac: Cmd + Shift + R
```

### Opção 2: Limpar Cache Completo
1. Feche TODAS as abas do aplicativo
2. Limpe o cache do navegador
3. Feche e reabra o navegador
4. Abra o aplicativo novamente

### Opção 3: Modo Anônimo
1. Abra uma janela anônima/privada
2. Acesse o aplicativo
3. Teste novamente

---

## 📊 TABELA DE COMPARAÇÃO

| Item | Valor Antigo (Errado) | Valor Novo (Correto) | Diferença |
|------|----------------------|---------------------|-----------|
| Base | R$ 15.909,45 | R$ 14.822,75 | -R$ 1.086,70 |
| Despesas Adm (11%) | R$ 1.750,04 ❌ | R$ 1.630,50 ✅ | -R$ 119,54 |

**Economia por FTE/mês:** R$ 119,54

---

## 🧮 TESTE COM ADICIONAIS

Para validar completamente, teste também com adicionais:

### Exemplo:
- Salário Base: R$ 9.000
- Sobre Aviso: 40 horas
- Percentual Desp. Adm: 11%

**Cálculo esperado:**
```
Valor/Hora = 9.000 / 220 = 40,91
Sobre Aviso = 40,91 × 0,30 × 40 = 490,91
Base = 9.000 + 490,91 = 9.490,91
Encargos (64,7%) = 9.490,91 × 0,647 = 6.140,62
Base + Encargos = 9.490,91 + 6.140,62 = 15.631,53
Despesas Adm = 15.631,53 × 11% = 1.719,47 ✅
```

---

## 📝 NOTAS IMPORTANTES

1. **Remuneração Estratégica NÃO entra** na base de despesas administrativas
2. **Valor Adicional NÃO entra** na base de despesas administrativas (é aplicado no final)
3. **Apenas entram:**
   - ✅ Salário Base
   - ✅ Sobre Aviso
   - ✅ Horas Extras
   - ✅ Adicional Noturno
   - ✅ Encargos

---

## ✅ CHECKLIST

- [ ] Cache do navegador limpo
- [ ] Console aberto (F12)
- [ ] Planilha aberta com salário R$ 9.000
- [ ] Logs de debug visíveis no console
- [ ] Valor correto exibido: R$ 1.630,50
- [ ] Teste com adicionais realizado
- [ ] Valores consistentes em todos os locais

---

**Data:** 05/10/2025  
**Versão:** 1.0  
**Status:** Pronto para teste


