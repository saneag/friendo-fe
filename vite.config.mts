import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';
import { execSync } from 'node:child_process';

const git = (args: string) => {
  try {
    return execSync(`git ${args}`, { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return '';
  }
};

// Docker builds have no .git folder, so deploys pass GIT_COMMIT as a build arg.
const envCommit = process.env.GIT_COMMIT;
const commit =
  envCommit && envCommit !== 'unknown'
    ? envCommit
    : `${git('rev-parse --short HEAD') || 'unknown'}${!envCommit && git('status --porcelain') ? '-dirty' : ''}`;

const apiTarget = process.env.API_PROXY_TARGET || 'http://127.0.0.1:5000';

export default defineConfig({
  define: {
    __APP_COMMIT__: JSON.stringify(commit),
    __APP_BUILT_AT__: JSON.stringify(process.env.BUILT_AT || ''),
  },
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      'assets',
      'components',
      'pages',
      'redux',
      'services',
      'shared',
      'utils',
    ].map((name) => ({
      find: name === 'redux' ? /^redux\// : name,
      replacement: fileURLToPath(
        new URL(
          './src/' + name + (name === 'redux' ? '/' : ''),
          import.meta.url,
        ),
      ),
    })),
  },
  server: {
    proxy: {
      '/api': { target: apiTarget, changeOrigin: false },
      '/uploads': { target: apiTarget, changeOrigin: false },
    },
  },
});
