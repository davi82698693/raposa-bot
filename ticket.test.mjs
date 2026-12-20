import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ticketTopic, ownerOf, mayClose } from './ticket.mjs';
const owner = '123456789012345678';
const visitor = '987654321012345678';
test('reconhece apenas o tópico de ticket registrado', () => {
  assert.equal(ownerOf(ticketTopic(owner)), owner);
  assert.equal(ownerOf('canal geral'), null);
  assert.throws(() => ticketTopic('x'));
});
test('dono ou moderador pode encerrar um ticket; visitante não', () => {
  assert.equal(mayClose(ticketTopic(owner), owner, false), true);
  assert.equal(mayClose(ticketTopic(owner), visitor, true), true);
  assert.equal(mayClose(ticketTopic(owner), visitor, false), false);
  assert.equal(mayClose('canal geral', visitor, true), false);
});
