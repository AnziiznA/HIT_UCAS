#!/bin/sh
# 从当前版本分支创建下一个日期版本分支，并推送。
# 用法：tools/save-version.sh 2026.12.01 "本次更新说明"
#       tools/save-version.sh 20261201 "本次更新说明"
set -eu

cd "$(dirname "$0")/.."

name=${1:-$(date '+%Y.%m.%d')}
msg=${2:-"${name}"}

case "$name" in
  [0-9][0-9][0-9][0-9].[0-9][0-9].[0-9][0-9]|[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]) ;;
  *)
    echo "用法：tools/save-version.sh 2026.12.01 \"本次更新说明\""
    echo "      tools/save-version.sh 20261201 \"本次更新说明\""
    exit 1
    ;;
esac

current=$(git branch --show-current)
if [ "$current" = "main" ]; then
  echo "当前在 main（模板分支），请先切换到某个日期版本分支。"
  exit 1
fi

if git show-ref --verify --quiet "refs/heads/${name}"; then
  echo "分支 ${name} 已存在。"
  exit 1
fi

git switch -c "$name"
git add -A
if git diff --cached --quiet; then
  echo "没有文件改动，仅创建了分支 ${name}。"
else
  git commit -m "$msg"
fi
git push -u origin "$name"
echo "已创建并推送版本分支：${name}"
