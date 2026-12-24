import type { Activity } from './types';
/** Peças do DigiDuck: polígonos sobre a imagem original (1254 x 1254). Cada área DigCompEdu vale duas peças. */
export const PIECES: { area: number; need: number; pts: string }[] = [
  { area: 1, need: 1, pts: '440,925 640,925 700,1106 860,1106 860,1200 490,1200 440,1050' },
  { area: 1, need: 3, pts: '864,915 950,935 1070,1100 1070,1200 860,1200 860,1106' },
  { area: 2, need: 1, pts: '620,866 868,862 866,1108 696,1108 636,955' },
  { area: 2, need: 3, pts: '270,640 560,640 560,880 280,880' },
  { area: 3, need: 1, pts: '560,640 830,640 830,868 560,880' },
  { area: 3, need: 3, pts: '830,622 1110,622 1110,866 830,868' },
  { area: 4, need: 1, pts: '706,470 850,470 850,640 706,640' },
  { area: 4, need: 3, pts: '850,470 990,470 1110,622 830,640 850,600' },
  { area: 5, need: 1, pts: '270,415 708,412 706,646 270,646' },
  { area: 5, need: 3, pts: '285,333 709,331 709,413 285,417' },
  { area: 6, need: 1, pts: '75,225 285,225 285,417 75,425' },
  { area: 6, need: 3, pts: '270,10 720,10 709,331 285,333' },
];
export const LEVELS = [0, 2, 4, 7, 10, 12];
export const LEVEL_IDS = ['starter', 'explorer', 'creator', 'innovator', 'mentor', 'champion'] as const;
export function passport(acts: Activity[]) {
  const byArea = [1, 2, 3, 4, 5, 6].map((a) => acts.filter((x) => x.area === a).length);
  const earned = PIECES.map((p) => byArea[p.area - 1] >= p.need);
  const pieces = earned.filter(Boolean).length;
  let level = 0; LEVELS.forEach((n, i) => { if (pieces >= n) level = i; });
  const has = (t: string, n = 1) => acts.filter((a) => a.type === t).length >= n;
  const badges = [
    { id: 'firstBrick', ok: acts.length >= 1, icon: 'ToyBrick' }, { id: 'tester', ok: has('guide', 3), icon: 'FlaskConical' }, { id: 'learner', ok: has('module', 6), icon: 'GraduationCap' },
    { id: 'thinker', ok: has('reflection', 3), icon: 'NotebookPen' }, { id: 'challenger', ok: has('challenge', 3), icon: 'Flag' }, { id: 'sharer', ok: has('share', 1), icon: 'HeartHandshake' },
    { id: 'promptsmith', ok: has('prompt', 3), icon: 'WandSparkles' }, { id: 'allRound', ok: byArea.every((n) => n > 0), icon: 'Hexagon' },
  ];
  const next = level < 5 ? LEVELS[level + 1] - pieces : 0;
  return { byArea, earned, pieces, level, badges, next };
}
