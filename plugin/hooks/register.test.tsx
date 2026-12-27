import { expect, mock, test } from 'claude-code/testing'
import { EN, LANGUAGES, isAstray, normalize } from './languages'

const PANE = {
  plugin: 'thinking-translation',
  component: 'Pane',
  requestId: 'thinking-translation',
  surface: 'desktop',
  props: {
    title: 'Thinking',
    isFocused: false,
    bodyColumns: 40,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const
const ROW = {
  plugin: 'thinking-translation',
  surface: 'desktop',
  component: 'ToolUse',
  requestId: 'toolu_1',
  props: { tool_use_id: 'toolu_1', tool: 'Bash', input: {}, isRunning: false, isErrored: false, isInterrupted: false },
} as const
// Chinese for Japanese, with a Japanese folder name in it, as Haiku once answered
const WRONG = '我是要建立一個測試資料夾，並在其中放置設定，以開啟思考摘要。Desktop\\資料\\各種ツール\\思考表示テスト 看起來是使用者能輕鬆開啟的位置。'
const usage = { input_tokens: 1, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 }

// Answers "[language] source" in place of a translation
const setup = async ($: any, on: any, o: { surfaces?: string[]; messages?: unknown[]; reply?: string; steps?: (n: number) => unknown[]; store?: Record<string, unknown> } = {}) => {
  const clock = mock.clock(on)
  // Unfolded unless the test says otherwise, so the text is there to read
  const store = new Map<string, any>(Object.entries(o.store ?? { isFolded: false }))
  on('store.get', (_: any, e: any) => ({ value: store.get(e.key) }))
  on('store.set', (_: any, e: any) => {
    if (e.key.startsWith('log:') && state.refused-- > 0) throw new Error('Lock file is already being held')
    store.set(e.key, JSON.parse(JSON.stringify(e.value)))
    return { value: undefined }
  })
  on('store.delete', (_: any, e: any) => {
    store.delete(e.key)
    return { value: undefined }
  })
  on('store.keys', () => ({ value: [...store.keys()] }))
  on('session.id', () => ({ value: 's1' }))
  on('session.attach', (_: any, e: any) => ({ clientId: e.clientId }))
  const sent: string[] = []
  const state = { astray: 0, refused: 0, isDown: false, opened: 0, surfaces: o.surfaces ?? ['desktop'] }
  on('command.register', () => ({ value: { command: 'thinking-translation' } }))
  on('ui.open', () => {
    state.opened++
    return { value: { isPlaced: true } }
  })
  on('session.surfaces', () => ({ value: state.surfaces }))
  on('session.messages', () => ({ value: o.messages ?? [] }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  on('model.complete', (_: any, e: any) => {
    const to = /\(([^() ]+)\)[.\s]/.exec(e.system.replace('(notes an AI wrote while working)', ''))?.[1] ?? '?'
    if (state.isDown) return { value: { isAnswered: false, reason: 'empty-reply', usage } }
    if (e.prompt.startsWith('{')) {
      const text = JSON.stringify(Object.fromEntries(Object.entries(EN).map(([k, v]) => [k, `${to}:${v}`])))
      return { value: { isAnswered: true, text, usage } }
    }
    sent.push(e.prompt)
    if (state.astray-- > 0) return { value: { isAnswered: true, text: WRONG, usage } }
    const source = e.prompt.slice(7, e.prompt.indexOf('\n</text>')).slice(0, 53)
    // A long one ends in the language's own letters, as a translation would
    const end = source.length < 15 ? '' : to === 'ja' ? ' という内容を確認している' : to === 'ko' ? ' 라는 내용을 확인하고 있다' : ''
    const text = e.prompt.includes('Déjà') ? '[[SAME]]' : `[${to}] ${source}${end}`
    return { value: { isAnswered: true, text, usage } }
  })
  let count = 0
  on('turn.step', async function* (_: any, e: any) {
    if (o.steps !== undefined) {
      for (const chunk of o.steps(++count)) {
        if (chunk instanceof Error) throw chunk
        yield chunk
      }
      return { turnId: e.turnId, index: e.index, answer: 'kept', toolUses: [], stopReason: 'end_turn', usage: null }
    }
    yield { kind: 'thinking', index: 0, text: 'Checking ' }
    yield { kind: 'thinking', index: 0, text: 'the files now.' }
    if (o.reply !== undefined) {
      yield { kind: 'text', index: 1, text: o.reply.slice(0, 5) }
      yield { kind: 'text', index: 1, text: o.reply.slice(5) }
    }
    yield { kind: 'tool', index: 2, id: 'toolu_1', name: 'Bash' }
    yield { kind: 'stop', stopReason: 'tool_use', usage: null }
    return { turnId: e.turnId, index: e.index, answer: 'kept', toolUses: [], stopReason: 'tool_use', usage: null }
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(10)
  const step = async () => {
    const stream = $.turn.step({ turnId: 't', index: 0, model: 'opus', messageCount: 1 })
    const kinds: string[] = []
    let one = await stream.next()
    while (!one.done) {
      kinds.push(one.value.kind)
      one = await stream.next()
    }
    expect(kinds.join()).toBe(o.reply === undefined ? 'thinking,thinking,tool,stop' : 'thinking,thinking,text,text,tool,stop')
    expect(one.value.answer).toBe('kept')
    await clock.advance(10)
  }
  const run = async (n: number) => {
    const stream = $.turn.step({ turnId: `run${n}`, index: 0, model: 'opus', messageCount: 1 })
    let one = await stream.next()
    while (!one.done) one = await stream.next()
    await clock.advance(10)
  }
  return { clock, sent, state, store, step, run }
}

test('translates into the chosen language, and again with new labels when it changes', { options: { language: 'ja' } }, async ($, on) => {
  const { clock, step } = await setup($, on)
  await step()
  const ui = await $.ui.mount(PANE)
  expect(await ui.find({ type: 'Text', text: /\[ja\] Checking the files now/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /新しい順/ })).toBeDefined()

  await ui.select({ key: 'language', value: 'fr' })
  await clock.advance(10)
  expect(await ui.find({ type: 'Text', text: /\[fr\] Checking/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /fr:Newest first/ })).toBeDefined()

  // a language that is not listed
  await ui.input({ key: 'other', text: 'Esperanto' })
  await clock.advance(10)
  expect(await ui.find({ type: 'Text', text: /\[Esperanto\] Checking/ })).toBeDefined()

  const row = await $.ui.mount(ROW)
  expect(await row.find({ type: 'Text', text: /\[Esperanto\] Checking/ })).toBeDefined()
  await row.unmount()

  // a listed language by its name
  await $.command.run({ command: 'thinking-translation', args: '한국어', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } })
  await clock.advance(10)
  expect(await ui.find({ type: 'Text', text: /\[ko\] Checking/ })).toBeDefined()
  await ui.unmount()
})

test('asks no model where nothing draws', { options: { language: 'ja' } }, async ($, on) => {
  const { sent, step, state, clock } = await setup($, on, { surfaces: [] })
  await step()
  expect(sent.length).toBe(0)
  // the app attached late: the first thought is translated then
  state.surfaces = ['desktop']
  await $.session.attach({ surface: 'desktop', clientId: 'c' } as any)
  await clock.advance(20)
  expect(sent.length).toBe(1)
  const row = await $.ui.mount(ROW)
  expect(await row.find({ type: 'Text', text: /\[ja\] Checking/ })).toBeDefined()
  await row.unmount()
})

test('leaves a thought already in the language as it is', { options: { language: 'en' } }, async ($, on) => {
  const { sent, clock } = await setup($, on, {
    messages: [{ role: 'assistant', content: [
      { type: 'thinking', thinking: 'I am checking the list and the size of the file to see if it is right.', signature: 'x' },
      { type: 'thinking', thinking: 'Déjà en français ici.', signature: 'x' },
    ] }],
  })
  const ui = await $.ui.mount(PANE)
  await ui.press({ key: 'past' })
  await clock.advance(10)
  expect(sent.length).toBe(1)
  expect(await ui.find({ type: 'Text', text: /^Déjà en français/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /SAME/ })).toBeUndefined()
  await ui.unmount()
})

test('a failure can be tried again, and a very long thought goes in parts', { options: { language: 'ja' } }, async ($, on) => {
  const paragraphs = Array.from({ length: 60 }, (_, i) => `P${i}. ` + 'word '.repeat(60))
  const { sent, state, clock } = await setup($, on, {
    messages: [{ role: 'assistant', content: [{ type: 'thinking', thinking: paragraphs.join('\n\n'), signature: 'x' }] }],
  })
  state.isDown = true
  const ui = await $.ui.mount(PANE)
  await ui.press({ key: 'past' })
  await clock.advance(10)
  // sent again by itself first, twice
  expect((await ui.findAll({ type: 'Text', text: /訳せませんでした/ })).length).toBe(0)
  await clock.advance(2100)
  await clock.advance(10100)
  const failed = (await ui.findAll({ type: 'Text', text: /訳せませんでした/ })).length
  expect(failed > 10).toBe(true)
  state.isDown = false
  await ui.press({ key: `retry-old-0-${paragraphs.join('\n\n').slice(0, 40)}` })
  await clock.advance(10)
  expect((await ui.findAll({ type: 'Text', text: /訳せませんでした/ })).length).toBe(failed - 1)
  await ui.select({ key: 'language', value: 'de' })
  await clock.advance(10)
  expect(Math.max(...sent.map(t => t.length)) < 1500).toBe(true)
  await ui.unmount()
})

const GROUP = {
  plugin: 'thinking-translation',
  surface: 'desktop',
  component: 'ToolGroup',
  requestId: 'g',
  props: {
    calls: [{ tool_use_id: 'toolu_1', tool: 'Bash', input: {}, isRunning: false, isErrored: false, isInterrupted: false }],
    isActive: false,
    isExpanded: false,
  },
} as const
const message = (text: string) =>
  ({
    plugin: 'thinking-translation',
    surface: 'desktop',
    component: 'AssistantMessage',
    requestId: 'm',
    props: { text, isFirstOfReply: true },
  }) as const

test('shows over a folded run of tool calls', { options: { language: 'ja' } }, async ($, on) => {
  const { step } = await setup($, on)
  await step()
  const group = await $.ui.mount(GROUP)
  expect(await group.find({ type: 'Text', text: /\[ja\] Checking/ })).toBeDefined()
  await group.unmount()
})

for (const reply of ['更新履歴で確かめます。', 'とても長い返答です。'.repeat(30)]) {
  test(`shows over the text between the thought and the call (${reply.length})`, { options: { language: 'ja' } }, async ($, on) => {
    const { step } = await setup($, on, { reply })
    await step()
    const said = await $.ui.mount(message(reply))
    expect(await said.find({ type: 'Text', text: /\[ja\] Checking/ })).toBeDefined()
    await said.unmount()
    const other = await $.ui.mount(message('別の返答'))
    expect(await other.find({ type: 'Text', text: /Checking/ })).toBeUndefined()
    await other.unmount()
    // once only: not again on the tool rows
    const group = await $.ui.mount(GROUP)
    expect(await group.find({ type: 'Text', text: /Checking/ })).toBeUndefined()
    await group.unmount()
  })
}

test('the pane opens only when asked for', { options: { language: 'ja' } }, async ($, on) => {
  const { step, state, clock } = await setup($, on)
  const from = { origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const
  await step()
  await $.command.run({ command: 'thinking-translation', args: 'fr', ...from })
  await clock.advance(10)
  expect(state.opened).toBe(0)
  await $.command.run({ command: 'thinking-translation', args: '', ...from })
  expect(state.opened).toBe(1)
})

const typed = { origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const

const markOf = async (ui: { find: (q: { type: string }) => Promise<{ props: Record<string, unknown> } | undefined> }) =>
  (await ui.find({ type: 'Svg' }))?.props.alt

test('/tt turns it off and on: nothing is sent or drawn while off', { options: { language: 'ja' } }, async ($, on) => {
  const { step, sent } = await setup($, on)
  await step()
  const group = await $.ui.mount(GROUP)
  expect(sent.length).toBe(1)
  await $.command.run({ command: 'tt', args: '', ...typed })
  expect(await group.find({ type: 'Text', text: /Checking/ })).toBeUndefined()
  await step()
  expect(sent.length).toBe(1)
  await $.command.run({ command: 'tt', args: '', ...typed })
  expect(await group.find({ type: 'Text', text: /Checking/ })).toBeDefined()
  await step()
  expect(sent.length).toBe(2)
  await group.unmount()
})

test('folded: one line that opens and closes, from the right-click menu too', { options: { language: 'ja' } }, async ($, on) => {
  const { step } = await setup($, on)
  await step()
  const group = await $.ui.mount(GROUP)
  expect(await group.find({ type: 'Button' })).toBeUndefined()
  const menu = await $.ui.mount({ plugin: 'thinking-translation', surface: 'desktop', component: 'ContextMenu', requestId: 'menu', props: {} })
  await menu.press({ key: 'fold' })
  expect(await markOf(group)).toBe('›')
  await group.press({ key: 'fold-t-0-0' })
  expect(await markOf(group)).toBe('⌄')
  await group.press({ key: 'fold-t-0-0' })
  expect(await markOf(group)).toBe('›')
  await $.command.run({ command: 'tt', args: 'open', ...typed })
  expect(await group.find({ type: 'Text', text: /^\[ja\] Checking/ })).toBeDefined()
  await menu.press({ key: 'on' })
  expect(await group.find({ type: 'Text', text: /Checking/ })).toBeUndefined()
  await menu.unmount()
  await group.unmount()
})

const japanese = { options: { language: 'ja' } }
const thinks = (index: number, text: string) => ({ kind: 'thinking', index, text })
const says = (index: number, text: string) => ({ kind: 'text', index, text })
const calls = (index: number, id: string) => ({ kind: 'tool', index, id, name: 'Bash' })

test('each thought goes to the row right after it, the last one too', japanese, async ($, on) => {
  const { run } = await setup($, on, {
    steps: n => (n === 1 ? [thinks(0, 'first idea'), says(1, 'one'), thinks(2, 'second idea'), calls(3, 'toolu_1')] : [thinks(0, 'last idea'), says(1, 'the end')]),
  })
  await run(1)
  await run(2)
  for (const [text, idea] of [['one', /first idea/], ['the end', /last idea/]] as const) {
    const ui = await $.ui.mount(message(text))
    expect(await ui.find({ type: 'Text', text: idea })).toBeDefined()
    await ui.unmount()
  }
  const group = await $.ui.mount(GROUP)
  expect((await group.find({ type: 'Text', text: /idea/ }))?.text).toBe('[ja] second idea')
  await group.unmount()
})

test('sends nothing for thinking without words, nor for a language change while off', japanese, async ($, on) => {
  const { run, sent, clock } = await setup($, on, {
    steps: n => [thinks(0, ['', ' ', '...', 'npm test'][n - 1] ?? ''), calls(1, `x${n}`)],
  })
  for (const n of [1, 2, 3, 4]) await run(n)
  expect(sent.length).toBe(1)
  await $.command.run({ command: 'tt', args: 'off', ...typed })
  await $.command.run({ command: 'thinking-translation', args: 'French', ...typed })
  await clock.advance(10)
  expect(sent.length).toBe(1)
})

test('takes up the language another session chose', japanese, async ($, on) => {
  const { run } = await setup($, on, { steps: () => [thinks(0, 'an idea'), calls(1, 'toolu_1')], store: { language: 'de', isFolded: false } })
  await run(1)
  const group = await $.ui.mount(GROUP)
  expect(await group.find({ type: 'Text', text: /\[de\] an idea/ })).toBeDefined()
  await group.unmount()
})

test('knows a language by its code, own name, English and Japanese name', async () => {
  for (const [code, name] of Object.entries(LANGUAGES)) {
    expect(normalize(code)).toBe(code)
    expect(normalize(` ${name.toUpperCase()} `)).toBe(code)
  }
  const typedAs = { French: 'fr', arabic: 'ar', フランス語: 'fr', アラビア語: 'ar', 中国語: 'zh', 繁体中国語: 'zh-TW', 'Traditional Chinese': 'zh-TW', Esperanto: 'Esperanto' }
  for (const [name, code] of Object.entries(typedAs)) expect(normalize(name)).toBe(code)
})

test('starts folded, and /tt open is kept', japanese, async ($, on) => {
  const { step } = await setup($, on, { store: {} })
  await step()
  const group = await $.ui.mount(GROUP)
  expect(await markOf(group)).toBe('›')
  await $.command.run({ command: 'tt', args: 'open', ...typed })
  await step()
  expect(await group.find({ type: 'Text', text: /^\[ja\] Checking/ })).toBeDefined()
  expect(await markOf(group)).toBeUndefined()
  await group.unmount()
})

test('folds and opens on every surface, a paragraph to a line', japanese, async ($, on) => {
  const { run } = await setup($, on, { steps: () => [thinks(0, 'one\n\ntwo'), calls(1, 'toolu_1')], store: {} })
  await run(1)
  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const group = await $.ui.mount({ ...GROUP, surface })
    expect(await group.find({ type: 'Text', text: /^\[ja\] one \[ja\] two/ })).toBeDefined()
    await group.press({ key: 'fold-run1-0-0' })
    expect(await group.find({ type: 'Text', text: /^\[ja\] one$/ })).toBeDefined()
    expect(await group.find({ type: 'Text', text: /^\[ja\] two/ })).toBeDefined()
    await group.press({ key: 'fold-run1-0-0' })
    await group.unmount()
  }
})

const SPINNER = {
  plugin: 'thinking-translation',
  surface: 'desktop',
  component: 'Spinner',
  requestId: 'main',
  props: { word: 'Working', message: null, suffix: '…', mode: 'thinking' },
} as const

test('a long thought is shown while it still runs, then moves to its row', japanese, async ($, on) => {
  const long = (n: string) => `${n} ${'word '.repeat(70)}\n\n`
  const { clock } = await setup($, on, { steps: () => [thinks(0, long('one')), thinks(0, long('two')), thinks(0, 'three'), calls(1, 'toolu_1')], store: {} })
  const spinner = await $.ui.mount(SPINNER)
  const stream = $.turn.step({ turnId: 'live', index: 0, model: 'opus', messageCount: 1 })
  await stream.next()
  await stream.next()
  await clock.advance(10)
  expect(await spinner.find({ type: 'Text', text: /^\[ja\] one/ })).toBeDefined()
  await stream.next()
  await clock.advance(10)
  // the line follows the newest part; opened, it holds all
  expect(await spinner.find({ type: 'Text', text: /^\[ja\] two/ })).toBeDefined()
  await spinner.press({ key: 'fold-live-0-0' })
  expect(await spinner.find({ type: 'Text', text: /^\[ja\] one/ })).toBeDefined()
  let one = await stream.next()
  while (!one.done) one = await stream.next()
  await clock.advance(10)
  expect(await spinner.find({ type: 'Text', text: /\[ja\]/ })).toBeUndefined()
  const row = await $.ui.mount(ROW)
  expect(await row.find({ type: 'Text', text: /^\[ja\] three/ })).toBeDefined()
  await row.unmount()
  await spinner.unmount()
})

test('a translation is stored, and shown again after a restart', japanese, async ($, on) => {
  const kept = { id: 'old', source: '', text: '前の訳', status: 'done', toolId: 'toolu_1' }
  const { run, clock, store } = await setup($, on, { steps: () => [thinks(0, 'new idea'), calls(1, 'toolu_2')], store: { 'log:s1': [kept, 'broken'] } })
  const row = await $.ui.mount(ROW)
  expect(await row.find({ type: 'Text', text: /^前の訳/ })).toBeDefined()
  await row.unmount()
  await run(1)
  await clock.advance(3100)
  const log = store.get('log:s1')
  expect(log.map((t: any) => t.text).join()).toBe('前の訳,[ja] new idea')
  expect(log.every((t: any) => t.source === '')).toBe(true)
})

test('keeps more than a long session needs, and drops the oldest sessions stored', japanese, async ($, on) => {
  const logs = Object.fromEntries(Array.from({ length: 22 }, (_, i) => [`log:x${i}`, []]))
  const { run, clock, store } = await setup($, on, { steps: n => [thinks(0, `idea ${n}`), calls(1, `toolu_${n}`)], store: logs })
  for (let n = 1; n <= 200; n++) await run(n)
  await clock.advance(3100)
  const row = await $.ui.mount(ROW)
  expect(await row.find({ type: 'Text', text: /\[ja\] idea 1$/ })).toBeDefined()
  await row.unmount()
  const left = [...store.keys()].filter(k => k.startsWith('log:'))
  expect(left.length).toBe(20)
  expect(left[0]).toBe('log:x3')
  expect(left[19]).toBe('log:s1')
})

test('asks again when the answer is in another language, twice at most', japanese, async ($, on) => {
  const { run, state, sent, clock } = await setup($, on, { steps: () => [thinks(0, 'an idea'), calls(1, 'toolu_1')] })
  const row = await $.ui.mount(ROW)
  state.astray = 1
  await run(1)
  expect(await row.find({ type: 'Text', text: /我是/ })).toBeUndefined()
  await clock.advance(2100)
  expect(sent.length).toBe(2)
  expect(await row.find({ type: 'Text', text: /\[ja\] an idea/ })).toBeDefined()

  // The letters may mislead: the last answer is shown, not dropped
  state.astray = 3
  await run(2)
  await clock.advance(2100)
  await clock.advance(10100)
  expect(sent.length).toBe(5)
  expect(await row.find({ type: 'Text', text: /我是/ })).toBeDefined()

  // A reload asks once more
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(10)
  expect(sent.length).toBe(6)
  expect(await row.find({ type: 'Text', text: /我是/ })).toBeUndefined()
  await row.unmount()
})

test('stores again when another session held the store', japanese, async ($, on) => {
  const { run, state, store, clock } = await setup($, on, { steps: () => [thinks(0, 'an idea'), calls(1, 'toolu_1')] })
  state.refused = 2
  await run(1)
  await clock.advance(3100)
  expect(store.has('log:s1')).toBe(false)
  await clock.advance(3100)
  expect(store.has('log:s1')).toBe(false)
  await clock.advance(3100)
  expect(store.get('log:s1').length).toBe(1)
})

test('tells another language by its letters, and lets names and code be', async () => {
  const zh = '我是要建立一個測試資料夾，並在其中放置設定，以開啟思考摘要。我正在考慮。'
  const ja = '試験用のフォルダーを作り、そこだけで設定をオンにすることを考えている。'
  const fr = 'Je prépare un dossier de test et je vérifie le réglage avant de continuer.'
  const path = ' Desktop\\資料\\各種ツール\\思考表示テスト'
  const all: [string, string, boolean][] = [
    ['ja', zh, true], ['ja', WRONG, true], ['ja', fr, true], ['ja', fr + fr + path, true],
    ['ja', ja, false], ['ja', 'npm run build', false], ['ja', 'showThinkingSummaries と permissionMode を settings.json で確認している。', false],
    ['zh', ja, true], ['zh', zh, false], ['zh-TW', WRONG, false],
    ['ko', zh, true], ['ru', WRONG, true], ['th', fr, true],
    ['fr', zh, true], ['fr', fr + path, false], ['Esperanto', fr, false], ['Esperanto', zh, false],
  ]
  for (const [to, text, isWrong] of all) expect(`${to} ${text} ${isAstray(to, text)}`).toBe(`${to} ${text} ${isWrong}`)
})
