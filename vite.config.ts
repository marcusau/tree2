import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    // GitHub Pages serves your site under `/<repo>/` for project pages.
    // In GitHub Actions, `GITHUB_REPOSITORY` is "owner/repo", so we can derive base automatically.
    const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1];
    const pagesBase = repoName ? `/${repoName}/` : '/';
    return {
      base: mode === 'production' ? pagesBase : '/',
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
