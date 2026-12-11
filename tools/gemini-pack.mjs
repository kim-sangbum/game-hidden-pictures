// Gemini 웹/앱에 올릴 번호별 요청 묶음을 만든다: work/gemini/theme2_NN/
//   1_원본_*.jpg, 2_위치표시_*_boxes.png, 요청문.txt, 사용법.txt
// 먼저 npm run gemini-plan -- <번호> 로 작업 파일과 상자 그림을 만들어 두어야 한다.
// 사용법: node tools/gemini-pack.mjs 04 05 ...
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const ids = process.argv.slice(2).flatMap((a) => a.split(',')).filter(Boolean).map((a) => a.startsWith('theme') ? a : `theme2_${a.padStart(2, '0')}`);
if (ids.length === 0) { console.error('번호를 적어 주세요. 예: node tools/gemini-pack.mjs 04 05'); process.exit(1); }

// JPG/PNG 파일 머리에서 크기를 읽는다
function imageSize(file) {
  const b = fs.readFileSync(file);
  if (b[0] === 0x89) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  let i = 2;
  while (i < b.length) {
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xc3) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  throw new Error('크기를 못 읽었어요: ' + file);
}

for (const id of ids) {
  const p = JSON.parse(fs.readFileSync(path.join(root, 'public', 'puzzles', `${id}.json`), 'utf8'));
  const src = path.join(root, 'public', p.source);
  const boxes = path.join(root, 'work', 'preview', `${id}_boxes.png`);
  if (!fs.existsSync(boxes)) throw new Error(`상자 그림이 없어요: ${boxes}  (npm run pair -- ${id} boxes)`);
  const { w, h } = imageSize(src);
  const dir = path.join(root, 'work', 'gemini', id);
  fs.mkdirSync(dir, { recursive: true });
  const srcName = path.basename(p.source);
  const boxName = `${id}_boxes.png`;
  fs.copyFileSync(src, path.join(dir, `1_원본_${srcName}`));
  fs.copyFileSync(boxes, path.join(dir, `2_위치표시_${boxName}`));

  const n = p.changes.length;
  const list = p.changes.map((c, i) => `${i + 1}. ${c.target} → ${c.change}`).join('\n');
  const text = `첨부한 그림 2장으로 틀린그림찾기 짝 그림을 만들어 줘.
- 그림 1 (${srcName}): 편집할 원본
- 그림 2 (${boxName}): 고칠 위치를 빨간 상자로 표시한 참고 그림. 이 그림은 편집하지 마.

[가장 중요한 규칙: 부분 편집만]
- 그림을 새로 생성하거나 다시 그리지 마. 원본 픽셀 위에서 빨간 상자 ${n}곳 안만 부분 편집(인페인팅)해.
- 빨간 상자 밖은 원본과 픽셀 하나까지 똑같아야 해.
  선, 색, 밝기, 물건의 개수와 위치까지 그대로.
- 비슷해 보여도 선과 위치가 조금씩 달라지면 실패야.
- 결과물에는 빨간 상자와 번호를 그리지 마.
- 크기는 원본과 같은 ${w} × ${h} 픽셀(또는 정확히 2배인 ${w * 2} × ${h * 2}), 가로세로 비율도 원본과 똑같이.
- 부분 편집 기능이 없어서 그림 전체를 다시 그려야 한다면, 만들지 말고 먼저 그렇다고 알려 줘.
- 사람의 얼굴은 바꾸지 마.

[상자별로 바꿀 것]
${list}

각 변경은 반드시 해당 빨간 상자 안에서만 끝나야 해.
`;
  // 메모장에서도 한글이 깨지지 않게 BOM + 윈도우 줄바꿈으로 저장
  fs.writeFileSync(path.join(dir, '요청문.txt'), '﻿' + text.replace(/\n/g, '\r\n'));

  const how = `${p.title} (${id})

1. Gemini 웹/앱에 아래 두 그림을 올린다.
   - 1_원본_${srcName}
   - 2_위치표시_${boxName}
2. 요청문.txt 의 내용을 모두 복사해서 붙여 넣는다.
3. 받은 그림을 아래 이름으로 저장한다 (덮어써도 됨).
   ${path.join(root, p.edited.replace(/\//g, path.sep))}
4. Claude에게 "${id} 넣었어" 라고 말한다.

바꿀 곳 ${n}개 / 원본 크기 ${w} × ${h}
`;
  fs.writeFileSync(path.join(dir, '사용법.txt'), '﻿' + how.replace(/\n/g, '\r\n'));
  console.log(`${id}: ${n}곳, ${w}x${h} → ${dir}`);
}
