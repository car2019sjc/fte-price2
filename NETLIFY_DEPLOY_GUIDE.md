# Guia de Deploy no Netlify - MSP-FTE Professional

## 🚀 Configuração do Deploy

### 1. Configurações de Build no Netlify

Acesse o painel do Netlify e configure:

```
Build command: npm run build
Publish directory: dist
Node version: 18
```

### 2. Variáveis de Ambiente (Opcional)

No painel do Netlify, adicione:

```
VITE_APP_TITLE=MSP-FTE Professional
VITE_APP_VERSION=1.0.0
```

### 3. Verificar Logs de Build

Para ver os logs **reais** de build:

1. Acesse **Site overview** → **Deploys**
2. Clique no deploy mais recente
3. Clique em **Deploy log** (não no preview)
4. Procure por erros relacionados ao **npm** ou **vite**

## 🔍 Diagnosticando Problemas

### Erros Comuns e Soluções

#### 1. Erro de MIME Type (RESOLVIDO)
```
Expected a JavaScript-or-Wasm module script but the server responded with a MIME type of "application/octet-stream"
```
✅ **Status**: Corrigido com arquivos `netlify.toml` e `public/_headers`

#### 2. Erro de Build
```
Build failed: npm run build
```
**Soluções**:
- Verificar se todas as dependências estão no `package.json`
- Verificar se o Node.js versão 18 está configurado
- Verificar se não há erros de TypeScript

#### 3. Erro de Dependências
```
Module not found: Can't resolve
```
**Soluções**:
- Executar `npm install` localmente
- Verificar se todas as dependências estão instaladas
- Verificar se não há conflitos de versão

### 4. Erros de Analytics (NÃO SÃO DO SEU PROJETO)

Os erros que você está vendo são **normais** e **não afetam** seu app:

```
Failed to load resource: net::ERR_BLOCKED_BY_CLIENT
```

**Estes são**:
- Extensões do navegador (ad-blockers)
- Scripts de analytics do Netlify
- Extensões de segurança

## 🛠️ Comandos para Testar Localmente

### 1. Testar Build de Produção
```bash
npm run build
npm run preview
```

### 2. Verificar se o Build Funciona
```bash
# Limpar cache
rm -rf node_modules package-lock.json
npm install
npm run build
```

### 3. Verificar Dependências
```bash
npm audit
npm outdated
```

## 📋 Checklist de Deploy

### Antes do Deploy
- [ ] `npm run build` funciona localmente
- [ ] `npm run preview` mostra o app funcionando
- [ ] Não há erros de TypeScript
- [ ] Todas as dependências estão no `package.json`

### Durante o Deploy
- [ ] Build command: `npm run build`
- [ ] Publish directory: `dist`
- [ ] Node version: `18`
- [ ] Verificar logs de build (não preview)

### Após o Deploy
- [ ] App carrega sem erros de JavaScript
- [ ] Todas as funcionalidades funcionam
- [ ] Não há erros de console relacionados ao app

## 🔧 Troubleshooting

### Se o Build Falhar

1. **Verificar logs de build** (não preview)
2. **Testar localmente**:
   ```bash
   npm run build
   npm run preview
   ```
3. **Verificar dependências**:
   ```bash
   npm install
   npm audit
   ```

### Se o App Não Carregar

1. **Verificar console do navegador** para erros específicos do app
2. **Ignorar erros de analytics** (ERR_BLOCKED_BY_CLIENT)
3. **Verificar se o MIME type está correto**

### Se Houver Erros de TypeScript

1. **Verificar se todos os tipos estão definidos**
2. **Executar localmente** para ver erros específicos
3. **Corrigir erros de tipo** antes do deploy

## 📞 Suporte

Se o problema persistir:

1. **Compartilhe os logs de build** (não preview)
2. **Teste localmente** e compartilhe o resultado
3. **Verifique se todas as dependências estão corretas**

---

**Importante**: Os erros de `ERR_BLOCKED_BY_CLIENT` que você está vendo são **normais** e **não afetam** o funcionamento do seu aplicativo. Eles são causados por extensões do navegador bloqueando scripts de analytics.
