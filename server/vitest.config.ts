import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    setupFiles: ['./tests/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      exclude: [
        'src/index.ts',
        'src/db/db.ts',
        'src/scripts/populateDb.ts',
        'src/types/**',
        'src/models/project.ts',
      ],
    },
  },
});