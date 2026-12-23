# Portafolio

## Mapa de contextos

`src/` se divide por contextos y, dentro de cada uno, por capas.

| Contexto | Qué contiene | Depende de |
| :--- | :--- | :--- |
| `cms` | El contenido del sitio y el panel local que lo edita | `shared` |
| `site` | La web pública | `cms/application` (contrato), `shared` |
| `shared` | Lo transversal: tema, textos, archivos, iconos y componentes base | — |

- **`domain/`**: tipos y reglas puras. Los contratos con el exterior están en `cms/domain/ports.ts`.
- **`application/`**: casos de uso. `site` solo importa `cms/application`; lo que puede usar está en `contract.ts`.
- **`infrastructure/`**: disco, navegador y red. `App.tsx` conecta `contentStore` con `ContentProvider`.
- **`presentation/`**: `atoms/`, `molecules/`, `organisms/` y, encima, `panels/` (panel) o `sections/` y `layout/` (web).

Lo oculto en el panel no se publica: `vite build` lleva solo el contenido visible (`cms/domain/deployContent.ts`) y los archivos de `public/images` que la web usa (`server/deployBuild.ts`). En el repositorio no se borra nada.

`server/` (API local del currículum y build) y `worker/` (envío del formulario en Cloudflare) quedan fuera de `src/`.

---

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript and enable type-aware lint rules. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
