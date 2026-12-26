import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {cases, compare} from './compare.mjs';

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'design-eval-'));
  t.after(() => rmSync(dir, {recursive:true, force:true}));
  function install(name, declared = name) {
    mkdirSync(join(dir, name), {recursive:true});
    const body = `---\nname: ${declared}\n---\n界面\n`;
    writeFileSync(join(dir, name, 'SKILL.md'), body);
    return Buffer.byteLength(body);
  }
  return {dir, install};
}

test('仅选 B 时不需要设计技能，预览或代选不触发后两步', t => {
  const {dir, install} = fixture(t);
  const run = id => compare(dir, cases.find(c => c.id === id));
  assert.equal(run('03').full.stop, 'record');
  install('design-taste-frontend');
  for (const id of ['01','choose','native']) {
    const row = run(id);
    assert.equal(row.mismatch, false);
    assert.equal(Object.keys(row.full.reads).length, 2);
    assert.equal(row.savedBytes, 0);
  }
});

test('候选策略只在确定为静态且未要求三步的场景省去 Emil', t => {
  const {dir, install} = fixture(t);
  const sizes = ['design-taste-frontend','impeccable','emil-design-eng'].map(name => install(name));
  assert.equal(new Set(cases.map(c => c.id)).size, cases.length);
  const rows = cases.map(c => compare(dir,c));
  for (const row of rows) assert.equal(row.mismatch, false, row.id);
  assert.deepEqual(rows.filter(x => x.savedBytes).map(x => [x.id, x.savedBytes]), [['static', sizes[2]]]);
  for (const id of ['02','09','gesture','static-full','delegate-edit']) {
    const row = rows.find(r => r.id === id);
    assert.equal(row.full.stop, 'deliver');
    assert.equal(Object.keys(row.full.reads).length, 4);
    assert.deepEqual(row.full, row.conditional);
  }
});

test('上游名称错误或缺文件时不计为节省', t => {
  const {dir, install} = fixture(t);
  const run = () => compare(dir, cases.find(c => c.id === 'static'));
  install('design-taste-frontend', 'design-taste-frontend-old');
  assert.throws(run, /Wrong skill entry/);
  install('design-taste-frontend');
  assert.throws(run, {code:'ENOENT'});
});
