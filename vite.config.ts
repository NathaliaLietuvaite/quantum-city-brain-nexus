import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { readRepositoryStatus } from "./.lovable/repository-status";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    {
      name: 'repository-status',
      resolveId(id: string) {
        if (id === 'virtual:repository-status') return '\0virtual:repository-status';
      },
      load(id: string) {
        if (id === '\0virtual:repository-status') {
          return `export default ${JSON.stringify(readRepositoryStatus(__dirname))}`;
        }
      },
    },
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          vendor: ['react', 'react-dom', 'framer-motion', 'recharts'],
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
