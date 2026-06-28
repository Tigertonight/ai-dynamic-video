#!/usr/bin/env bash
# setup-ffmpeg.sh — ensure a usable ffmpeg binary exists for the render pipeline.
#
# Installs a static ffmpeg into ~/.openclaw/workspace/.bin/ffmpeg if no system ffmpeg.
# Tries multiple sources (proxy-aware) so it works in locked-down sandboxes.
#
# After running, encode.sh will auto-find it (it checks ~/.openclaw/workspace/.bin/ffmpeg).
#
# Env (optional): HTTPS_PROXY already set in sandbox (http://127.0.0.1:3128).

set -uo pipefail

if command -v ffmpeg >/dev/null 2>&1; then
  echo "[setup] system ffmpeg present: $(command -v ffmpeg)"; ffmpeg -version | head -1; exit 0
fi

BIN_DIR="$HOME/.openclaw/workspace/.bin"
mkdir -p "$BIN_DIR"
TARGET="$BIN_DIR/ffmpeg"

if [[ -x "$TARGET" ]]; then
  echo "[setup] ffmpeg already installed: $TARGET"; "$TARGET" -version | head -1; exit 0
fi

PROXY="${HTTPS_PROXY:-${https_proxy:-}}"
CURL_OPTS=(-sL --fail)
[[ -n "$PROXY" ]] && CURL_OPTS+=(--proxy "$PROXY")

TMP="$(mktemp -d)"; cd "$TMP"

try_johnvansickle() {
  echo "[setup] try johnvansickle static build..."
  curl "${CURL_OPTS[@]}" -o ff.tar.xz \
    "https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz" || return 1
  tar -xf ff.tar.xz || return 1
  local b; b="$(ls -d ffmpeg-*-amd64-static/ffmpeg 2>/dev/null | head -1)"
  [[ -n "$b" ]] && cp "$b" "$TARGET" && return 0
  return 1
}

try_npm_installer() {
  echo "[setup] try @ffmpeg-installer/linux-x64 via registry..."
  local REG="${NPM_REGISTRY:-http://npm.devops.xiaohongshu.com:7001/}"
  npm pack @ffmpeg-installer/linux-x64 --registry="$REG" >/dev/null 2>&1 || return 1
  local tgz; tgz="$(ls *ffmpeg-installer-linux-x64*.tgz 2>/dev/null | head -1)"
  [[ -z "$tgz" ]] && return 1
  tar -xf "$tgz" || return 1
  [[ -f package/ffmpeg ]] && cp package/ffmpeg "$TARGET" && return 0
  return 1
}

try_apt() {
  echo "[setup] try apt-get (needs sudo)..."
  if command -v apt-get >/dev/null 2>&1; then
    sudo apt-get update -y >/dev/null 2>&1 && sudo apt-get install -y ffmpeg >/dev/null 2>&1 \
      && command -v ffmpeg >/dev/null 2>&1 && return 0
  fi
  return 1
}

if try_npm_installer || try_johnvansickle || try_apt; then
  if command -v ffmpeg >/dev/null 2>&1; then
    echo "[setup] installed via system pkg manager."; ffmpeg -version | head -1
  else
    chmod +x "$TARGET"
    echo "[setup] installed -> $TARGET"; "$TARGET" -version | head -1
  fi
  cd - >/dev/null; rm -rf "$TMP"; exit 0
fi

cd - >/dev/null; rm -rf "$TMP"
echo "[setup] ERROR: could not obtain ffmpeg from any source." >&2
echo "        Manual: download a static ffmpeg and copy to $TARGET" >&2
exit 1
