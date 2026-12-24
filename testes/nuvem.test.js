import test from 'node:test';
import assert from 'node:assert/strict';
import { codigo } from '../site/js/nuvem.js';

test('códigos do Firebase viram os nossos', () => {
  const casos = {
    'auth/popup-closed-by-user': 'cancelado', 'auth/cancelled-popup-request': 'cancelado',
    'auth/popup-blocked': 'bloqueado', 'auth/network-request-failed': 'sem-rede',
    'auth/admin-restricted-operation': 'sem-autorizacao', 'auth/user-token-expired': 'sem-sessao',
    unavailable: 'sem-rede', unknown: 'sem-rede', unauthenticated: 'sem-sessao', 'permission-denied': 'recusada', x: 'outro',
  };
  for (const [de, para] of Object.entries(casos)) assert.equal(codigo({ code: de }), para, de);
  assert.equal(codigo(undefined), 'outro');
  assert.equal(codigo({ code: 'sem-rede' }), 'sem-rede');
});
test('importar nuvem.js não toca na rede', async () => {
  const antes = globalThis.fetch;
  globalThis.fetch = () => assert.fail('foi à rede');
  try {
    const m = await import('../site/js/nuvem.js?x');
    assert.equal(m.sessao(), null);
  } finally { globalThis.fetch = antes; }
});
