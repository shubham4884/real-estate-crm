// Reuse the guarded Jest lifecycle instead of touching a fixed database.
const { spawnSync } = require('node:child_process');
const result = spawnSync(process.execPath, [
  require.resolve('jest/bin/jest'), '--runInBand', '--silent', 'auth.test.js'
], { cwd: require('node:path').resolve(__dirname, '..'), stdio: 'inherit' });
process.exitCode = result.status ?? 1;
