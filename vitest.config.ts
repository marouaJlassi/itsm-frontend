import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    reporters: ['default', 'junit'],                 // junit.xml is what Jenkins reads
    outputFile: { junit: './reports/junit.xml' },
    coverage: { provider: 'v8', reporter: ['text-summary', 'lcov'], reportsDirectory: './coverage' },
  },
});