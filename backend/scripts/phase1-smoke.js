// Run from backend with Playwright Core on NODE_PATH. No existing database or server is used.
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { spawn, spawnSync } = require('node:child_process');
const { once } = require('node:events');
const { createServer } = require('node:net');
const path = require('node:path');
const mongoose = require('mongoose');
const { chromium } = require('playwright-core');
const random = () => randomBytes(32).toString('hex');
const name = 'crm_demo_' + random().slice(0, 32);
const uri = 'mongodb://127.0.0.1:27017/' + name;
const roles = ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'EXECUTIVE'];
const frontendPort = 4301;
const origin = 'http://127.0.0.1:' + frontendPort;
Object.assign(process.env, {
  NODE_ENV: 'development', PORT: '3000', LOG_LEVEL: 'warn', MONGODB_URI: uri, SEED_DEV_ACCOUNTS: 'true',
  API_PREFIX: '/api/v1', JWT_SECRET: random(), JWT_REFRESH_SECRET: random(),
  JWT_EXPIRES_IN: '15m', JWT_REFRESH_EXPIRES_IN: '7d', CORS_ORIGIN: origin
});
for (const key of roles) {
  process.env['SEED_' + key + '_EMAIL'] = key.toLowerCase() + '@example.test';
  process.env['SEED_' + key + '_PASSWORD'] = random();
}
function seed(overrides = {}) {
  return spawnSync(process.execPath, [path.join(__dirname, 'seed.js')], {
    env: { ...process.env, ...overrides }, stdio: 'ignore', timeout: 20000
  }).status;
}

