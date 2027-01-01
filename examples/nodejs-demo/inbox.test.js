'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { createInbox } = require('./inbox');
const pages = require('../fixtures/pages.json');
const events = require('../fixtures/events.json');

test('retries do not generate two drafts', () => {
  const handle = createInbox(pages);
  assert.deepEqual(events.map(e => handle(e).action), ['draft', 'duplicate', 'review', 'review']);
});

test('same title is not enough to reuse another shop’s answer', () => {
  const handle = createInbox(pages);
  assert.match(handle(events[0]).note, /85°C/);
  assert.equal(handle(events[3]).action, 'review');
  assert.equal(handle({ ...events[0], id: 'evt-04', clip: 'missing' }).action, 'review');
});

test('a conflicting delivery leaves the original intact', () => {
  const handle = createInbox(pages);
  handle(events[0]);
  assert.equal(handle({ ...events[0], text: '另一个问题' }).action, 'conflict');
  assert.equal(handle(events[0]).action, 'duplicate');
});

test('a bad message does not reserve its identifier', () => {
  const handle = createInbox(pages);
  for (const e of [null, {}, { ...events[0], text: '   ' }, { ...events[0], kind: 'unknown' }]) {
    assert.equal(handle(e).action, 'invalid');
  }
  assert.equal(handle(events[0]).action, 'draft');
});
