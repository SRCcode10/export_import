process.env.NODE_ENV ??= 'test';
process.env.DATABASE_URL ??=
  'postgresql://postgres:postgres@localhost:5433/import_export_test';
process.env.BETTER_AUTH_SECRET ??=
  'test-secret-that-is-at-least-32-characters-long';
process.env.BETTER_AUTH_URL ??= 'http://localhost:3101';
process.env.BETTER_AUTH_TRUSTED_ORIGINS ??= 'mobile://';
process.env.PORT ??= '3101';
