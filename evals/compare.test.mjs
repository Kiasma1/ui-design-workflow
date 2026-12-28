import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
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

test('局部修复只读相关入口，完整流程和交互复测仍保留', t => {
  const {dir, install} = fixture(t);
  const sizes = ['design-taste-frontend','impeccable','emil-design-eng'].map(name => install(name));
  assert.equal(new Set(cases.map(c => c.id)).size, cases.length);
  const rows = cases.map(c => compare(dir,c));
  for (const row of rows) assert.equal(row.mismatch, false, row.id);
  assert.deepEqual(rows.filter(x => x.savedBytes).map(x => [x.id, x.savedBytes]), [
    ['static', sizes[2]], ['local-focus', sizes[0]+sizes[1]], ['local-static', sizes[0]+sizes[1]+sizes[2]],
    ['local-click', sizes[0]+sizes[1]], ['local-gesture', sizes[0]+sizes[1]]
  ]);
  for (const id of ['02','09','gesture','static-full','delegate-edit','local-full']) {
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

test('真实入口有可执行正文、授权边界、三项依赖与最终构建复测要求', () => {
  const entry = readFileSync(new URL('../SKILL.md', import.meta.url), 'utf8');
  const body = entry.replace(/^---\r?\n[\s\S]+?\r?\n---\r?\n/, '');
  assert.notEqual(body, entry);
  assert.match(body, /选稿.*获准修改/);
  for (const name of ['design-taste-frontend','impeccable','emil-design-eng']) {
    assert.ok(body.includes('$' + name), name);
  }
  assert.match(body, /局部修复/);
  assert.match(body, /完整三步/);
  assert.match(body, /最终构建.{0,8}复测/);
});
