import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.js'],
    // Raise the thresholds as tests are added; never lower them.
    coverage: {
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/**/*.test.js*', 'src/setupTests.js'],
      reporter: ['text'],
      thresholds: { lines: 67, branches: 48 },
    },
  },
})
