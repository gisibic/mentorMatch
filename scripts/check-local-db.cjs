// Return a validated local-only DATABASE_URL through stdout (consumed by PowerShell).
// Never print the credential-bearing URL in logs.
'use strict';
try {
  require('@next/env').loadEnvConfig(process.cwd());
  const value = process.env.DATABASE_URL;
  if (!value) throw new Error('Missing DATABASE_URL in .env/environment');
  const u = new URL(value);
  if (!['postgresql:', 'postgres:'].includes(u.protocol)) throw new Error('DATABASE_URL must use PostgreSQL');
  if (!['localhost', '127.0.0.1', '[::1]', '::1'].includes(u.hostname.toLowerCase())) {
    throw new Error('REFUSED: Database host is NOT local. No reset performed.');
  }
  if (!u.pathname || u.pathname === '/') throw new Error('Missing database name');
  const dbName = decodeURIComponent(u.pathname.slice(1));
  if (!dbName || /[/\\]/.test(dbName)) throw new Error('Invalid database name');
  // PowerShell captures stdout as a variable. Keep diagnostics on stderr.
  console.error('SAFETY OK: host=' + u.hostname + ', database=' + dbName + ' (local only)');
  process.stdout.write(value);
} catch (err) {
  console.error('SAFETY CHECK FAILED: ' + (err && err.message ? err.message : String(err)));
  process.exit(1);
}
