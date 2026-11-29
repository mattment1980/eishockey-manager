import { availableParallelism } from 'node:os';
import { defineConfig } from 'vitest/config';

// Alle Kerne nutzen (Vitest nimmt sonst einen weniger – auf Rechnern mit 2 Kernen also nur einen)
const cores = Math.max(1, availableParallelism());

export default defineConfig({
  test: {
    globalSetup: ['./tests/globalSetup.ts'],
    maxWorkers: cores,
    minWorkers: 1,
  },
});
