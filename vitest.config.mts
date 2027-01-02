import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@': fromRoot('.'),
      // Next.js handles this import itself during a build; outside one it has to be a no-op.
      'server-only': fromRoot('./node_modules/next/dist/compiled/server-only/empty.js'),
    },
  },
  test: {
    include: ['{app,components,lib}/**/*.test.{ts,tsx}'],
    unstubEnvs: true,
    unstubGlobals: true,
    restoreMocks: true,
  },
});
