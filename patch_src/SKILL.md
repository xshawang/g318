---
name: go88-frontend-patch
description: Patch a local Go88 3.18 frontend for deployment against play.flfa.store without replacing it with the online 3.17.1 build. Use when updating Go88 web resources, fixing login/register, changing backend domains, rebuilding 8go88, or repeating the same local deployment modifications on a newer resource package.
---

# Go88 Frontend Patch

## Goal

Keep the local Go88 resource package version unchanged. Apply the same
modifications that were historically made to 3.17.1 onto the local 3.18
project files.

## Identify entry files

Read `index.html` and find:

```text
src/settings.<hash>.js
main.<hash>.js
src/project.<hash>.js
```

For the current 3.18 package:

```text
src/settings.e17fc.js
main.c5d6c.js
src/project.8b916.js
```

Do not copy `src/project.36eef.js` or the online server project over the local
entry project.

## Patch project

Run:

```bash
python scripts/patch_project_318.py <project-dir>/src/project.<hash>.js
```

The script performs:

- disable the 7 domain security component methods
- rewrite appConfig encrypted API/WebSocket values to `flfa.store`
- make `REMOTE_CONFIG_URL_FULL` relative
- replace unsafe `void 0!==e.data` guards with `null!=e.data`
- pin register `version` and add an `fg` fallback
- keep `cfWeb.isEnabled` true on localhost so `main.wasm`'s
  `getSignedInUser` adds the register `d` field
- rewrite remaining source API/WebSocket domains to `*.flfa.store`
- clear `go88_pro5_url` before fetching 8go88 so `/8go88` always hits the
  local server
- guard jackpot responses before reading `vg_jackpots`

## Rebuild 8go88

Decode the local binary first:

```bash
python scripts/decode_8go88_local.py \
  <project-dir>/8go88.bin \
  --output <project-dir>/8go88.decoded.json
```

Then rebuild:

```bash
python scripts/rebuild_local_backend.py --root <project-dir>
```

This maps old backend domains to `flfa.store`, rewrites `play.flfa.store`
URLs to relative paths, and re-encodes `8go88.bin` and
`remote_configs/8go88.bin`.

See [version-mapping.md](references/version-mapping.md) for the domain table.
The mapped `*.flfa.store` subdomains require the server DNS wildcard
`*.flfa.store -> 43.128.38.60` before they can be reached from the browser.

## Validate

Run:

```bash
node -e "const fs=require('fs'),vm=require('vm'); new vm.Script(fs.readFileSync('<project-dir>/src/project.<hash>.js','utf8')); console.log('OK')"
python scripts/decode_8go88_local.py <project-dir>/8go88.bin | grep -m1 '"version"'
```

Start the local server:

```bash
python scripts/serve_go88.py --root <project-dir>
```

The scripts use `Path(__file__)`/`__dirname`/`%~dp0` instead of hardcoded
absolute paths, so the whole project directory can be copied to another
machine. The project's `deploy/export_project.py` excludes
`SOURCE_MANIFEST.json`, which records old-machine source paths.

Check:

```text
GET  /                               -> 200 HTML
GET  /8go88                          -> 200 octet-stream
GET  /src/project.<hash>.js          -> 200 JS
POST /user/register.aspx             -> proxied to play.flfa.store
GET  /glms/v1/jp                     -> 200 JSON stub
POST /trackms/api/ua                 -> 200 JSON stub
```

The `/glms/v1/jp` stub returns:

```json
{"status":"OK","code":200,"data":[{"vg_jackpots":[]}]}
```

`/trackms/*` is stubbed with `{"status":"OK","code":200,"data":[]}` so
analytics never connects to `protoapitracz.geightdors.net`.

## References

- [version-mapping.md](references/version-mapping.md)
- [modification-record.md](references/modification-record.md)
