import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { csvCell, CsvError, parseCsv, splitCsv } from '../src/csv.ts';

describe('splitCsv', () => {
  it('splits lines and cells', () => {
    assert.deepEqual(splitCsv('a,b\n1,2\n'), [
      ['a', 'b'],
      ['1', '2'],
    ]);
  });

  it('keeps a delimiter, a line break and a doubled quote inside quotes', () => {
    assert.deepEqual(splitCsv('"a,b","one\ntwo","say ""hi"""'), [['a,b', 'one\ntwo', 'say "hi"']]);
  });

  it('leaves out empty lines and reads a last line with no line break', () => {
    assert.deepEqual(splitCsv('a\n\n1'), [['a'], ['1']]);
  });

  it('takes another delimiter', () => {
    assert.deepEqual(splitCsv('a;b', ';'), [['a', 'b']]);
  });

  it('refuses a quote that is never closed', () => {
    assert.throws(() => splitCsv('a,"b'), CsvError);
  });
});

describe('parseCsv', () => {
  it('reads rows by column name and fills a short row', () => {
    assert.deepEqual(parseCsv('a,b\n1\n'), { columns: ['a', 'b'], rows: [{ a: '1', b: '' }] });
  });

  it('refuses an empty file, a long row and a column named twice', () => {
    assert.throws(() => parseCsv(''), /The file is empty/);
    assert.throws(() => parseCsv('a\n1,2'), /Row 1 has 2 cells, but there are 1 columns/);
    assert.throws(() => parseCsv('a,a\n1,2'), /Two columns are named "a"/);
  });
});

it('csvCell quotes only what has to be quoted', () => {
  assert.equal(csvCell('plain'), 'plain');
  assert.equal(csvCell('a,b'), '"a,b"');
  assert.equal(csvCell('say "hi"'), '"say ""hi"""');
});
