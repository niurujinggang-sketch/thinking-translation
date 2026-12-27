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

const SCRIPTS: Record<string, RegExp> = {
  ja: /[\u3040-\u30ff]/,
  zh: /\p{Script=Han}/u,
  'zh-TW': /\p{Script=Han}/u,
  ko: /\p{Script=Hangul}/u,
  ru: /\p{Script=Cyrillic}/u,
  uk: /\p{Script=Cyrillic}/u,
  bg: /\p{Script=Cyrillic}/u,
  ar: /\p{Script=Arabic}/u,
  fa: /\p{Script=Arabic}/u,
  ur: /\p{Script=Arabic}/u,
  he: /\p{Script=Hebrew}/u,
  el: /\p{Script=Greek}/u,
  hi: /\p{Script=Devanagari}/u,
  th: /\p{Script=Thai}/u,
}

/** Whether a translation came back in some other language, as far as its letters tell */
export const isAstray = (language: string, text: string) => {
  // A few words may be names and code alone
  if ((text.match(/\p{L}/gu) ?? []).length < 20) return false
  if (language.startsWith('zh') && share(text, /[\u3040-\u30ff]/g) > 0.1) return true
  const script = SCRIPTS[language]
  if (script !== undefined) return !script.test(text)
  return /^\p{Script=Latin}/u.test(LANGUAGES[language] ?? '') && share(text, /[\p{Script=Han}\u3040-\u30ff\p{Script=Hangul}]/gu) > 0.3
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
