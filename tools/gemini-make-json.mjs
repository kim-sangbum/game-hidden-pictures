// gemini-specs.mjs 의 바꿀 곳 목록으로 public/puzzles/theme2_NN.json 을 만든다.
// 상태가 proposed(제안) 인 파일만 덮어쓴다. 합성한 뒤의 파일은 건드리지 않는다.
// 사용법: node tools/gemini-make-json.mjs 05 06 ...
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const nums = process.argv.slice(2).flatMap((a) => a.split(',')).filter(Boolean).map((a) => a.replace(/^theme2_/, '').padStart(2, '0'));
if (nums.length === 0) { console.error('번호를 적어 주세요. 예: node tools/gemini-make-json.mjs 05 06'); process.exit(1); }

const specs = (await import(pathToFileURL(path.join(import.meta.dirname, 'gemini-specs.mjs')).href + '?t=' + Date.now())).default;
const stages = fs.readFileSync(path.join(root, 'src', 'utils', 'stagesData.ts'), 'utf8');

for (const nn of nums) {
  const n = Number(nn);
  const id = `theme2_${nn}`;
  const m = stages.match(new RegExp(`id: 'hr_${n}',[^\\n]*?title: '([^']*)'[^\\n]*?originalImage: '/([^']*)'`));
  if (!m) throw new Error('stagesData.ts 에 없어요: hr_' + n);
  const file = path.join(root, 'public', 'puzzles', `${id}.json`);
  if (fs.existsSync(file)) {
    const old = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (old.status !== 'proposed') { console.log(`${id}: 상태가 ${old.status} 라서 건너뜀`); continue; }
  }
  const want = n <= 25 ? 5 : 7;
  const list = specs[nn];
  if (!list) throw new Error(`gemini-specs.mjs 에 '${nn}' 이 없어요`);
  if (list.length !== want) throw new Error(`${id}: 바꿀 곳이 ${list.length}개예요 (${want}개여야 해요)`);
  const p = {
    id, theme: 'heroes', title: m[1], stage: Math.ceil(n / 5),
    source: m[2], edited: `work/edited/${id}.png`,
    imageA: `assets/pairs/${id}_a.jpg`, imageB: `assets/pairs/${id}_b.jpg`,
    status: 'proposed',
    changes: list.map(([x, y, w, h, target, change]) => ({ box: { x, y, w, h }, target, change })),
  };
  const body = JSON.stringify(p, null, 2).replace(/\{\s+"x": ([\d.]+),\s+"y": ([\d.]+),\s+"w": ([\d.]+),\s+"h": ([\d.]+)\s+\}/g, '{ "x": $1, "y": $2, "w": $3, "h": $4 }');
  fs.writeFileSync(file, body + '\n');
  console.log(`${id}: ${p.title}, ${list.length}곳`);
}
