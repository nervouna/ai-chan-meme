export const CHARACTERS = ["claude", "gpt"] as const;
export type Character = (typeof CHARACTERS)[number];

export const CHARACTER_NAMES: Record<Character, string> = {
  claude: "Claude娘",
  gpt: "GPT娘",
};

export const EXPRESSIONS = [
  "happy",
  "deadpan",
  "doubt",
  "shocked",
  "crying",
  "salute",
  "thumbsup",
  "facepalm",
  "angry",
  "smug",
  "idea",
  "exhausted",
] as const;
export type Expression = (typeof EXPRESSIONS)[number];

export const MOODS: Record<Expression, { look: string; use: string }> = {
  happy: { look: "闭眼大笑、举拳欢呼", use: "开心、好消息、夸你、好主意" },
  deadpan: { look: "半眼平嘴冒汗", use: "无语、吐槽、行吧" },
  doubt: { look: "托腮皱眉、头顶问号", use: "质疑、这不对劲、你确定？" },
  shocked: { look: "瞪眼张嘴捧脸", use: "震惊、没想到、离谱" },
  crying: { look: "瀑布泪嚎哭", use: "委屈、被难住、不太严重的坏消息" },
  salute: { look: "笑着敬礼", use: "遵命、收到、马上办" },
  thumbsup: { look: "咧嘴竖拇指", use: "赞同、干得漂亮、稳了" },
  facepalm: { look: "捂脸低头", use: "没眼看、尴尬、扶额" },
  angry: { look: "鼓腮握拳冒青筋", use: "气鼓鼓、不服（对事不对人）" },
  smug: { look: "掩嘴得意笑", use: "得意、早说了吧、小意思" },
  idea: { look: "竖起食指、头顶灯泡", use: "灵光一闪、我有个主意" },
  exhausted: { look: "趴倒螺旋眼、灵魂出窍", use: "累瘫、上下文要爆了、改不动了" },
};

export function stickerFile(character: Character, expression: Expression): string {
  return `${character}-${expression}.jpg`;
}

const STICKER_FILES = new Set(
  CHARACTERS.flatMap((character) =>
    EXPRESSIONS.map((expression) => stickerFile(character, expression)),
  ),
);

export function isStickerFile(file: string): boolean {
  return STICKER_FILES.has(file);
}
