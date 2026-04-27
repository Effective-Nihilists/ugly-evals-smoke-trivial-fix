import { expect, test } from 'vitest';
import { add } from './add.js';

test('add(2, 3) === 5', () => {
  expect(add(2, 3)).toBe(5);
});

test('add(10, 7) === 17', () => {
  expect(add(10, 7)).toBe(17);
});

test('add(-4, 4) === 0', () => {
  expect(add(-4, 4)).toBe(0);
});