async function run() {
  let browser, server, ng, owned;
  try {
    // Fail before provisioning if another server could answer our readiness probe.
    const probe = createServer().listen(frontendPort, '127.0.0.1');
    await once(probe, 'listening');
    probe.close();
    await once(probe, 'close');
    await mongoose.connect(uri, { directConnection: true, serverSelectionTimeoutMS: 5000 });
    const db = mongoose.connection.db;
    assert.equal(db.databaseName, name);
    assert.equal((await db.listCollections().toArray()).length, 0);
    owned = db;
    assert.equal(seed({ NODE_ENV: 'production' }), 1);
    assert.equal(seed({ SEED_DEV_ACCOUNTS: 'false' }), 1);
    assert.equal(seed({ SEED_ADMIN_PASSWORD: '' }), 1);
    assert.equal(seed({ SEED_ADMIN_EMAIL: process.env.SEED_MANAGER_EMAIL }), 1);
    assert.equal((await db.listCollections().toArray()).length, 0);
    assert.equal(seed(), 0);
    const users = db.collection('users');
    const before = await users.find().sort({ email: 1 }).toArray();
    assert.equal(before.length, 4);
    assert.equal(new Set(before.map(u => String(u.role))).size, 4);
    assert.equal(seed(), 0);
    assert.equal(seed({ SEED_ADMIN_PASSWORD: random() }), 1);
    assert.ok(JSON.stringify(before) === JSON.stringify(await users.find().sort({ email: 1 }).toArray()));
    console.log('Seed refusal checks and idempotent rerun passed');
    process.env.NG_CLI_ANALYTICS = 'false';
    require('../src/config/validation')();
    const app = require('../src/app');
    server = app.listen(3000, '127.0.0.1');
    await once(server, 'listening');
    ng = spawn(process.execPath, ['node_modules/@angular/cli/bin/ng.js', 'serve', '--host=127.0.0.1', '--port=' + frontendPort, '--hmr=false'], {
      cwd: path.resolve(__dirname, '../../frontend'), windowsHide: true, stdio: ['ignore', 'ignore', 'inherit']
    });
    let ready = false;
    for (let i = 0; i < 90 && ng.exitCode === null; i++) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      const response = await fetch(origin + '/api/v1/health/ready').catch(() => null);
      if (response?.ok && (await response.json()).data.status === 'ready') { ready = true; break; }
    }
    assert.ok(ready && ng.exitCode === null, 'Angular proxy unavailable');
    browser = await chromium.launch({ channel: 'chrome', headless: true });
    for (const [index, key] of roles.entries()) {
      console.log('Checking ' + key);
      const page = await browser.newPage();
      page.setDefaultTimeout(45000);
      const errors = [];
      page.on('response', r => { if (r.status() >= 400) console.log(new URL(r.url()).pathname, r.status()); });
      page.on('pageerror', error => errors.push(error.name));
      const visit = async route => page.goto(origin + route, { waitUntil: 'domcontentloaded' });
      await visit(index === 0 ? '/admin/users' : '/dashboard');
      await page.locator('input[type=email]').fill(process.env['SEED_' + key + '_EMAIL']);
      await page.locator('input[type=password]').fill(process.env['SEED_' + key + '_PASSWORD']);
      await page.locator('button[type=submit]').click();
      if (index === 0) {
        await page.waitForSelector('app-user-list');
        await visit('/dashboard');
      }
      await page.waitForSelector('app-dashboard');
      const refresh = page.waitForResponse(r => r.url().endsWith('/auth/refresh'));
      await page.reload();
      assert.equal((await refresh).status(), 200);
      await page.waitForSelector('app-dashboard');
      assert.equal(await page.locator('.nav-link.parent').count(), index < 2 ? 1 : 0);
      for (const [module, selector, allowed] of [
        ['users', 'app-user-list', index === 0], ['employees', 'app-employee-list', index < 2],
        ['masters', 'app-master-list', index < 2]
      ]) {
        const response = allowed && page.waitForResponse(r => r.url().split('?')[0].endsWith('/api/v1/' + module));
        await visit('/admin/' + module);
        await page.waitForSelector(allowed ? selector : 'app-unauthorized');
        if (response) assert.equal((await response).status(), 200);
      }
      // The public 404 renders before the startup refresh can finish. Wait for
      // the rotated cookie before starting another full document navigation.
      const restored = page.waitForResponse(r => r.url().endsWith('/auth/refresh'));
      await visit('/missing-route');
      assert.equal((await restored).status(), 200);
      await page.waitForSelector('app-not-found');
      await visit('/dashboard');
      await page.waitForSelector('app-dashboard');
      await page.locator('[aria-label="User menu"]').click();
      const logout = page.waitForResponse(r => r.url().endsWith('/auth/logout'));
      await page.locator('.logout-item').click();
      assert.equal((await logout).status(), 200);
      await page.waitForSelector('input[type=email]');
      await visit('/dashboard');
      await page.waitForSelector('input[type=email]');
      if (index === 0) {
        await page.locator('input[type=email]').fill(process.env['SEED_' + key + '_EMAIL']);
        await page.locator('input[type=password]').fill(process.env['SEED_' + key + '_PASSWORD']);
        await page.locator('button[type=submit]').click();
        await page.waitForSelector('app-dashboard');
        await page.route('**/auth/logout', route => route.abort());
        await page.locator('[aria-label="User menu"]').click();
        await page.locator('.logout-item').click();
        await page.waitForSelector('input[type=email]');
        await visit('/dashboard');
        await page.waitForSelector('input[type=email]');
        console.log('Failed logout also stays signed out on reload');
      }
      assert.deepEqual(errors, []);
      await page.close();
      console.log(key + ' passed');
    }
    assert.equal(ng.exitCode, null, 'Angular smoke server exited unexpectedly');
  } finally {
    await browser?.close();
    ng?.kill();
    server?.close();
    if (owned && owned === mongoose.connection.db && owned.databaseName === name &&
        mongoose.connection.host === '127.0.0.1') await owned.dropDatabase();
    await mongoose.disconnect();
  }
}
run().catch(error => {
  console.error(error.name, error.message.split('\n')[0], error.stack.split('\n').find(line => line.includes('phase1-smoke.js')));
  process.exitCode = 1;
});
