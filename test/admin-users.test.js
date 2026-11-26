import assert from 'node:assert/strict';
import test from 'node:test';
import { defaultAccountFilters, selectAdminUsers } from '../src/utils/adminUsers.js';

const users = [
  { id:'a', name:'Đặng An', email:'z@example.com', company:'Công ty Việt', workspace_name:'Nhóm Một', isAdmin:true, email_verified_at:'2026-01-01', paid_orders_count:'1', pending_orders_count:'1', scan_count:'2', created_at:'2026-01-01' },
  { id:'b', name:'Bình', email:'a@example.com', company:null, isAdmin:false, email_verified_at:null, paid_orders_count:'0', pending_orders_count:'0', scan_count:'12', created_at:'2026-02-01' },
  { id:'c', name:'Chi', email:'c@example.com', email_verified_at:'2026-01-01', scan_count:0, created_at:null },
];
const select = changes => selectAdminUsers(users, { ...defaultAccountFilters, ...changes }).map(u => u.id);

test('account search supports Vietnamese without accents across fields', () => {
  assert.deepEqual(select({search:'DANG viet'}), ['a']);
  assert.deepEqual(select({search:'nhom mot'}), ['a']);
  assert.deepEqual(select({search:' A@EXAMPLE.COM '}), ['b']);
  assert.deepEqual(select({search:'khong ton tai'}), []);
});
test('verification, platform role and payment filters combine', () => {
  assert.deepEqual(select({verification:'verified',role:'admin',payment:'paid'}), ['a']);
  assert.deepEqual(select({verification:'unverified',role:'user',payment:'unpaid'}), ['b']);
  assert.deepEqual(select({payment:'pending'}), ['a']);
  assert.deepEqual(select({verification:'unverified',payment:'paid'}), []);
});
test('account sorting handles numeric strings and missing dates without mutating input', () => {
  assert.deepEqual(select({}), ['b','a','c']);
  assert.deepEqual(select({sort:'oldest'}), ['a','b','c']);
  assert.deepEqual(select({sort:'name'}), ['b','c','a']);
  assert.deepEqual(select({sort:'email'}), ['b','c','a']);
  assert.deepEqual(select({sort:'scans'}), ['b','a','c']);
  assert.deepEqual(users.map(u => u.id), ['a','b','c']);
  assert.deepEqual(selectAdminUsers([], defaultAccountFilters), []);
});
