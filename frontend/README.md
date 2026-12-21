## Run frontend + backend together

1. Start the backend server from `/backend` (defaults to `http://localhost:5000`).
2. Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL=http://localhost:5000`.
3. Install dependencies and start the Vite dev server from `/frontend`:
   ```bash
   npm install
   npm run dev
   ```
4. Run unit tests and coverage:
   ```bash
   npm run test:coverage
   ```

## Design system

Tokens are defined in `src/styles/tokens.css` (imported in `src/main.tsx`) and support both `prefers-color-scheme` and manual `data-theme="light" | "dark"` toggling:

- **Fonts**: `@fontsource-variable/inter` (`"Inter Variable", "Inter", system-ui, sans-serif`)
- **Scale**: `12px / 14px / 16px / 20px / 24px / 32px`, line-height `1.5` (body) and `1.25` (headings), weights `400 / 500 / 600`
- **Colors (light / dark)**: `--bg`, `--surface`, `--surface-2`, `--border`, `--text`, `--text-muted`, `--primary`, `--primary-hover`, `--primary-soft`, `--on-primary`, `--accent`, `--success`, `--warning`, `--danger`
- **Spacing & Radius**: 4 px spacing scale (`--space-1`..`--space-12`), `--radius-control: 8px`, `--radius-card: 16px`, `--radius-chip: 999px`
- **Elevation & Motion**: `--shadow-card`, `--shadow-modal`, `150–200ms ease-out` transitions (respecting `prefers-reduced-motion`)

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist', 'coverage']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist', 'coverage']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
