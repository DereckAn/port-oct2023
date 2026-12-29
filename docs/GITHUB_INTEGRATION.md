# GitHub Projects Integration

[`/projects`](<../app/(root)/projects/page.tsx>) muestra todos los repos públicos de DereckAn que tienen un `.project-metadata.mdx` válido. No hay ninguna lista que mantener a mano.

## Cómo funciona

1. La página pide a GitHub, en una sola consulta, los repos públicos con su `.project-metadata.mdx` y los nombres de los archivos en `proj-images/` ([`libs/github-fetcher.ts`](../libs/github-fetcher.ts)).
2. Los datos se guardan. Solo se vuelven a leer cuando un repo se sincroniza o cuando se despliega el sitio.
3. Para sincronizar, el workflow del repo llama a `/api/revalidate`. Necesita los secrets `PORTFOLIO_API_URL` y `PORTFOLIO_API_KEY`: sin ellos, el proyecto aparece en el siguiente despliegue o cuando se sincronice otro repo.

- Siempre se lee la rama por defecto de cada repo.
- Los repos privados nunca se muestran, aunque el token pueda verlos.
- Un repo con `portfolio: false` en su metadata no se muestra.
- Un repo con metadatos rotos se salta y queda un aviso en los logs.
- Si GitHub no responde, se queda la última página buena. Si falla durante el build, la página sale sin los proyectos de GitHub y lo intenta de nuevo a los 5 minutos.
- Un repo borrado o que pasa a privado sigue en la página hasta la siguiente sincronización o despliegue.

## Variables de entorno

| Variable | Para qué |
|---|---|
| `GITHUB_TOKEN` | Leer los proyectos. Fine-grained, "Public repositories (read-only)", sin más permisos. Sin él, la página solo muestra los proyectos escritos en el código. |
| `PORTFOLIO_API_KEY` | Validar las llamadas a `/api/revalidate`. Se genera con `openssl rand -base64 32`. |

En local van en `.env.local`. En Vercel, después de cambiarlas hay que volver a desplegar.

## Preparar un proyecto

Usa [projects-cli](https://github.com/DereckAn/projects-cli) (`bunx da-proj`) o el formulario Initialize de [project-of-projects](https://github.com/DereckAn/project-of-projects). Crean `.project-metadata.mdx`, `proj-images/` y el workflow.

Del metadata, la página necesita `title`, `category` y `type` (`featured` o `small`). La tarjeta abre `/projects/<repo>`, con el texto del archivo (una parte por cada `##`), `technologies`, `status`, `age`, `timeline`, `industry`, `demo` y las demás imágenes de `proj-images/`. El texto de plantilla sin llenar no se muestra.

La portada sale de `proj-images/`: el archivo de `images.cover`, si no existe `cover.*`, y si no, la primera imagen.

## `POST /api/revalidate`

```bash
curl -X POST "https://dereckan.com/api/revalidate" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $PORTFOLIO_API_KEY" \
  -d '{"metadata":{"repository":{"owner":"DereckAn","name":"bevy_game"}}}'
```

El resto de lo que manda el workflow se ignora: los datos se leen de GitHub.

| Código | Significado |
|---|---|
| 200 | `/projects` se actualiza |
| 400 | El payload no es JSON o falta `metadata.repository` |
| 401 | Falta la llave o no es correcta |
| 403 | El repo no es de DereckAn |
| 404 | El repo no existe o es privado. `/projects` se actualiza igual, para quitarlo |
| 500 | `PORTFOLIO_API_KEY` no está configurada en el portafolio |
| 502 | No se pudo consultar GitHub. Se queda la página anterior |

## Pruebas

```bash
bun run test
```
