import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const server = await createServer({ server:{host:'127.0.0.1',port:0} });
await server.listen();
const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch();
try {
  const page = await browser.newPage({viewport:{width:1440,height:1000}});
  const errors = [];
  let activeSubscription = {plan_id:'builder',ends_at:'2099-12-17T00:00:00.000Z'};
  page.on('pageerror', error => errors.push(error.message));
  const users = [
    {id:'a',name:'Đặng An',email:'an@example.invalid',company:'Công ty Việt',workspace_name:'Nhóm Một',isAdmin:true,email_verified_at:'2026-01-01',paid_orders_count:'1',pending_orders_count:'1',scan_count:'2',created_at:'2026-01-01'},
    {id:'b',name:'Bình',email:'binh@example.invalid',workspace_name:'Nhóm Hai',isAdmin:false,email_verified_at:null,paid_orders_count:'0',pending_orders_count:'0',scan_count:'12',created_at:'2026-02-01'},
  ];
  await page.route('**/api/**', route => {
    assert.equal(route.request().method(), 'GET', 'No admin mutation is permitted in this verification');
    const pathname = new URL(route.request().url()).pathname;
    const body = pathname === '/api/auth/me'
      ? {user:{id:'fixture',name:'Local UI',email:'local@example.invalid',isAdmin:true,emailVerified:true,workspace:{id:'fixture',role:'OWNER',name:'UI verification'}}}
      : pathname === '/api/payments/subscriptions' ? {active:activeSubscription,periods:[]}
      : pathname === '/api/payments/config' ? {enabled:true,subscriptionsEnabled:true,plans:[{id:'builder',name:'Builder',amount:300000}]}
      : pathname === '/api/payments/orders' ? {orders:[]}
      : {stats:{total_users:2,verified_users:1},users,contacts:[],payments:[],scans:[],evaluations:[]};
    return route.fulfill({json:body});
  });
  await page.goto(`${origin}/app/admin`);
  await page.getByRole('searchbox',{name:'Tìm tài khoản'}).waitFor();
  const firstName = () => page.locator('tbody tr').first().locator('td').first().innerText();
  assert.match(await firstName(), /Bình/);
  await page.getByLabel('Sắp xếp',{exact:true}).selectOption('oldest');
  assert.match(await firstName(), /Đặng An/);
  await page.getByRole('searchbox').fill('dang viet');
  await page.getByLabel('Xác minh email',{exact:true}).selectOption('verified');
  await page.getByLabel('Quyền hệ thống',{exact:true}).selectOption('admin');
  await page.getByLabel('Thanh toán',{exact:true}).selectOption('paid');
  assert.equal(await page.locator('tbody tr').count(),1);
  assert.match(await firstName(), /Đặng An/);
  await page.getByRole('searchbox').fill('khong co');
  await page.getByText('Không có tài khoản phù hợp.',{exact:false}).waitFor();
  await page.getByRole('button',{name:'Xóa bộ lọc',exact:true}).first().click();
  assert.equal(await page.locator('tbody tr').count(),2);
  await mkdir('artifacts/demo/admin-filters',{recursive:true});
  for (const width of [1440,390]) {
    await page.setViewportSize({width,height:1000});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
    await page.screenshot({path:`artifacts/demo/admin-filters/${width}.png`,fullPage:true});
  }
  await page.goto(`${origin}/app/plans`);
  const builder = page.locator('article').filter({has:page.getByRole('heading',{name:'Builder',exact:true})});
  await builder.getByRole('button',{name:'Đang sử dụng'}).waitFor();
  assert.equal(await builder.getByRole('button',{name:'Đang sử dụng'}).isDisabled(),true);
  for (const width of [1440,390]) {
    await page.setViewportSize({width,height:1000});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
    await page.screenshot({path:`artifacts/demo/admin-filters/active-plan-${width}.png`,fullPage:true});
  }
  await page.goto(`${origin}/app/billing?plan=builder`);
  await page.getByText('Gói đang còn hiệu lực.',{exact:false}).waitFor();
  assert.equal(await page.locator('#subscription-plan').count(),0);
  assert.equal(await page.getByRole('button',{name:'Tạo đơn PayOS',exact:true}).count(),0);
  activeSubscription = null;
  await page.reload();
  await page.locator('#subscription-plan').waitFor();
  assert.deepEqual(errors,[]);
  console.log('Admin filters and active/expired subscription states verified on desktop/mobile with isolated fixtures; no production requests.');
} finally {
  await browser.close();
  await server.close();
}
