# Configurações de Ambiente para Netlify

## Variáveis de Ambiente Recomendadas

Configure estas variáveis no painel do Netlify:

```
VITE_APP_TITLE=MSP-FTE Professional
VITE_APP_VERSION=1.0.0
VITE_APP_DESCRIPTION=Sistema profissional para precificação de recursos em projetos de tecnologia
VITE_BUILD_TARGET=production
VITE_SOURCEMAP=false
```

## Configurações de Build no Netlify

1. **Build command**: `npm run build`
2. **Publish directory**: `dist`
3. **Node version**: `18`

## Headers de Segurança

Os headers de segurança já estão configurados nos arquivos:
- `netlify.toml`
- `public/_headers`

## Redirects para SPA

Os redirects para Single Page Application já estão configurados nos arquivos:
- `netlify.toml`
- `public/_redirects`
