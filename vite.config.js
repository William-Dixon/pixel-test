import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { execSync } from 'node:child_process';

// Version info shown in the corner of test versions (see showBuildInfo in src/main.js)
const git = (cmd, fallback = '') => { try { return execSync(`git ${cmd}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return fallback; } };
const BUILD = {
  time: git('log -1 --format=%cI', new Date().toISOString()), // when the latest commit was made
  commit: git('rev-parse --short HEAD', '?'),
  branch: git('rev-parse --abbrev-ref HEAD', '?'),
  subject: git('log -1 --format=%s', ''),
  dirty: git('status --porcelain') !== '', // running locally with changes that aren't committed yet
};

export default defineConfig({
  plugins: [viteSingleFile()],
  define: { __BUILD__: JSON.stringify(BUILD) },
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 100000000, chunkSizeWarningLimit: 5000 },
});
