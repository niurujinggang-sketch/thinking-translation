# thinking-translation

Shows Claude's thinking in your language, in Claude Code (desktop app and terminal).

[日本語の説明](#日本語)

- The translation appears right below the thinking (over the reply text or tool row that follows), folded to one line. Click the line to open it.
- During a long thought, the part so far is shown at the bottom, over the working line.
- It starts in your computer's language. To change it, type `/thinking-translation French`, or `/thinking-translation` alone to open a side pane with the language list and all the translations. 41 languages are listed, and any other can be typed by name.
- `/tt` turns it off, and on again. `/tt open` always shows translations whole, `/tt fold` folds them again. In the desktop app the right-click menu has both too. While it is off, nothing is translated and no usage is spent.
- The original thinking is not changed.

## Show the thinking first

Claude Code has to receive the text of the thinking, or there is nothing to translate.

- **Desktop app**: open the **⋯** menu after the session title, then **Transcript view** → **Thinking** (or **Verbose**). Thinking is listed once Claude has thought in that session. In **Normal**, the text stops arriving and no translation appears.
- **Terminal**: add `"showThinkingSummaries": true` to `~/.claude/settings.json`. It is off unless you set it.

## Install

Needs Claude Code 2.1.333 or later. Made and tested on 2.1.358, in the desktop app on Windows. It is written for the terminal, macOS and Linux too, but has not been tried there.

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

The installer copies what it needs to `~/.claude/thinking-translation`, so the unzipped folder can go afterwards.

Then start a new session, or type `/reload-plugins` in an open one.

**Update**: `claude plugin marketplace update thinking-translation`, then `claude plugin update thinking-translation@thinking-translation`. From a zip, run the new zip's installer.

**Remove**: `claude plugin uninstall thinking-translation@thinking-translation`. From a zip, `uninstall.cmd` or `sh install.sh --uninstall`.

## Good to know

- Translation uses Claude Haiku through your own Claude Code sign-in and counts toward your usage. The thinking text is sent there and nowhere else.
- It does nothing in runs without a screen (`claude -p`) or for subagents.
- With `/tt open`, a folded run of tool calls shows its latest three thoughts; the pane has them all.
- Translations are stored on your computer, in Claude Code's own plugin data, so they are still there after a restart: up to 300 per session, for the last 20 sessions.
- Quality varies with the language.

This is an unofficial tool, not made or endorsed by Anthropic. MIT license.

## 日本語

Claude Code（デスクトップアプリ・ターミナル）で、Claude の思考（thinking）を好きな言語に訳して表示します。

- 思考のすぐ下（次に来る返答文かツールの行の上）に訳が1行に畳まれて出ます。クリックすると全文が開きます。
- 長く考えている間は、そこまでの訳がいちばん下（動作中の行の上）に出ます。
- 最初はパソコンの言語で出ます。`/thinking-translation フランス語` のように入力すると変わります。`/thinking-translation` だけだと、言語の一覧とこれまでの訳を見られるパネルが横に開きます。一覧は41言語で、無い言語も名前を入力すれば使えます。
- `/tt` と入力するたびに、オフとオンが切り替わります。`/tt open` で全文を出したままにし、`/tt fold` で畳んだ表示に戻します。デスクトップアプリでは右クリックのメニューからも切り替えられます。オフの間は翻訳せず、利用枠も使いません。
- 元の思考の文章は変わりません。

### 先に、思考が出るようにする

思考の文章が Claude Code に届いていないと、訳すものがありません。

- **デスクトップアプリ**：セッションのタイトルの横の **⋯** → **Transcript view** → **Thinking**（または **Verbose**）を選びます。Thinking は、そのセッションで Claude が一度考えたあとに一覧に出ます。**Normal** だと文章が届かなくなり、訳が出ません。
- **ターミナル**：`~/.claude/settings.json` に `"showThinkingSummaries": true` を足します。書かなければオフです。

### 入れ方

Claude Code 2.1.333 以降が必要です。Windows のデスクトップアプリ（2.1.358）で作り、確かめました。ターミナル・macOS・Linux でも動くように作ってありますが、まだ試していません。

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

必要なものは `~/.claude/thinking-translation` に写されるので、展開したフォルダーは終わったら消してかまいません。

そのあと新しいセッションを始めるか、開いているセッションで `/reload-plugins` と入力します。

**更新**：`claude plugin marketplace update thinking-translation` のあと `claude plugin update thinking-translation@thinking-translation`。zip の場合は新しい zip で同じ操作をします。

**削除**：`claude plugin uninstall thinking-translation@thinking-translation`。zip の場合は `uninstall.cmd` または `sh install.sh --uninstall` です。

### 知っておいてほしいこと

- 翻訳には、使う人自身の Claude Code のログインで Claude Haiku を使い、その人の利用枠を消費します。思考の文章の送り先はそこだけです。
- 画面の無い実行（`claude -p`）とサブエージェントでは動きません。
- `/tt open` のときは、ツールの行がまとめて表示されているところに、新しい思考3件分だけ出ます。全部はパネルで見られます。
- 訳は自分のパソコンの中（Claude Code のプラグイン用の保存先）に残るので、開き直しても消えません。1セッション300件まで、最近の20セッション分です。
- 訳の質は言語によって変わります。

非公式のツールで、Anthropic が作成・承認したものではありません。MIT ライセンスです。
