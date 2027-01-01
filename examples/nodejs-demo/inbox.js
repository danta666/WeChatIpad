'use strict';

const pages = require('../fixtures/pages.json');
const events = require('../fixtures/events.json');

// Scope the inbox to one run. Nothing is sent to a customer.
function createInbox(catalog) {
  const clips = new Map();
  for (const page of Object.values(catalog)) {
    for (const item of page.items) {
      if (!clips.has(item.id)) clips.set(item.id, item);
    }
  }
  const received = new Map();
  return function handle(event) {
    if (!event || event.kind !== 'question' ||
        ![event.id, event.clip, event.text].every(v => typeof v === 'string' && v.trim())) {
      return { action: 'invalid' };
    }
    const { id, clip, text } = event;
    const previous = received.get(id);
    if (previous) {
      const same = previous.clip === clip && previous.text === text;
      return { action: same ? 'duplicate' : 'conflict' };
    }
    received.set(id, { clip, text });

    const item = clips.get(clip);
    // Only an exact, approved question can produce a draft. Never auto-send.
    if (item && item.draft && text.trim() === '这款茶用多少度的水？') {
      return { action: 'draft', note: item.draft };
    }
    return { action: 'review', note: '请人工核对作品与问题。' };
  };
}

if (require.main === module) {
  const handle = createInbox(pages);
  for (const event of events) {
    const { action, note } = handle(event);
    console.log([event.id, action, note].filter(Boolean).join('  '));
  }
}

module.exports = { createInbox };
