# Go88 前端离线包 3.18.0

## 内容

- 版本：3.18.0
- `res/import`：1153 个 JSON
- `res/raw-assets`：3851 个文件（其中 3567 个为 settings 清单内资源，其余为引用闭包补抓）
- 壳层 JS/CSS/WASM、banner、Live 页面、远程配置均已包含
- `SOURCE_MANIFEST.json`：每个文件的大小、md5、来源与采集时间

## 部署方式

1. 将本目录作为静态站点根目录发布。
2. 所有未命中路径应回退到 `index.html`（SPA fallback）。
3. `/8go88?key=...` 应返回 `remote_configs/8go88.bin`。

## 后端对接

本包只包含前端静态资源。登录、大厅、游戏和 Live 所需的 API/WebSocket
仍指向源站域名，例如：

- `bodergatez.dsrcgoms.net`
- `api.wsmt8g.cc`
- `ws01-b.wsmt8g.cc`
- `carkgwaiz.hytsocesk.com`
- `mynisketgw.hytsocesk.com`

交付联调时，需要由后端提供反向代理/网关，或使用仓库中的 `proxy.py`
将上述域名转发到源站。

## 校验

```text
import: 1153，全部为合法 JSON
raw-assets: settings 清单 3567/3567 md5 校验通过
```
