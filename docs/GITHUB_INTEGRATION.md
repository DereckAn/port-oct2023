# GitHub Projects Integration

Sistema de sincronización automática de proyectos de GitHub al portafolio usando ISR (Incremental Static Regeneration).

## 🏗️ Arquitectura

```
Build Time: Fetch metadatos de GitHub → Generar páginas estáticas
Runtime: Servir HTML estático (sin API calls)
On Push: GitHub Action → Webhook → Revalidar páginas específicas
```

## 📋 Setup del Portafolio

### 1. Configurar Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```bash
# Opcional: Token de GitHub para aumentar rate limit (60 → 5000 req/hora)
GITHUB_TOKEN=ghp_your_token_here

# Requerido: API key para validar webhooks
PORTFOLIO_API_KEY=tu_api_key_secreta_aqui
```

### 2. Generar API Key

```bash
# Genera una API key segura
openssl rand -base64 32
```

Guarda este valor en `.env.local` como `PORTFOLIO_API_KEY`.

### 3. Configurar Repositorios a Mostrar

Edita [`data/repositories.ts`](data/repositories.ts):

```typescript
export const repositories: RepositoryConfig[] = [
  {
    owner: "tu-usuario",
    repo: "nombre-proyecto",
    type: "featured", // o "small"
    enabled: true,
  },
  // Agregar más proyectos...
];
```

### 4. Deploy del Portafolio

Despliega en Vercel/Netlify y configura las variables de entorno en el dashboard.

Tu URL de API será: `https://tu-portafolio.vercel.app/api/revalidate`

---

## 🚀 Setup de Proyectos Externos

Para cada proyecto que quieras mostrar en el portafolio:

### 1. Crear Archivo de Metadatos

En la raíz del proyecto, crea `.project-metadata.mdx`:

```mdx
---
title: "Nombre del Proyecto"
category: "Web Development"
type: "featured"
status: "active"
age: "+2 months"
technologies:
  - React
  - TypeScript
  - Node.js
images:
  cover: /proj-images/cover.png
  gallery:
    - /proj-images/screenshot1.png
    - /proj-images/screenshot2.png
demo: "https://mi-proyecto.com"
industry: "Technology"
timeline: "3 months"
details:
  - Built with modern stack
  - Scalable architecture
  - Production ready
---

# Nombre del Proyecto

## Description

Descripción detallada del proyecto...

## Key Features

- Feature 1
- Feature 2
- Feature 3

## Challenges

Descripción de los desafíos técnicos...

## Outcomes

Resultados y aprendizajes del proyecto...

## Future Improvements

- [ ] Improvement 1
- [ ] Improvement 2
```

### 2. Agregar Imágenes

Crea la carpeta `proj-images/` en la raíz y agrega:

- `cover.png` - Imagen principal
- Imágenes adicionales para la galería

### 3. Configurar GitHub Action

Copia el workflow a `.github/workflows/sync-portfolio.yml`:

```yaml
name: Sync to Portfolio

on:
  push:
    branches: [main, master]
    paths:
      - ".project-metadata.mdx"
      - "proj-images/**"
  workflow_dispatch:

jobs:
  sync:
    runs-on: ubuntu-latest

    steps:
      - name: Trigger Portfolio Revalidation
        env:
          PORTFOLIO_API_URL: ${{ secrets.PORTFOLIO_API_URL }}
          PORTFOLIO_API_KEY: ${{ secrets.PORTFOLIO_API_KEY }}
        run: |
          curl -X POST "$PORTFOLIO_API_URL/api/revalidate" \
            -H "Content-Type: application/json" \
            -H "Authorization: Bearer $PORTFOLIO_API_KEY" \
            -d "{
              \"repository\": {
                \"owner\": \"${{ github.repository_owner }}\",
                \"name\": \"${{ github.event.repository.name }}\"
              }
            }"
```

### 4. Configurar Secrets en GitHub

En el repositorio del proyecto, ve a **Settings → Secrets and variables → Actions**:

1. `PORTFOLIO_API_URL` = `https://tu-portafolio.vercel.app`
2. `PORTFOLIO_API_KEY` = (el mismo API key del paso de setup del portafolio)

---

## 🔄 Flujo de Actualización

