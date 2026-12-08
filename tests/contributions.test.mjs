import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDays, summarize, groupIntoWeeks, monthLabels, describeDay } from '../src/lib/contributions.js';

const day = (date, count, level = Math.min(4, count)) => ({ date, count, level });

test('malformed feed records are dropped rather than breaking the render', () => {
  const days = parseDays({ contributions: [day('2026-01-01', 2), null, { date: 'soon', count: 1, level: 1 }, { date: '2026-01-02', count: 'x', level: 0 }] });
  assert.deepEqual(days, [day('2026-01-01', 2)]);
  assert.deepEqual(parseDays(null), []);
  assert.deepEqual(parseDays({ contributions: 'none' }), []);
});

test('summary counts total, trailing streak, peak and active days', () => {
  const days = [day('2026-01-01', 3), day('2026-01-02', 0), day('2026-01-03', 5), day('2026-01-04', 1)];
  assert.deepEqual(summarize(days), { total: 9, streak: 2, peak: 5, active: 3, span: 4 });
});

test('weeks are padded so the first day lands on its weekday row', () => {
  // 2026-01-01 is a Thursday (getDay 4).
  const days = Array.from({ length: 10 }, (_, i) => day(`2026-01-${String(i + 1).padStart(2, '0')}`, i));
  const weeks = groupIntoWeeks(days);
  assert.equal(weeks[0].length, 7);
  assert.equal(weeks[0].slice(0, 4).every((cell) => cell === null), true);
  assert.equal(weeks[0][4].date, '2026-01-01');
  assert.equal(weeks.flat().filter(Boolean).length, 10);
});

test('each month is labelled exactly once, over the first column that starts in it', () => {
  const span = (from, to) => {
    const days = [];
    for (let t = from; t < to; t += 864e5) days.push(day(new Date(t).toISOString().slice(0, 10), 1));
    return monthLabels(groupIntoWeeks(days)).filter(Boolean);
  };
  assert.deepEqual(span(Date.UTC(2026, 0, 1), Date.UTC(2026, 3, 1)), ['Jan', 'Feb', 'Mar']);
  // Starting mid-month, the partial month gets no label of its own.
  assert.deepEqual(span(Date.UTC(2026, 0, 20), Date.UTC(2026, 3, 1)), ['Feb', 'Mar']);
});

test('day descriptions use singular and plural correctly', () => {
  assert.equal(describeDay(day('2026-03-14', 1)), '1 contribution on Mar 14');
  assert.equal(describeDay(day('2026-03-14', 4)), '4 contributions on Mar 14');
});
