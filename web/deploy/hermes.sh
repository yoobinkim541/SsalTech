#!/usr/bin/env bash
# web/ 을 hermes 로 배포한다: 소스를 올리고 hermes 에서 빌드한 뒤 ssaltech-web 서비스를 다시 띄운다.
# 서비스는 127.0.0.1:47190 에만 열리고 Cloudflare 터널(ybkim-personal)이 dorm.ybkim.pe.kr 로 내보낸다.
set -euo pipefail
cd "$(dirname "$0")/.."
HOST=${HERMES:-hermes}
APP=apps/ssaltech-web

rsync -az --delete \
  --exclude node_modules --exclude .next --exclude .vercel --exclude /node \
  --exclude .env.local --exclude '*.tsbuildinfo' \
  ./ "$HOST:$APP/"

ssh "$HOST" bash -s <<'EOF'
set -euo pipefail
cd ~/apps/ssaltech-web
# Node 는 앱마다 따로 둔다(처음 한 번 ybkim-hub 의 것을 복사).
[ -x node/bin/node ] || cp -a ~/apps/ybkim-hub/node node
export PATH=$PWD/node/bin:$PATH
npm ci --no-audit --no-fund --loglevel=error
npm run build
if ! cmp -s deploy/ssaltech-web.service /etc/systemd/system/ssaltech-web.service; then
  sudo install -m 644 deploy/ssaltech-web.service /etc/systemd/system/ssaltech-web.service
  sudo systemctl daemon-reload
  sudo systemctl enable ssaltech-web
fi
sudo systemctl restart ssaltech-web
for i in $(seq 30); do
  curl -fsS -o /dev/null http://127.0.0.1:47190/api/health && { echo "ssaltech-web up"; exit 0; }
  sleep 1
done
echo "ssaltech-web did not answer" >&2
journalctl -u ssaltech-web -n 30 --no-pager >&2
exit 1
EOF
