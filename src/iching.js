// I Ching engine: casting, the 64 hexagrams, and hexagram resolution.

// King Wen order, index 1..64. Chinese name + Wilhelm-Baynes English name.
export const NAMES = [
  null,
  { cn: "乾", en: "The Creative" },
  { cn: "坤", en: "The Receptive" },
  { cn: "屯", en: "Difficulty at the Beginning" },
  { cn: "蒙", en: "Youthful Folly" },
  { cn: "需", en: "Waiting" },
  { cn: "讼", en: "Conflict" },
  { cn: "师", en: "The Army" },
  { cn: "比", en: "Holding Together" },
  { cn: "小畜", en: "Taming Power of the Small" },
  { cn: "履", en: "Treading" },
  { cn: "泰", en: "Peace" },
  { cn: "否", en: "Standstill" },
  { cn: "同人", en: "Fellowship" },
  { cn: "大有", en: "Great Possession" },
  { cn: "谦", en: "Modesty" },
  { cn: "豫", en: "Enthusiasm" },
  { cn: "随", en: "Following" },
  { cn: "蛊", en: "Work on the Decayed" },
  { cn: "临", en: "Approach" },
  { cn: "观", en: "Contemplation" },
  { cn: "噬嗑", en: "Biting Through" },
  { cn: "贲", en: "Grace" },
  { cn: "剥", en: "Splitting Apart" },
  { cn: "复", en: "Return" },
  { cn: "无妄", en: "Innocence" },
  { cn: "大畜", en: "Taming Power of the Great" },
  { cn: "颐", en: "Nourishment" },
  { cn: "大过", en: "Preponderance of the Great" },
  { cn: "坎", en: "The Abysmal (Water)" },
  { cn: "离", en: "The Clinging (Fire)" },
  { cn: "咸", en: "Influence" },
  { cn: "恒", en: "Duration" },
  { cn: "遯", en: "Retreat" },
  { cn: "大壮", en: "Power of the Great" },
  { cn: "晋", en: "Progress" },
  { cn: "明夷", en: "Darkening of the Light" },
  { cn: "家人", en: "The Family" },
  { cn: "睽", en: "Opposition" },
  { cn: "蹇", en: "Obstruction" },
  { cn: "解", en: "Deliverance" },
  { cn: "损", en: "Decrease" },
  { cn: "益", en: "Increase" },
  { cn: "夬", en: "Breakthrough" },
  { cn: "姤", en: "Coming to Meet" },
  { cn: "萃", en: "Gathering Together" },
  { cn: "升", en: "Pushing Upward" },
  { cn: "困", en: "Oppression" },
  { cn: "井", en: "The Well" },
  { cn: "革", en: "Revolution" },
  { cn: "鼎", en: "The Cauldron" },
  { cn: "震", en: "The Arousing (Thunder)" },
  { cn: "艮", en: "Keeping Still (Mountain)" },
  { cn: "渐", en: "Gradual Progress" },
  { cn: "归妹", en: "The Marrying Maiden" },
  { cn: "丰", en: "Abundance" },
  { cn: "旅", en: "The Wanderer" },
  { cn: "巽", en: "The Gentle (Wind)" },
  { cn: "兑", en: "The Joyous (Lake)" },
  { cn: "涣", en: "Dispersion" },
  { cn: "节", en: "Limitation" },
  { cn: "中孚", en: "Inner Truth" },
  { cn: "小过", en: "Preponderance of the Small" },
  { cn: "既济", en: "After Completion" },
  { cn: "未济", en: "Before Completion" },
];

// Trigram by value = bottom + mid*2 + top*4 (yang = 1)
export const TRI = {
  7: { key: "qian", sym: "☰", nat: "Heaven" },
  3: { key: "dui", sym: "☱", nat: "Lake" },
  5: { key: "li", sym: "☲", nat: "Fire" },
  1: { key: "zhen", sym: "☳", nat: "Thunder" },
  6: { key: "xun", sym: "☴", nat: "Wind" },
  2: { key: "kan", sym: "☵", nat: "Water" },
  4: { key: "gen", sym: "☶", nat: "Mountain" },
  0: { key: "kun", sym: "☷", nat: "Earth" },
};

// King Wen lookup [upper trigram][lower trigram]
export const TABLE = {
  qian: { qian: 1, dui: 10, li: 13, zhen: 25, xun: 44, kan: 6, gen: 33, kun: 12 },
  dui: { qian: 43, dui: 58, li: 49, zhen: 17, xun: 28, kan: 47, gen: 31, kun: 45 },
  li: { qian: 14, dui: 38, li: 30, zhen: 21, xun: 50, kan: 64, gen: 56, kun: 35 },
  zhen: { qian: 34, dui: 54, li: 55, zhen: 51, xun: 32, kan: 40, gen: 62, kun: 16 },
  xun: { qian: 9, dui: 61, li: 37, zhen: 42, xun: 57, kan: 59, gen: 53, kun: 20 },
  kan: { qian: 5, dui: 60, li: 63, zhen: 3, xun: 48, kan: 29, gen: 39, kun: 8 },
  gen: { qian: 26, dui: 41, li: 22, zhen: 27, xun: 18, kan: 4, gen: 52, kun: 23 },
  kun: { qian: 11, dui: 19, li: 36, zhen: 24, xun: 46, kan: 7, gen: 15, kun: 2 },
};

export const ORD = ["bottom", "2nd", "3rd", "4th", "5th", "top"];

// Three-coin toss → one line. Yang face = 3, yin face = 2.
// 6 old yin (changing), 7 young yang, 8 young yin, 9 old yang (changing).
export function castLine() {
  let s = 0;
  for (let i = 0; i < 3; i++) s += Math.random() < 0.5 ? 3 : 2;
  if (s === 6) return { yang: false, changing: true };
  if (s === 7) return { yang: true, changing: false };
  if (s === 8) return { yang: false, changing: false };
  return { yang: true, changing: true };
}

const triValue = (a, b, c) => (a ? 1 : 0) + (b ? 2 : 0) + (c ? 4 : 0);

export function hexFromLines(lines) {
  const lo = TRI[triValue(lines[0].yang, lines[1].yang, lines[2].yang)];
  const up = TRI[triValue(lines[3].yang, lines[4].yang, lines[5].yang)];
  const num = TABLE[up.key][lo.key];
  return { num, ...NAMES[num], upper: up, lower: lo };
}

// Returns { primary, relating, changingIdx }
export function resolve(lines) {
  const primary = hexFromLines(lines);
  const changingIdx = lines
    .map((l, i) => (l.changing ? i : -1))
    .filter((i) => i >= 0);
  let relating = null;
  if (changingIdx.length) {
    relating = hexFromLines(
      lines.map((l) => ({ yang: l.changing ? !l.yang : l.yang, changing: false }))
    );
  }
  return { primary, relating, changingIdx };
}
