import test from 'node:test';
import assert from 'node:assert/strict';
import { clickLegacyAction } from '../services/legacyNavigation.js';

function fakeButton(text, { visible = true, title = '', overlay = false } = {}) {
  const button = { textContent: text, offsetParent: visible ? {} : null, clicks: 0 };
  button.closest = selector => selector === '#mh-student-layer' && overlay ? {} : null;
  button.getAttribute = key => key === 'title' ? title : null;
  button.click = () => { button.clicks += 1; };
  return button;
}

function fakeRoot(...buttons) {
  return { querySelectorAll: selector => selector === 'button' ? buttons : [] };
}

test('Pet Shop can open its hidden legacy Pet Packs trigger', () => {
  const unrelated = fakeButton('Food');
  const petPacks = fakeButton('🎁 Pet Packs', { visible: false });
  assert.equal(clickLegacyAction('Pet Packs', fakeRoot(unrelated, petPacks)), true);
  assert.equal(petPacks.clicks, 1);
  assert.equal(unrelated.clicks, 0);
});

test('Missions ignores the visible drawer and opens the hidden game picker trigger', () => {
  const drawer = fakeButton('🎯 Missions', { overlay: true });
  drawer.click = () => { throw new Error('Recursive drawer click'); };
  const legacy = fakeButton('🚀 Missions', { visible: false });
  assert.equal(clickLegacyAction('Missions', fakeRoot(drawer, legacy)), true);
  assert.equal(legacy.clicks, 1);
});

test('Missions reports a missing trigger without clicking its own drawer', () => {
  const drawer = fakeButton('🎯 Missions', { overlay: true });
  assert.equal(clickLegacyAction('Missions', fakeRoot(drawer)), false);
  assert.equal(drawer.clicks, 0);
});

test('Hotspring opens the classroom and does not toggle it closed', () => {
  const button = fakeButton('♨️');
  const root = { querySelector: selector => selector.includes('Switch to Classroom') ? button : null };
  assert.equal(clickLegacyAction('Hotspring', root), true);
  assert.equal(button.clicks, 1);
  assert.equal(clickLegacyAction('Hotspring', { querySelector: selector => selector.includes('Back to My Hot Spring') ? button : null }), true);
  assert.equal(button.clicks, 1);
});

test('missing legacy action reports failure without clicking anything', () => {
  const button = fakeButton('Missions');
  assert.equal(clickLegacyAction('Pet Packs', fakeRoot(button)), false);
  assert.equal(button.clicks, 0);
});
