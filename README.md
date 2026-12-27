# thinking-translation

Shows Claude's thinking in your language, in Claude Code (desktop app and terminal).

[日本語の説明](#日本語)

- The translation appears right below the thinking (over the reply text or tool row that follows), folded to one line. Click the line to open it.
- During a long thought, the part so far is shown at the bottom, over the working line.
- It starts in your computer's language. To change it, type `/thinking-translation French`, or `/thinking-translation` alone to open a side pane with the language list and all the translations. 41 languages are listed, and any other can be typed by name.
- `/tt` turns it off, and on again. `/tt open` always shows translations whole, `/tt fold` folds them again. In the desktop app the right-click menu has both too. While it is off, nothing is translated and no usage is spent.
- The original thinking is not changed.
- **Desktop app: keep the view that shows thinking**, in **Transcript view** in the session's title menu. In **Normal**, Claude Code can stop receiving the text of the thinking, and then there is nothing to translate.

## Install

Needs Claude Code 2.1.287 or later (tested on 2.1.358). Update it first if you can.

Type this in Claude Code:

```
/plugin install thinking-translation --marketplace niurujinggang-sketch/thinking-translation
```

Or in a terminal:

```
claude plugin marketplace add niurujinggang-sketch/thinking-translation
claude plugin install thinking-translation@thinking-translation
```

**From a zip** (Code → Download ZIP on GitHub)

- Windows: unzip it, then double-click `install.cmd`.
- macOS, Linux: unzip it, then run `sh install.sh` in a terminal.

Keep the unzipped folder where it is: Claude Code reads the plugin from there.

Then start a new session, or type `/reload-plugins` in an open one.

**Update**: `claude plugin marketplace update thinking-translation`, then `claude plugin update thinking-translation@thinking-translation`. From a zip, run the new zip's installer.

**Remove**: `claude plugin uninstall thinking-translation@thinking-translation`. From a zip, `uninstall.cmd` or `sh install.sh --uninstall`.

## Good to know

- Translation uses Claude Haiku through your own Claude Code sign-in and counts toward your usage. The thinking text is sent there and nowhere else.
- It does nothing in runs without a screen (`claude -p`) or for subagents.
- With `/tt open`, a folded run of tool calls shows its latest three thoughts; the pane has them all.
- Translations are stored on your computer, in Claude Code's own plugin data, so they are still there after a restart: up to 300 per session, for the last 12 sessions.
- Quality varies with the language.

This is an unofficial tool, not made or endorsed by Anthropic. MIT license.

## 日本語

Claude Code（デスクトップアプリ・ターミナル）で、Claude の思考（thinking）を好きな言語に訳して表示します。

- 思考のすぐ下（次に来る返答文かツールの行の上）に訳が1行に畳まれて出ます。クリックすると全文が開きます。
- 長く考えている間は、そこまでの訳がいちばん下（動作中の行の上）に出ます。
- 最初はパソコンの言語で出ます。`/thinking-translation フランス語` のように入力すると変わります。`/thinking-translation` だけだと、言語の一覧とこれまでの訳を見られるパネルが横に開きます。一覧は41言語で、無い言語も名前を入力すれば使えます。
- `/tt` と入力するたびに、オフとオンが切り替わります。`/tt open` で全文を出したままにし、`/tt fold` で畳んだ表示に戻します。デスクトップアプリでは右クリックのメニューからも切り替えられます。オフの間は翻訳せず、利用枠も使いません。
- 元の思考の文章は変わりません。
- **デスクトップアプリでは、思考を表示するモードで使ってください**（セッションのタイトルのメニューにある **Transcript view**）。**Normal（通常）** にすると、思考の文章が Claude Code に届かなくなり、訳も出なくなることがあります。

### 入れ方

Claude Code 2.1.287 以降が必要です（2.1.358 で確認）。できれば先に最新版へ更新してください。

Claude Code で次のように入力します。

```
/plugin install thinking-translation --marketplace niurujinggang-sketch/thinking-translation
```

ターミナルから入れる場合は次の2行です。

```
claude plugin marketplace add niurujinggang-sketch/thinking-translation
claude plugin install thinking-translation@thinking-translation
```

**zip から入れる場合**（GitHub の Code → Download ZIP）

- Windows：zip を展開して、`install.cmd` をダブルクリックします。
- macOS・Linux：zip を展開して、ターミナルで `sh install.sh` を実行します。

展開したフォルダーは動かさないでください。Claude Code がそこから読み込みます。

そのあと新しいセッションを始めるか、開いているセッションで `/reload-plugins` と入力します。

**更新**：`claude plugin marketplace update thinking-translation` のあと `claude plugin update thinking-translation@thinking-translation`。zip の場合は新しい zip で同じ操作をします。

**削除**：`claude plugin uninstall thinking-translation@thinking-translation`。zip の場合は `uninstall.cmd` または `sh install.sh --uninstall` です。

### 知っておいてほしいこと

- 翻訳には、使う人自身の Claude Code のログインで Claude Haiku を使い、その人の利用枠を消費します。思考の文章の送り先はそこだけです。
- 画面の無い実行（`claude -p`）とサブエージェントでは動きません。
- `/tt open` のときは、ツールの行がまとめて表示されているところに、新しい思考3件分だけ出ます。全部はパネルで見られます。
- 訳は自分のパソコンの中（Claude Code のプラグイン用の保存先）に残るので、開き直しても消えません。1セッション300件まで、最近の12セッション分です。
- 訳の質は言語によって変わります。

非公式のツールで、Anthropic が作成・承認したものではありません。MIT ライセンスです。
