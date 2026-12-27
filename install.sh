#!/bin/sh
# Installs or updates thinking-translation for this user (macOS, Linux). --uninstall removes it.
set -e
name=thinking-translation
here=$(cd "$(dirname "$0")" && pwd)
target="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/$name"
claude=$(command -v claude || true)
[ -n "$claude" ] || { [ -x "$HOME/.local/bin/claude" ] && claude="$HOME/.local/bin/claude"; } || true
if [ -z "$claude" ]; then
  # The desktop app carries its own copy of Claude Code
  claude=$(find "$HOME/Library/Application Support/Claude/claude-code" -type f -name claude -perm -u+x 2>/dev/null | sort | tail -n 1)
fi
[ -n "$claude" ] || { echo "Claude Code was not found. Install it, then run this again."; exit 1; }
echo "Using $claude"
if [ "$1" = "--uninstall" ]; then
  "$claude" plugin uninstall "$name@$name" || true
  "$claude" plugin marketplace remove "$name" || true
  rm -rf "$target"
  echo "Removed."
  exit 0
fi
if [ "$here" != "$target" ]; then
  rm -rf "$target"
  mkdir -p "$target"
  cp -R "$here/.claude-plugin" "$here/plugin" "$here/README.md" "$here/LICENSE" "$target/"
fi
"$claude" plugin marketplace add "$target"
"$claude" plugin install "$name@$name" --scope user
echo "Done. Start a new session, or type /reload-plugins in an open one."
