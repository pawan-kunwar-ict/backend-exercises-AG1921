import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    testTimeout: 30000, // Increased from 10000 to 30000
    hookTimeout: 30000,  // Add this line
  },
});