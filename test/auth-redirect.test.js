import assert from 'node:assert/strict';
import test from 'node:test';
import { postAuthPath } from '../src/utils/authRedirect.js';

test('ordinary accounts do not return to admin after login or signup', () => {
  for (const pathname of ['/admin','/app/admin','/app/admin/','/app/%61dmin','/app/../admin']) {
    assert.equal(postAuthPath({pathname,search:'?tab=users'},false),'/app');
  }
  assert.equal(postAuthPath({pathname:'/app/admin'},true),'/app/admin');
});
test('normal destinations retain search and reject external or looping paths', () => {
  assert.equal(postAuthPath({pathname:'/app/billing',search:'?plan=builder',hash:'#receipt'}),'/app/billing?plan=builder#receipt');
  for (const pathname of ['//evil.invalid','https://evil.invalid','/\\evil.invalid','/login','/%ZZ']) assert.equal(postAuthPath({pathname}),'/app');
  assert.equal(postAuthPath(null),'/app');
});
