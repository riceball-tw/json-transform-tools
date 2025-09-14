import { test, describe } from 'node:test';
import { deepStrictEqual, strictEqual } from 'node:assert';
import { replaceJson, trimJson } from './transformObject';

describe('replaceJson', () => {
  test('should replace values in a simple object', () => {
    const obj = { a: 'hello', b: 123, c: true };
    const result = replaceJson(JSON.parse(JSON.stringify(obj)), 'fake');
    deepStrictEqual(result, { a: 'fake', b: 0, c: true });
  });

  test('should replace values in a nested object', () => {
    const obj = { a: { b: 'nested' }, c: 456 };
    const result = replaceJson(JSON.parse(JSON.stringify(obj)), 'fake');
    deepStrictEqual(result, { a: { b: 'fake' }, c: 0 });
  });

  test('should handle arrays correctly', () => {
    const obj = { a: [1, 'two', { three: 3 }] };
    const result = replaceJson(JSON.parse(JSON.stringify(obj)), 'fake');
    deepStrictEqual(result, { a: [0, 'fake', { three: 0 }] });
  });

  test('should handle non-object inputs gracefully', () => {
    strictEqual(replaceJson(null, 'fake'), null);
    strictEqual(replaceJson(undefined, 'fake'), undefined);
    strictEqual(replaceJson(123, 'fake'), 0);
    strictEqual(replaceJson('a string', 'fake'), 'fake');
  });

  test('should handle an empty object', () => {
    const obj = {};
    const result = replaceJson(JSON.parse(JSON.stringify(obj)), 'fake');
    deepStrictEqual(result, {});
  });
});

describe('trimJson', () => {
  test('should trim a simple array', () => {
    const arr = [1, 2, 3, 4, 5];
    const result = trimJson(arr, 2);
    deepStrictEqual(result, [1, 2]);
  });

  test('should handle an array of objects', () => {
    const arr = [{ a: 1 }, { b: 2 }, { c: 3 }];
    const result = trimJson(arr, 1);
    deepStrictEqual(result, [{ a: 1 }]);
  });

  test('should handle nested arrays', () => {
    const arr = [1, [2, 3, 4], 5];
    const result = trimJson(arr, 2);
    deepStrictEqual(result, [1, [2, 3]]);
  });

  test('should trim arrays within an object', () => {
    const obj = { a: [1, 2, 3], b: { c: [4, 5, 6] } };
    const result = trimJson(obj, 1);
    deepStrictEqual(result, { a: [1], b: { c: [4] } });
  });

  test('should handle non-array/object inputs', () => {
    strictEqual(trimJson(null), null);
    strictEqual(trimJson(123), 123);
    strictEqual(trimJson('a string'), 'a string');
  });

  test('should handle an empty array', () => {
    const arr: any[] = [];
    const result = trimJson(arr, 2);
    deepStrictEqual(result, []);
  });

  test('should not change an array smaller than the limit', () => {
    const arr = [1, 2];
    const result = trimJson(arr, 3);
    deepStrictEqual(result, [1, 2]);
  });
});
