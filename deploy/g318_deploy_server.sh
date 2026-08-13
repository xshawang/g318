#!/usr/bin/env bash
# ============================================================
# g318 前端部署 - 服务端配置脚本（root 执行）
# 功能：
#   1. 备份现有配置
#   2. 生成 *.g318.com 通配符证书（Go88 CA Root 签发）
#   3. 安装主站 vhost（g318.com.conf）+ 泛域名子域 vhost（g318.subdomains.conf）
#   4. 补充 /etc/hosts 全部 g318 子域
#   5. nginx -t && reload
# 用法：bash /www/wwwroot/g318/deploy/g318_deploy_server.sh
# ============================================================
set -euo pipefail

SSLDIR=/opt/openresty/nginx/conf/ssl
VHOSTDIR=/opt/openresty/nginx/conf/vhosts
DEPLOY=/www/wwwroot/g318/deploy
BK=/www/wwwroot/g318/backup_20260810/server
TS=$(date +%Y%m%d_%H%M%S)

echo "==> [1/6] 备份现有服务端配置"
mkdir -p "$BK"
cp -a "$VHOSTDIR/g318.com.conf" "$BK/g318.com.conf.$TS" 2>/dev/null || true
cp -a "$SSLDIR/g318.com.crt"     "$BK/g318.com.crt.$TS"     2>/dev/null || true
cp -a "$SSLDIR/g318.com.key"     "$BK/g318.com.key.$TS"     2>/dev/null || true
cp -a /etc/hosts "$BK/hosts.$TS"
echo "    备份完成 -> $BK"

echo "==> [2/6] 生成 *.g318.com 通配符证书"
cd "$SSLDIR"
# 生成/复用私钥 + 每次重新生成 CSR（保证后续签名总是成功）
if [ ! -f g318.com.wild.key ]; then
  openssl req -new -newkey rsa:2048 -nodes \
    -keyout g318.com.wild.key -out /tmp/g318.com.wild.csr \
    -subj "/C=CN/O=Go88/CN=*.g318.com" >/dev/null 2>&1
else
  openssl req -new -key g318.com.wild.key \
    -out /tmp/g318.com.wild.csr \
    -subj "/C=CN/O=Go88/CN=*.g318.com" >/dev/null 2>&1
fi
# 使用现有 Go88 站点 CA（flfa.store.ca）为 g318 通配证书签名
CA_CERT="${CA_CERT:-$SSLDIR/flfa.store.ca.crt}"
CA_KEY="${CA_KEY:-$SSLDIR/flfa.store.ca.key}"
if [ ! -f "$CA_CERT" ]; then
  echo "    错误: 未找到 CA 证书 $CA_CERT（请确认 flfa.store.ca.crt 存在）"
  exit 1
fi
SERIAL=0x5D1ACAC5A56206546A1F1592BF4656B874EB5A61
openssl x509 -req -in /tmp/g318.com.wild.csr \
  -CA "$CA_CERT" -CAkey "$CA_KEY" \
  -set_serial $SERIAL -days 3650 \
  -extfile <(printf "subjectAltName=DNS:*.g318.com,DNS:g318.com,DNS:www.g318.com,DNS:play.g318.com") \
  -out "$SSLDIR/g318.com.wild.crt" >/dev/null 2>&1
rm -f /tmp/g318.com.wild.csr
openssl x509 -in "$SSLDIR/g318.com.wild.crt" -noout -subject -ext subjectAltName
echo "    证书生成完成: $SSLDIR/g318.com.wild.crt/.key"

echo "==> [3/6] 安装主站 vhost（g318.com.conf）"
cp "$DEPLOY/g318.com.conf" "$VHOSTDIR/g318.com.conf"
echo "    已安装 $VHOSTDIR/g318.com.conf"

echo "==> [4/6] 安装泛域名子域 vhost（g318.subdomains.conf）+ 定制 API include（g318.api.include）"
cp "$DEPLOY/g318.subdomains.conf" "$VHOSTDIR/g318.subdomains.conf"
cp "$DEPLOY/g318.api.include" "$VHOSTDIR/g318.api.include"
echo "    已安装 $VHOSTDIR/g318.subdomains.conf / g318.api.include"

echo "==> [5/6] 补充 /etc/hosts g318 子域"
grep -q 'play.g318.com' /etc/hosts || echo "127.0.0.1 play.g318.com www.play.g318.com" >> /etc/hosts
for host in \
  102-stgame.g318.com api-csn-g8.g318.com api-ex-staging.g318.com api-keno.g318.com \
  api-nbg.g318.com api-rng.g318.com api-sg.g318.com api-tx-g8.g318.com api-vgjt.g318.com \
  api4.g318.com api6.g318.com attestapy.g318.com authenstreamapi.g318.com \
  bodergatez-login.g318.com carkgwaiz.g318.com carkgwaizaps.g318.com cofibeui.g318.com \
  exchangegw.g318.com gali-stg.g318.com gali.g318.com gamebai.g318.com gemsdatapi.g318.com \
  gs.g318.com gw-staging.g318.com gwbordergandroysapp.g318.com gwbordergiosapp.g318.com \
  gwmrsfive.g318.com gwstag-utracking.g318.com hitclub.g318.com keno.g318.com \
  kycgatewey.g318.com livechat.g318.com m-f1.g318.com m-f2.g318.com m-f5.g318.com \
  m-f6.g318.com m.g318.com mynisketgw.g318.com mynygwaisaps.g318.com mynylifes.g318.com \
  mynylifesaps.g318.com nbg.g318.com nowsjk-stg.g318.com nowsjk.g318.com \
  oauth-sportb2.g318.com otpapigw.g318.com play-fa88.g318.com pmbodergw.g318.com \
  prebordergwpm.g318.com prelive-fish.g318.com prod322-bti-sports.g318.com \
  sock-bin-ex-staging.g318.com spadetechplay.g318.com sport-sbtyo.g318.com \
  sport-xeui.g318.com tables.g318.com trat.g318.com uboderappsgw.g318.com \
  ubodergatez.g318.com vuivita.g318.com w001gw-pm.g318.com web-hitclub.g318.com \
  web-sg.g318.com ws-nbg.g318.com ws-tx-g8.g318.com wspub-keno.g318.com \
  ws01-b.g318.com ws04-b.g318.com; do
  if ! grep -q "$host" /etc/hosts; then
    echo "127.0.0.1 $host" >> /etc/hosts
  fi
done
echo "    /etc/hosts 中 g318 子域条目：$(grep -c 'g318.com' /etc/hosts)"

echo "==> [6/6] nginx 配置检查并重载"
if /opt/openresty/nginx/sbin/nginx -t; then
  /opt/openresty/nginx/sbin/nginx -s reload
  echo "    nginx reload 成功"
else
  echo "    nginx -t 失败，请检查上面错误信息（vhost 文件已备份）"
  exit 1
fi

echo ""
echo "部署完成。访问：https://g318.com / https://play.g318.com"
echo "注意：客户端如需从其他机器访问，请在其 hosts 中解析 *.g318.com -> 本机公网 IP"
