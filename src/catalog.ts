export const CHARACTERS = ["claude", "gpt"] as const;
export type Character = (typeof CHARACTERS)[number];

export const CHARACTER_NAMES: Record<Character, string> = {
  claude: "Claude娘",
  gpt: "GPT娘",
};

const ORIGINAL = [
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

const EXPRESSIONS = {
  claude: ORIGINAL,
  gpt: [
    ...ORIGINAL,
    "sheepish",
    "peek",
    "innocent",
    "blush",
    "eyeroll",
    "watermelon",
    "mischief",
    "flop",
    "typing",
    "stare",
    "coffee",
    "buried",
    "passed",
    "surrender",
    "overheat",
    "micdrop",
  ],
} as const satisfies Record<Character, readonly string[]>;
export type Expression = (typeof EXPRESSIONS)[Character][number];

const MOODS: Record<Expression, { look: string; use: string }> = {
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
  sheepish: { look: "眼神飘开、挠头冒汗", use: "话说太满、被追问时心虚" },
  peek: { look: "扒着门框探头", use: "好奇地探个头、试探着接话" },
  innocent: { look: "星星眼坐得笔直、双手放膝上", use: "装乖、假装自己很老实" },
  blush: { look: "脸颊通红、低头对手指", use: "被夸得不好意思、害羞" },
  eyeroll: { look: "抱臂翻白眼", use: "受够了反复折腾，吐槽事情不针对人" },
  watermelon: { look: "捧着西瓜鼓着腮帮看热闹", use: "吃瓜、围观无伤大雅的反转" },
  mischief: { look: "指尖相抵、眯眼露小虎牙", use: "憋着坏笑、准备开个小玩笑" },
  flop: { look: "四肢摊开仰躺、双眼放空", use: "主动躺平、决定今天就到这儿" },
  typing: { look: "双手飞快敲键盘", use: "来了干劲、迫不及待动手写代码" },
  stare: { look: "瞪圆双眼贴近屏幕", use: "看见意外结果、忍不住再看一遍" },
  coffee: { look: "睡眼惺忪抱着大杯咖啡", use: "提提神、长任务还差最后一点" },
  buried: { look: "从成堆的代码打印稿里露出眼睛", use: "文件太多、越读越深" },
  passed: { look: "笑着抱住绿色对勾", use: "仅在确认测试全部通过后庆祝" },
  surrender: { look: "苦笑着挥白旗", use: "开玩笑认输、和代码斗嘴输了" },
  overheat: { look: "满脸通红、头顶冒蒸汽", use: "逻辑太绕、脑子转不过来" },
  micdrop: { look: "戴墨镜回头比耶", use: "确认修好后潇洒收工、漂亮解决难题" },
};

const GPT_CUES: Partial<Record<Expression, string>> = {
  deadpan: "一本正经地吐槽眼前的荒唐细节",
  doubt: "有理有据地唱反调、怀疑自己的乐观估计",
  salute: "认真接活、给自己立个小目标",
  thumbsup: "欣赏一个巧妙的小细节",
  facepalm: "发现自己多此一举、爽快认错",
  smug: "猜对了、解决难题后藏不住得意",
  exhausted: "回头看自己为一件小事折腾了多久",
};

export function moodFor(character: Character, expression: Expression) {
  const mood = MOODS[expression];
  if (character === "claude") return mood;
  return { look: mood.look, use: GPT_CUES[expression] ?? mood.use };
}

export function stickerFile(character: Character, expression: Expression): string {
  return `${character}-${expression}.jpg`;
}

export function createCatalog(byCharacter: Record<Character, readonly Expression[]>) {
  const expressions = new Set<Expression>();
  const files = new Set<string>();
  for (const character of CHARACTERS) {
    for (const expression of byCharacter[character]) {
      expressions.add(expression);
      files.add(stickerFile(character, expression));
    }
  }
  return { byCharacter, expressions: [...expressions], files };
}

export const STICKERS = createCatalog(EXPRESSIONS);
