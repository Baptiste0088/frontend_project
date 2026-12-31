import assert from 'node:assert/strict';
import { test } from 'node:test';
import { wireframeState } from '../src/lib/wireframe.js';

test('3.2 marks placements independently and names the missing action', () => {
  const required = ['heading', 'image', 'text', 'button'];
  const rows = [];
  for (const [i, kind] of required.entries()) {
    rows.push({ kind, x: 32, y: [16, 76, 200, 276][i], label: '' });
    assert.deepEqual(wireframeState(rows, required).checks,
      [...required.map((_, j) => j <= i), false]);
  }
  assert.match(wireframeState(rows, required).issue, /Label/);
  rows[3].label = 'Next';
  assert.ok(wireframeState(rows, required).checks.every(Boolean));
  rows[3].y = 240;
  assert.match(wireframeState(rows, required).issue, /overlap/);
  rows.splice(1, 1);
  assert.equal(wireframeState(rows, required).checks[1], false);
});

test('multiple buttons each need their own label and position', () => {
  const required = ['heading', 'text', 'button', 'button'];
  const rows = required.map((kind, i) => ({ kind, x: 0, y: i * 70, label: 'Retry' }));
  rows[3].label = ' RETRY ';
  assert.match(wireframeState(rows, required).issue, /same label/);
  rows[3].label = 'Continue';
  assert.ok(wireframeState(rows, required).checks.every(Boolean));
  assert.deepEqual(wireframeState(rows.slice(0, 3), required).checks, [true, true, true, false, false]);
});
