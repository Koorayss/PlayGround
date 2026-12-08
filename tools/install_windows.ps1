# Roblox + Blender + Claude geliştirme ortamı — Windows kurulumu
# Çalıştırma (PowerShell, yönetici gerekmez):
#   powershell -ExecutionPolicy Bypass -File tools\install_windows.ps1
$ErrorActionPreference = "Continue"
function Step($t) { Write-Host "`n=== $t ===" -ForegroundColor Cyan }
function Have($c) { [bool](Get-Command $c -ErrorAction SilentlyContinue) }
function Refresh-Path {
  $env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" +
              [Environment]::GetEnvironmentVariable("Path","User") + ";" +
              "$env:USERPROFILE\.local\bin;$env:USERPROFILE\.rokit\bin"
}

Step "1/7 Temel programlar (winget)"
$pkgs = @(
  @{id="Git.Git";                   cmd="git"},
  @{id="OpenJS.NodeJS.LTS";         cmd="node"},
  @{id="astral-sh.uv";              cmd="uv"},
  @{id="BlenderFoundation.Blender"; cmd=$null},
  @{id="Microsoft.VisualStudioCode";cmd="code"}
)
foreach ($p in $pkgs) {
  if ($p.cmd -and (Have $p.cmd)) { Write-Host "OK  $($p.id) zaten kurulu"; continue }
  winget install --id $p.id -e --accept-source-agreements --accept-package-agreements --silent
}
Refresh-Path

Step "2/7 Claude Code"
if (-not (Have "claude")) { npm install -g @anthropic-ai/claude-code } else { Write-Host "OK  claude zaten kurulu" }

Step "3/7 Blender MCP (addon + Claude ayarı)"
# Blender'daki addon'u kurar ve bulduğu AI uygulamalarına 'blender' MCP girişini ekler
uvx mcp-for-blender setup

Step "4/7 Roblox Studio MCP eklentisi"
$plugDir = "$env:LOCALAPPDATA\Roblox\Plugins"
New-Item -ItemType Directory -Force -Path $plugDir | Out-Null
Invoke-WebRequest "https://github.com/boshyxd/robloxstudio-mcp/releases/latest/download/MCPPlugin.rbxmx" `
  -OutFile "$plugDir\MCPPlugin.rbxmx"
Write-Host "OK  $plugDir\MCPPlugin.rbxmx"
claude mcp add --scope user robloxstudio -- npx -y robloxstudio-mcp@latest

Step "5/7 Rokit + Rojo, Wally, StyLua, Selene, Luau LSP"
if (-not (Have "rokit")) {
  Invoke-RestMethod https://raw.githubusercontent.com/rojo-rbx/rokit/main/scripts/install.ps1 | Invoke-Expression
  Refresh-Path
}
rokit add --global rojo-rbx/rojo
rokit add --global UpliftGames/wally
rokit add --global JohnnyMorganz/StyLua
rokit add --global Kampfkarren/selene
rokit add --global JohnnyMorganz/luau-lsp

Step "6/7 VS Code eklentileri"
if (Have "code") {
  code --install-extension evaera.vscode-rojo
  code --install-extension JohnnyMorganz.luau-lsp
  code --install-extension JohnnyMorganz.stylua
  code --install-extension Kampfkarren.selene-vscode
}

Step "7/7 Claude Code skill'leri (Roblox bilgisi)"
claude plugin marketplace add EL4CTEO/roblox-skills
claude plugin install roblox-skills@roblox-skills

Write-Host "`nBITTI. Kalan elle adımlar:" -ForegroundColor Green
Write-Host " - Roblox Studio'dan Rojo eklentisini kur:  rojo plugin install"
Write-Host " - Blender'ı aç -> N paneli -> 'MCP for Blender' -> Connect"
Write-Host " - Roblox Studio'yu aç -> Plugins sekmesi -> MCP eklentisi 'Connected' olmalı"
Write-Host " - Studio: Game Settings > Security > 'Allow HTTP Requests' açık olmalı (her place için)"
