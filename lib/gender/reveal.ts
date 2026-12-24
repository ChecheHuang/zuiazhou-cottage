// 模擬性別趴的規則（前後台共用，不可 import server-only 模組）

export const GENDERS = ["boy", "girl"] as const;
export type Gender = (typeof GENDERS)[number];

export const GENDER_REVEAL_PATH = "/gender-reveal";
/** 氣球要戳幾下才會爆：後台沒設定或填的不是數字時用這個值 */
export const DEFAULT_PUMPS_TO_POP = 50;
export const MAX_PUMPS_TO_POP = 200;

// 後台存的是文字；先轉半形，中文輸入法打的全形數字也能用
export const parsePumpsToPop = (raw: string): number => {
  const text = raw.normalize("NFKC").trim();
  if (!/^\d+$/.test(text)) return DEFAULT_PUMPS_TO_POP;
  return Math.min(Math.max(Number(text), 1), MAX_PUMPS_TO_POP);
};

const CODE_LENGTH = 8;
const CODE_CHARS = "abcdefghijkmnpqrstuvwxyz23456789";
const CODE_PATTERN = new RegExp(`^[${CODE_CHARS}]{${CODE_LENGTH}}$`);

export const randomGender = (): Gender =>
  Math.random() < 0.5 ? "boy" : "girl";

// FNV-1a 雜湊，最後混合高低位元，避免只看代碼最後一個字就猜得出來
const hash = (text: string) => {
  const h = [...text].reduce(
    (acc, ch) => Math.imul(acc ^ ch.charCodeAt(0), 0x01000193),
    0x811c9dc5,
  );
  return (h ^ (h >>> 13) ^ (h >>> 21)) >>> 0;
};

// 驚喜連結的代碼是隨機字串，性別由雜湊值決定，親友從網址看不出答案。
// 這只是防爆雷，不是加密：懂程式的人仍然算得出來。
// 注意：改了雜湊方式，已經傳出去的連結答案會跟著變。
export const genderOfCode = (code: string): Gender =>
  hash(code) % 2 === 0 ? "boy" : "girl";

const randomCode = () =>
  Array.from(
    { length: CODE_LENGTH },
    () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)],
  ).join("");

export const createSurpriseCode = (gender: Gender): string => {
  const code = randomCode();
  return genderOfCode(code) === gender ? code : createSurpriseCode(gender);
};

export const parseSurpriseCode = (raw: unknown): string | null =>
  typeof raw === "string" && CODE_PATTERN.test(raw) ? raw : null;

export const surprisePath = ({
  code,
  babyName,
}: {
  code: string;
  babyName: string;
}) => {
  const params = new URLSearchParams({ r: code });
  if (babyName) params.set("name", babyName);
  return `${GENDER_REVEAL_PATH}?${params.toString()}`;
};
