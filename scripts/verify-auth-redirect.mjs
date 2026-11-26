import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const server = await createServer({server:{host:'127.0.0.1',port:0}});
await server.listen();
const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch();
try {
  for (const scenario of ['login','signup','signed-in','admin']) {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    let signedIn = scenario === 'signed-in';
    let adminCalls = 0;
    const user = {id:'fixture',name:'Local verification',email:'admin@greenshieldai.tech',isAdmin:scenario==='admin',emailVerified:true,workspace:{id:'fixture',name:'Local workspace',role:'ADMIN'}};
    await page.route('**/api/**', async route => {
      const url = new URL(route.request().url());
      let body = {};
      if (url.pathname === '/api/auth/me') body = {user:signedIn ? user : null};
      else if (url.pathname === '/api/auth/send-otp') body = {sent:true,email:'local@example.invalid'};
      else if (['/api/auth/login','/api/auth/verify-otp'].includes(url.pathname)) {signedIn = true; body = {user};}
      else if (url.pathname === '/api/admin/overview') {adminCalls++; body = {stats:{},users:[],contacts:[],payments:[],scans:[]};}
      else if (url.pathname === '/api/dashboard') body = {metrics:{},projects:[],recentScans:[]};
      else assert.equal(route.request().method(),'GET','Only authentication fixture POSTs are permitted');
      await route.fulfill({json:body});
    });
    await page.goto(`${origin}/app/admin`);
    if (scenario !== 'signed-in') {
      await page.getByTestId('login-submit').waitFor();
      if (scenario === 'signup') {
        await page.getByTestId('auth-tab-register').click();
        await page.locator('input[name="name"]').fill('Local verification');
        await page.locator('input[name="email"]').fill('local@example.invalid');
        await page.locator('input[name="password"]').fill('Local-verification-293!');
        await page.getByTestId('register-submit').click();
        await page.locator('input[name="otp"]').fill('123456');
        await page.getByTestId('otp-submit').click();
      } else {
        await page.locator('input[name="email"]').fill('local@example.invalid');
        await page.locator('input[name="password"]').fill('Local-verification-293!');
        await page.getByTestId('login-submit').click();
      }
    }
    const isAdmin = scenario === 'admin';
    await page.waitForURL(`${origin}${isAdmin ? '/app/admin' : '/app'}`);
    await page.getByRole('heading',{name:isAdmin ? 'Quản trị hệ thống GreenShield' : 'Tổng quan bảo mật AI',exact:true}).waitFor();
    if (isAdmin) assert.ok(adminCalls >= 1);
    else assert.equal(adminCalls, 0);
    assert.deepEqual(errors,[]);
    await context.close();
  }
  console.log('Login, signup/OTP, direct non-admin access and genuine admin access passed; no production requests.');
} finally { await browser.close(); await server.close(); }
