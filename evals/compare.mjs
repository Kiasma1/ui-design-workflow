// Offline I/O experiment. Read the entry files as bytes, never run their contents.
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseArgs} from 'node:util';

const ids = ['ui-design-workflow', 'design-taste-frontend', 'impeccable', 'emil-design-eng'];
export const cases = readFileSync(new URL('routing.jsonl', import.meta.url), 'utf8').trim().split(/\r?\n/).map(line => JSON.parse(line));

// Hand-labelled inputs, not an interpretation of the user prompt by a model.
function measure(dir, input, conditional) {
  const {selected, previewOnly, delegate, edit, count = 2, scope, requireAll} = input;
  const drafts = selected ? 0 : count;
  const stop = previewOnly ? 'preview' : !selected && !delegate ? 'wait' : !edit ? 'record' : 'deliver';
  const skip = conditional && scope === 'static' && !requireAll;
  const entries = stop === 'deliver' ? (skip ? 3 : 4) : drafts ? 2 : 1;
  const reads = {};
  for (const name of ids.slice(0, entries)) {
    const path = name === ids[0] ? new URL('../SKILL.md', import.meta.url) : join(dir, name, 'SKILL.md');
    const data = readFileSync(path);
    const declared = data.toString('utf8').match(/^name:[ \t]*["']?([a-z0-9-]+)["']?[ \t]*\r?$/m)?.[1];
    if (declared !== name) throw Error('Wrong skill entry for ' + name);
    reads[name] = data.byteLength;
  }
  return {drafts, stop, reads, bytes:Object.values(reads).reduce((a, b) => a + b, 0)};
}

export function compare(dir, {id, input, expect}) {
  const full = measure(dir, input, false);
  const conditional = measure(dir, input, true);
  const mismatch = [full, conditional].some(x => x.stop !== expect.stop || x.drafts !== expect.drafts) ||
    Object.hasOwn(full.reads, ids[3]) !== (expect.stop === 'deliver') ||
    Object.hasOwn(conditional.reads, ids[3]) !== (expect.stop === 'deliver' && !expect.skipEmil);
  return {id, full, conditional, savedBytes:full.bytes - conditional.bytes, mismatch};
}

if (import.meta.main) {
  const {values:{dir, test, help}} = parseArgs({options:{
    dir:{type:'string'}, test:{type:'string'}, help:{type:'boolean'}
  }});
  if (help || !dir) {
    console.error('node evals/compare.mjs --dir <skills-directory> [--test <case-id>]');
    process.exit(help ? 0 : 2);
  }
  const selected = cases.filter(c => !test || c.id === test);
  if (!selected.length) throw Error('Unknown test case');
  for (const scenario of selected) {
    const row = compare(dir, scenario);
    console.log(JSON.stringify(row));
    if (row.mismatch) process.exitCode = 1;
  }
}
