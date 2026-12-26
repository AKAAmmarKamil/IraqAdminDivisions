import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { findDivision } from 'iraq-admin-divisions';
import { containsPoint, locate } from 'iraq-admin-divisions-boundaries';

const expected = JSON.parse(readFileSync(new URL('../../../conformance/boundaries.json', import.meta.url), 'utf8'));

test('locate matches .NET', () => {
  for (const [latitude, longitude, code] of expected.locate) {
    assert.equal(locate(latitude, longitude)?.code ?? null, code, `${latitude}, ${longitude}`);
  }
});

test('levels walk up from the sub-district', () => {
  const [latitude, longitude, code] = expected.locate.find((point) => point[2] !== null);
  const subDistrict = findDivision(code);
  assert.equal(locate(latitude, longitude, 'district'), subDistrict.district);
  assert.equal(locate(latitude, longitude, 'governorate'), subDistrict.governorate);
  assert.equal(containsPoint(subDistrict.governorate.code, latitude, longitude), true);
  assert.equal(containsPoint(code, 0, 0), false);
});

test('outside Iraq gives null', () => {
  assert.equal(locate(0, 0), null);
  assert.equal(locate(0, 0, 'governorate'), null);
});

test('bad input throws a RangeError', () => {
  const calls = [
    () => locate(NaN, 44),
    () => locate(33, '44'),
    () => locate(-91, 44),
    () => locate(33, 181),
    () => locate(33, 44, 'city'),
    () => containsPoint('IQG99', 33, 44),
  ];
  for (const call of calls) {
    assert.throws(call, RangeError, String(call));
  }
});

test('require gives the same answers', () => {
  const commonJs = createRequire(import.meta.url)('iraq-admin-divisions-boundaries');
  const [latitude, longitude, code] = expected.locate.find((point) => point[2] !== null);
  assert.equal(commonJs.locate(latitude, longitude).code, code);
});

test('import and require share one copy of the data', () => {
  const load = createRequire(import.meta.url);
  const [latitude, longitude, code] = expected.locate.find((point) => point[2] !== null);
  assert.equal(load('iraq-admin-divisions-boundaries').locate(latitude, longitude), findDivision(code));
  assert.equal(load('iraq-admin-divisions').findDivision(code), findDivision(code));
});

test('a null level means the sub-district', () => {
  const [latitude, longitude, code] = expected.locate.find((point) => point[2] !== null);
  assert.equal(locate(latitude, longitude, null)?.code, code);
});
