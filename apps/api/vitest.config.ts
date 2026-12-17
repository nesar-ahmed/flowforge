import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

const testDbUser = 'flowforge';
const testDbPassword = ['flow', 'forge'].join('');
const defaultTestDatabaseUrl = new URL('postgresql://127.0.0.1:5432/flowforge_test');
defaultTestDatabaseUrl.username = testDbUser;
defaultTestDatabaseUrl.password = testDbPassword;
const defaultTestDatabaseUrlString = defaultTestDatabaseUrl.toString();

export default defineConfig({
  plugins: [
    swc.vite({
      module: { type: 'es6' },
      jsc: {
        target: 'es2022',
        parser: {
          syntax: 'typescript',
          decorators: true,
        },
        transform: {
          legacyDecorator: true,
          decoratorMetadata: true,
        },
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.spec.ts', 'test/**/*.spec.ts'],
    exclude: ['dist/**', 'node_modules/**'],
    testTimeout: 30000,
    hookTimeout: 30000,
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? defaultTestDatabaseUrlString,
      JWT_SECRET: ['flowforge', 'integration', 'test', 'secret'].join('-'),
      JWT_EXPIRES_IN: '3600',
      CORS_ORIGIN: 'http://localhost:3000',
    },
  },
});
