import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
export default defineConfig({
  // GitHub Pages serves this project under /BEE-LAB-SIMULATION/, not at the
  // domain root. Keep this in sync with the repository name.
  base: '/BEE-LAB-SIMULATION/',
  plugins: [react()],
  test: { environment: 'jsdom', include: ['src/**/*.test.ts'] },
});
