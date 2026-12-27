export type Thought = {
  id: string
  /** Empty on one brought back from the store */
  source: string
  text: string
  /** same: it was written in the reader's language already */
  status: 'pending' | 'done' | 'same' | 'failed'
  /** The tool call right after this thought; its row shows the translation */
  toolId?: string
  /** Or the start of the reply text right after it, whose row shows it instead */
  before?: string
}

/** The pane's labels */
export type Words = {
  title: string
  newest: string
  past: string
  showSource: string
  hideSource: string
  empty: string
  translating: string
  failed: string
  retry: string
  language: string
  other: string
  set: string
  turnOn: string
  turnOff: string
  isOn: string
  isOff: string
  fold: string
  unfold: string
}

declare module 'claude-code' {
  interface PluginState {
    'thinking-translation': {
      thoughts: Shaped<Thought[]>
      showSource: Shaped<boolean>
      isOn: Shaped<boolean>
      isFolded: Shaped<boolean>
      /** With folding on, the translations the person has opened */
      opened: Shaped<string[]>
      /** Thoughts shown over the working line, until the row after them is there */
      live: Shaped<string[]>
      language: Shaped<string>
      words: Shaped<Words | null>
    }
  }
}