1. **Editas** `.project-metadata.mdx` o agregas imágenes en `proj-images/`
2. **Haces push** a `main`/`master`
3. **GitHub Action** se ejecuta automáticamente
4. **Webhook** notifica al portafolio
5. **Next.js revalida** solo las páginas de proyectos
6. **Cambios visibles** en ~1-2 segundos

---

## 🎨 Tipos de Proyectos

### Featured Projects (`type: "featured"`)

- Aparecen en [`/work`](<app/(root)/work/page.tsx>)
- Diseño detallado con múltiples imágenes
- Incluyen challenges, outcomes, responsibilities

### Small Projects (`type: "small"`)

- Aparecen en [`/projects`](<app/(root)/projects/page.tsx>)
- Diseño showcase más compacto
- Enfoque en features y tecnologías

---

## 🔧 Tecnologías Soportadas

Las tecnologías en el campo `technologies` se mapean automáticamente a iconos.

Ver lista completa en [`libs/tech-icons.tsx`](libs/tech-icons.tsx):

- `React`, `Next.js`, `TypeScript`, `Node.js`
- `Python`, `FastAPI`, `Django`, `Flask`
- `PostgreSQL`, `MongoDB`, `Supabase`, `Firebase`
- `Docker`, `AWS`, `Vercel`
- Y muchas más...

Si falta alguna, agrégala al mapa en `tech-icons.tsx`.

---

## 🐛 Troubleshooting

### No se actualizan los proyectos

1. Verifica que el proyecto esté en [`data/repositories.ts`](data/repositories.ts) con `enabled: true`
2. Revisa que el GitHub Action se ejecutó exitosamente
3. Checa los logs del API route: `/api/revalidate`
4. Verifica que las variables de entorno estén configuradas correctamente

### Imágenes no se muestran

1. Las rutas en `.project-metadata.mdx` deben ser relativas: `/proj-images/imagen.png`
2. Verifica que las imágenes existan en el repo
3. Checa que `next.config.js` tenga configurado `raw.githubusercontent.com` en `remotePatterns`

### Rate limit de GitHub API

Sin token: 60 requests/hora
Con token: 5000 requests/hora

Configura `GITHUB_TOKEN` en `.env.local` para aumentar el límite.

---

## 📚 Estructura de Archivos

```
port-oct2023/
├── app/
│   ├── api/
│   │   └── revalidate/
│   │       └── route.ts          # API endpoint para webhooks
│   └── (root)/
│       ├── work/
│       │   └── page.tsx           # Página de featured projects (ISR)
│       └── projects/
│           └── page.tsx           # Página de small projects (ISR)
├── components/
│   └── ui/
│       ├── list-featured-work.tsx # Lista de featured projects
│       └── list-blog.tsx          # Lista de small projects
├── data/
│   └── repositories.ts            # Lista estática de repos a mostrar
├── libs/
│   ├── github-fetcher.ts          # Funciones para fetch de GitHub
│   ├── tech-icons.tsx             # Mapeo de tecnologías a iconos
│   └── projects.ts                # Capa de datos con fallbacks
├── types/
│   └── project.ts                 # TypeScript interfaces
└── .github/
    └── workflows/
        └── sync-portfolio-example.yml  # Workflow de ejemplo
```

---

## 🎯 Best Practices

1. **Usa imágenes optimizadas** - WebP/PNG comprimidas (<500KB)
2. **Mantén descripciones concisas** - 2-3 párrafos máximo
3. **Actualiza `age`** - Indica qué tan reciente es el proyecto
4. **Usa `status` apropiado** - `active`, `archived`, o `in-progress`
5. **Agrega demos en vivo** - Si el proyecto está deployado
6. **Documenta challenges** - Comparte aprendizajes técnicos

---

## 🔐 Seguridad

- ✅ API key requerido para webhooks
- ✅ Validación de payload en `/api/revalidate`
- ✅ Solo revalida rutas específicas (no rebuild completo)
- ✅ GitHub Token opcional (solo lectura)
- ⚠️ No expongas API keys en código

---

## 📖 Referencias

- [Next.js ISR](https://nextjs.org/docs/app/building-your-application/data-fetching/incremental-static-regeneration)
- [GitHub Actions](https://docs.github.com/en/actions)
- [gray-matter](https://github.com/jonschlinkert/gray-matter)
- [React Icons](https://react-icons.github.io/react-icons/)
