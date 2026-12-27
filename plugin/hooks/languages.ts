import type { Words } from '../types'

// The languages listed. Any other works too, by its name
export const LANGUAGES: Record<string, string> = {
  ja: '日本語', en: 'English', zh: '简体中文', 'zh-TW': '繁體中文', ko: '한국어',
  es: 'Español', pt: 'Português', fr: 'Français', de: 'Deutsch', it: 'Italiano',
  nl: 'Nederlands', pl: 'Polski', cs: 'Čeština', hu: 'Magyar', ro: 'Română',
  sv: 'Svenska', da: 'Dansk', no: 'Norsk', fi: 'Suomi', el: 'Ελληνικά',
  ru: 'Русский', uk: 'Українська', tr: 'Türkçe', ar: 'العربية', he: 'עברית',
  fa: 'فارسی', ur: 'اردو', hi: 'हिन्दी', bn: 'বাংলা', ta: 'தமிழ்', ne: 'नेपाली',
  si: 'සිංහල', th: 'ไทย', vi: 'Tiếng Việt', id: 'Bahasa Indonesia', ms: 'Bahasa Melayu',
  tl: 'Filipino', my: 'မြန်မာ', km: 'ខ្មែរ', mn: 'Монгол', sw: 'Kiswahili',
}

export const nameOf = (language: string) => LANGUAGES[language] ?? language

// What each listed language is called in English, Japanese and the computer's own
const calledAs = (code: string, locale: string | undefined) => {
  try {
    const ask = code === 'zh' ? 'zh-Hans' : code === 'zh-TW' ? 'zh-Hant' : code
    return new Intl.DisplayNames(locale === undefined ? undefined : [locale], { type: 'language' }).of(ask)
  } catch {
    return undefined
  }
}

/** Matches a typed name or code to a listed language; else keeps it as typed */
export const normalize = (typed: string) => {
  const t = typed.trim().slice(0, 60)
  const low = t.toLowerCase()
  const hit = Object.entries(LANGUAGES).find(
    ([code, name]) => code.toLowerCase() === low || name.toLowerCase() === low,
  )
  if (hit !== undefined) return hit[0]
  if (['chinese', '中国語'].includes(low)) return 'zh'
  const called = Object.keys(LANGUAGES).find(code =>
    ['en', 'ja', undefined].some(locale => calledAs(code, locale)?.toLowerCase() === low),
  )
  return called ?? t
}

export const isRtl = (language: string) => ['ar', 'he', 'fa', 'ur'].includes(language)

const share = (text: string, re: RegExp) => (text.match(re) ?? []).length / Math.max(1, text.length)

/** Text surely in that language already. The model judges the rest. */
export const isSurely = (language: string, text: string) => {
  if (language === 'ja') return share(text, /[\u3040-\u30ff]/g) > 0.15
  if (language === 'ko') return share(text, /[\uac00-\ud7af]/g) > 0.2
  if (language === 'en') {
    const words = text.toLowerCase().match(/[a-z']+/g) ?? []
    const common = words.filter(w => /^(the|and|is|to|of|that|this|it|for|i'm|with)$/.test(w))
    return common.length / Math.max(1, words.length) > 0.15
  }
  return false
}

// The letters of the listed languages that do not use Latin ones
const SCRIPTS: Record<string, RegExp> = {
  ja: /[\u3040-\u30ff]/g,
  zh: /\p{Script=Han}/gu,
  'zh-TW': /\p{Script=Han}/gu,
  ko: /\p{Script=Hangul}/gu,
  ru: /\p{Script=Cyrillic}/gu,
  uk: /\p{Script=Cyrillic}/gu,
  mn: /\p{Script=Cyrillic}/gu,
  ar: /\p{Script=Arabic}/gu,
  fa: /\p{Script=Arabic}/gu,
  ur: /\p{Script=Arabic}/gu,
  he: /\p{Script=Hebrew}/gu,
  el: /\p{Script=Greek}/gu,
  hi: /\p{Script=Devanagari}/gu,
  ne: /\p{Script=Devanagari}/gu,
  bn: /\p{Script=Bengali}/gu,
  ta: /\p{Script=Tamil}/gu,
  si: /\p{Script=Sinhala}/gu,
  th: /\p{Script=Thai}/gu,
  my: /\p{Script=Myanmar}/gu,
  km: /\p{Script=Khmer}/gu,
}

/** Whether a translation came back in some other language, as far as its letters tell */
export const isAstray = (language: string, text: string) => {
  const count = (re: RegExp) => (text.match(re) ?? []).length
  const letters = count(/\p{L}/gu)
  // A few words may be names and code alone
  if (letters < 20 || LANGUAGES[language] === undefined) return false
  const notLatin = letters - count(/\p{Script=Latin}/gu)
  const own = SCRIPTS[language]
  if (own === undefined) return notLatin / letters > 0.4
  // By share, not by a single letter: a file name in the text may be in any language.
  // Japanese is about half kana. Chinese has none, and Japanese is up to half Chinese characters
  const least = language === 'ja' ? 0.25 : language.startsWith('zh') ? 0.7 : 0.5
  return notLatin / letters < 0.1 || count(own) / notLatin < least
}

export const EN: Words = {
  title: 'Thinking',
  newest: 'Newest first',
  past: 'Translate earlier ones',
  showSource: 'Show original',
  hideSource: 'Hide original',
  empty: 'No thinking yet. It appears here from the next reply.',
  translating: 'Translating…',
  failed: 'Could not translate',
  retry: 'Try again',
  language: 'Language',
  other: 'Other language (type its name)',
  set: 'Use',
  turnOn: 'Turn translation on',
  turnOff: 'Turn translation off',
  isOn: 'Translation is on',
  isOff: 'Translation is off',
  fold: 'Fold translations',
  unfold: 'Unfold translations',
}

export const JA: Words = {
  title: '思考',
  newest: '新しい順',
  past: 'これまでの分も訳す',
  showSource: '原文も見る',
  hideSource: '原文を隠す',
  empty: '思考はまだありません。次の返答から、ここに出ます。',
  translating: '翻訳中…',
  failed: '訳せませんでした',
  retry: 'もう一度',
  language: '言語',
  other: 'ほかの言語（名前を入力）',
  set: '使う',
  turnOn: '翻訳をオンにする',
  turnOff: '翻訳をオフにする',
  isOn: '翻訳はオンです',
  isOff: '翻訳はオフです',
  fold: '訳を畳む',
  unfold: '訳を開いておく',
}
