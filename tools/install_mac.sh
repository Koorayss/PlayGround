#!/usr/bin/env bash
# Roblox + Blender + Claude geliştirme ortamı — macOS kurulumu
#   bash tools/install_mac.sh
set -u
step(){ printf '\n=== %s ===\n' "$1"; }
have(){ command -v "$1" >/dev/null 2>&1; }

step "1/7 Homebrew + temel programlar"
have brew || /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
eval "$(/opt/homebrew/bin/brew shellenv 2>/dev/null || /usr/local/bin/brew shellenv)"
brew install git node uv
brew install --cask blender visual-studio-code

step "2/7 Claude Code"
have claude || npm install -g @anthropic-ai/claude-code

step "3/7 Blender MCP"
uvx mcp-for-blender setup

step "4/7 Roblox Studio MCP eklentisi"
PLUG="$HOME/Documents/Roblox/Plugins"; mkdir -p "$PLUG"
curl -fsSL -o "$PLUG/MCPPlugin.rbxmx" https://github.com/boshyxd/robloxstudio-mcp/releases/latest/download/MCPPlugin.rbxmx
claude mcp add --scope user robloxstudio -- npx -y robloxstudio-mcp@latest

step "5/7 Rokit + Rojo, Wally, StyLua, Selene, Luau LSP"
have rokit || curl -sSf https://raw.githubusercontent.com/rojo-rbx/rokit/main/scripts/install.sh | bash
export PATH="$HOME/.rokit/bin:$PATH"
for t in rojo-rbx/rojo UpliftGames/wally JohnnyMorganz/StyLua Kampfkarren/selene JohnnyMorganz/luau-lsp; do rokit add --global "$t"; done

step "6/7 VS Code eklentileri"
have code && for e in evaera.vscode-rojo JohnnyMorganz.luau-lsp JohnnyMorganz.stylua Kampfkarren.selene-vscode; do code --install-extension "$e"; done

step "7/7 Claude Code skill'leri"
claude plugin marketplace add EL4CTEO/roblox-skills
claude plugin install roblox-skills@roblox-skills

cat <<'TXT'

BITTI. Kalan elle adımlar:
 - rojo plugin install          (Studio'ya Rojo eklentisi)
 - Blender: N paneli -> MCP for Blender -> Connect
 - Studio: Game Settings > Security > Allow HTTP Requests -> açık; Plugins sekmesinde MCP 'Connected'
TXT
