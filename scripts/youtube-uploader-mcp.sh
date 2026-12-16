#!/usr/bin/env bash
# Starts anwerj/youtube-uploader-mcp. Downloads the binary on first run.
# The Google OAuth file is NOT kept in this (public) repo: put it at
#   ~/.youtube-uploader/client_secret.json
set -euo pipefail
DIR="${YT_UPLOADER_DIR:-$HOME/.youtube-uploader}"
BIN="$DIR/youtube-uploader-mcp"
SECRET="$DIR/client_secret.json"
mkdir -p "$DIR"
if [ ! -x "$BIN" ]; then
  case "$(uname -s)-$(uname -m)" in
    Linux-x86_64)  ASSET=youtube-uploader-mcp-linux-amd64 ;;
    Linux-aarch64) ASSET=youtube-uploader-mcp-linux-arm64 ;;
    Darwin-arm64)  ASSET=youtube-uploader-mcp-darwin-arm64 ;;
    Darwin-x86_64) ASSET=youtube-uploader-mcp-darwin-amd64 ;;
    *) echo "unsupported platform" >&2; exit 1 ;;
  esac
  curl -fsSL -o "$BIN.tmp" "https://github.com/anwerj/youtube-uploader-mcp/releases/latest/download/$ASSET"
  chmod +x "$BIN.tmp" && mv "$BIN.tmp" "$BIN"
fi
if [ ! -f "$SECRET" ]; then
  echo "Missing $SECRET (Google OAuth Desktop App JSON)" >&2
  exit 1
fi
exec "$BIN" -client_secret_file "$SECRET" -working_dir "$DIR"
