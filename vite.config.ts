/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    // @inshapardaz/likhari-react's package.json exports a "development" condition pointing at its
    // unpublished TypeScript source (only "dist" ships to npm). Vite's dev server picks that
    // condition by default and fails to resolve it, so pin resolution to the published "import"
    // build instead (as library-editor does).
    conditions: ['import', 'module', 'browser', 'default'],
  },
  // The app talks to the API directly (see src/config.ts). Must match the "languageTools"
  // resource's port in environment/development/apphost/AppHost.cs — Vite's own dev server
  // binds whatever this says, regardless of what AppHost.cs declares, so hot reload silently
  // stops working (you end up looking at a different, stale process) if they ever drift apart.
  server: {
    port: 4400,
  },
  test: {
    environment: 'node',
    setupFiles: ['./src/test/setup.ts'],
    exclude: ['**/node_modules/**', 'tests/**'],
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            // Lexical (pulled in by likhari-react) — must come before React check
            if (id.includes('@lexical/') || id.includes('/lexical/')) {
              return 'vendor-lexical';
            }
            if (id.includes('/react-dom/') || (id.includes('/react/') && !id.includes('@lexical'))) {
              return 'vendor-react';
            }
            if (id.includes('@mantine/')) {
              return 'vendor-mantine';
            }
            if (id.includes('@tabler/icons-react')) {
              return 'vendor-icons';
            }
          }
        },
      },
    },
  },
});
