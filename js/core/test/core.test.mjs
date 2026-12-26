import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import * as iraq from 'iraq-admin-divisions';

const expected = JSON.parse(readFileSync(new URL('../../../conformance/core.json', import.meta.url), 'utf8'));
const codes = (divisions) => divisions.map((division) => division.code);

function describe(division) {
  return {
    ...division.toJSON(),
    governorate: division.governorate.code,
    district: division.district?.code ?? null,
    children: codes(division.children),
    localities: codes(division.localities),
    carvedOut: codes(division.carvedOut),
  };
}

test('every division matches .NET', () => {
  for (const division of expected.divisions) {
    assert.deepStrictEqual(describe(iraq.findDivision(division.code)), division, division.code);
  }

  assert.deepStrictEqual(
    codes(iraq.getAllDivisions()),
    codes(expected.divisions.filter((division) => !division.isDeprecated)),
  );
});

test('search matches .NET', () => {
  for (const { query, limit, level, results } of expected.searches) {
    const actual = iraq.searchDivisions(query, { limit, level: level ?? undefined })
      .map(({ division, score }) => `${division.code}:${score}`);
    assert.deepStrictEqual(actual, results, `'${query}' limit ${limit} level ${level}`);
  }
});

test('nearest matches .NET', () => {
  for (const [latitude, longitude, governorate, district, subDistrict] of expected.nearest) {
    const actual = ['governorate', 'district', 'subDistrict']
      .map((level) => iraq.nearestDivision(latitude, longitude, level).code);
    assert.deepStrictEqual(actual, [governorate, district, subDistrict], `${latitude}, ${longitude}`);
  }
});

test('codes are trimmed and case-insensitive', () => {
  assert.equal(iraq.findDivision(' iqg02 ')?.code, 'IQG02');
});

test('unknown codes give null or false', () => {
  for (const code of ['IQG99', '', null, undefined, 7]) {
    assert.equal(iraq.findDivision(code), null);
    assert.equal(iraq.isValidCode(code), false);
    assert.equal(iraq.isWithin(code, 'IQG02'), false);
    assert.equal(iraq.isWithin('IQG02', code), false);
  }
});

test('levels and deprecated codes are validated', () => {
  assert.equal(iraq.isValidCode('IQG02', 'governorate'), true);
  assert.equal(iraq.isValidCode('IQG02', 'district'), false);
  const deprecated = expected.divisions.find((division) => division.isDeprecated);
  if (deprecated) {
    assert.equal(iraq.isValidCode(deprecated.code), false);
  }
});

test('descendants and addresses', () => {
  const descendants = codes(iraq.getDescendants('IQG02'));
  assert.ok(descendants.length > 0);
  assert.ok(descendants.every((code) => iraq.isWithin(code, 'IQG02')));
  assert.equal(iraq.formatAddress('IQG02', 'en'), iraq.findDivision('IQG02').name.en);
});

test('bad input throws a RangeError', () => {
  const calls = [
    () => iraq.getDescendants('IQG99'),
    () => iraq.getAddress('IQG99'),
    () => iraq.formatAddress('IQG02', 'fr'),
    () => iraq.isValidCode('IQG02', 'city'),
    () => iraq.searchDivisions('Basra', { level: 'city' }),
    () => iraq.nearestDivision(NaN, 44),
    () => iraq.nearestDivision('33', 44),
    () => iraq.nearestDivision(91, 44),
    () => iraq.nearestDivision(33, 181),
    () => iraq.nearestDivision(33, 44, 'city'),
  ];
  for (const call of calls) {
    assert.throws(call, RangeError, String(call));
  }
});

test('a query without text or with no room gives no results', () => {
  assert.deepStrictEqual(iraq.searchDivisions(null), []);
  assert.deepStrictEqual(iraq.searchDivisions('Basra', { limit: 0 }), []);
  assert.deepStrictEqual(iraq.searchDivisions('Basra', { limit: NaN }), []);
});

test('the data cannot be changed', () => {
  const division = iraq.findDivision('IQG02');
  assert.throws(() => { division.code = 'x'; }, TypeError);
  assert.throws(() => { division.name.en = 'x'; }, TypeError);
  assert.throws(() => { division.aliases.push('x'); }, TypeError);
  assert.throws(() => { division.children.push(division); }, TypeError);
  assert.throws(() => { iraq.getGovernorates().pop(); }, TypeError);
});

test('JSON.stringify gives plain data without links', () => {
  const data = JSON.parse(JSON.stringify(iraq.findDivision('IQG02').children[0]));
  assert.equal(data.parentCode, 'IQG02');
  assert.equal('parent' in data, false);
  assert.equal('children' in data, false);
});

test('require gives the same answers', () => {
  const commonJs = createRequire(import.meta.url)('iraq-admin-divisions');
  assert.deepStrictEqual(codes(commonJs.getGovernorates()), codes(iraq.getGovernorates()));
});

// Where JavaScript's defaults differ from .NET: U+0085 is a space, U+FEFF is not, and only ASCII is upper-cased in a code.
test('spaces and letter case follow .NET', () => {
  assert.equal(iraq.findDivision('\u0085iqg02\t')?.code, 'IQG02');
  assert.equal(iraq.findDivision('\ufeffIQG02'), null);
  assert.equal(iraq.findDivision('\u0131QG02'), null);
  assert.deepEqual(iraq.searchDivisions('\u0085Basra\u0085'), iraq.searchDivisions('Basra'));
  assert.equal(iraq.searchDivisions('Zubair\u0130')[0]?.score, iraq.searchDivisions('Zubairx')[0]?.score);
});

test('unexpected input only ever throws a RangeError', () => {
  const hostile = Object.create(null);
  assert.throws(() => iraq.getAddress(hostile), RangeError);
  assert.throws(() => iraq.formatAddress('IQG01', hostile), RangeError);
  assert.throws(() => iraq.isValidCode('IQG01', hostile), RangeError);
  assert.throws(() => iraq.searchDivisions('Basra', { limit: '3' }), RangeError);
  assert.throws(() => iraq.searchDivisions('Basra', { limit: 3n }), RangeError);
  assert.deepEqual(iraq.searchDivisions('Basra', null), iraq.searchDivisions('Basra'));
});

test('isValidCode works as an array filter', () => {
  assert.deepStrictEqual(['IQG02', 'IQG99', 'IQG08'].filter(iraq.isValidCode), ['IQG02', 'IQG08']);
});

test('a null option means omitted', () => {
  assert.equal(iraq.isValidCode('IQG02', null), true);
  assert.deepStrictEqual(iraq.searchDivisions('Basra', { limit: null, level: null }), iraq.searchDivisions('Basra'));
  assert.equal(iraq.nearestDivision(33.3, 44.4, null), iraq.nearestDivision(33.3, 44.4));
});

test('a division prints its name and code', () => {
  const division = iraq.findDivision('IQG02');
  assert.equal(String(division), `${division.name.en} (IQG02)`);
});
