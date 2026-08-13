#!/usr/bin/env python3
"""Patch a Go88 3.18 project.<hash>.js for local deployment against flfa.store."""

import argparse
import io
import re
import sys
from pathlib import Path


def _patch_segment(
    text: str,
    start_marker: str,
    end_marker: str,
    pattern: re.Pattern,
    replacement: str,
    label: str,
) -> tuple[str, int]:
    count = 0
    pos = 0
    while True:
        start = text.find(start_marker, pos)
        if start < 0:
            break
        end = text.find(end_marker, start + len(start_marker))
        if end < 0:
            break
        segment = text[start:end]
        new_segment, n = pattern.subn(replacement, segment, count=1)
        if n:
            text = text[:start] + new_segment + text[end:]
            count += n
            pos = start + len(new_segment)
        else:
            pos = end
    return text, count


def patch_security(text: str) -> tuple[str, list[str]]:
    call_pattern = re.compile(
        r"e\.prototype\.start=function\(\)\{window.*?\},e=o\(\[r\],e\)\}"
    )
    call_replacement = "e.prototype.start=function(){},e=o([r],e)}"

    funcs_pattern = re.compile(
        r"e\.prototype\.onLoad=function\(\)\{var t=this;.*?\},e\.prototype\.start=function\(\)\{\},e=o\(\[s\],e\)\}"
    )
    funcs_replacement = "e.prototype.onLoad=function(){},e.prototype.start=function(){},e=o([s],e)}"

    request_pattern = re.compile(
        r"e\.prototype\.onLoad=function\(\)\{var t=this.*?\},e\.prototype\.start=function\(\)\{\},e=o\(\[l\],e\)\}"
    )
    request_replacement = "e.prototype.onLoad=function(){},e=o([l],e)}"

    error_pattern = re.compile(
        r"e\.prototype\.onLoad=function\(\)\{var t=function\(t\)\{.*?\},e=o\(\[s\],e\)\}"
    )
    error_replacement = "e.prototype.onLoad=function(){},e=o([s],e)}"

    jobs = [
        ("CallSec2:[function", "CallSec3:[function", call_pattern, call_replacement, "CallSec2"),
        ("CallSec3:[function", "CallSec:[function", call_pattern, call_replacement, "CallSec3"),
        ("CallSec:[function", "CallStateStudPoker:[function", call_pattern, call_replacement, "CallSec"),
        ("SecFuncs3:[function", "SecFuncs:[function", funcs_pattern, funcs_replacement, "SecFuncs3"),
        ("SecFuncs:[function", "SecRequest2:[function", funcs_pattern, funcs_replacement, "SecFuncs"),
        ("SecRequest3:[function", "SecRequest:[function", request_pattern, request_replacement, "SecRequest3"),
        ("SecRequest:[function", "SecUtils:[function", request_pattern, request_replacement, "SecRequest"),
        ("HandleErrorV2:[function", "HandleError:[function", error_pattern, error_replacement, "HandleErrorV2"),
    ]
    logs = []
    for start_marker, end_marker, pattern, replacement, label in jobs:
        text, count = _patch_segment(
            text, start_marker, end_marker, pattern, replacement, label
        )
        logs.append(f"{label}: {count}")
    return text, logs


def patch_app_config(text: str) -> tuple[str, list[str]]:
    replacements = {
        "aHV2c3c/KShpeWMle35jeyh2PH5xOmAlNw==": "aHV2c3c/KShpeWMlamFobj5iZnxmcDlhKjY=",
        "d3JxOSsqcXQ4OCdpInp9YmQpdT15cA==": "d3JxOSsqcXQ4OCdpImtiaXE/YWd7Z3M=",
        "d3JxOSsqcXQ4PSdpInp9YmQpdT15cA==": "d3JxOSsqcXQ4PSdpImtiaXE/YWd7Z3M=",
        "d3JxOSsqaypuOCR8f2B6N3c/f3Y7YyU4Ii0uKDM=": "d3JxOSsqaypuOCRtYGtvIWNlfWFxOmAkNw==",
        "d3JxOSsqaypuOyR8f2B6N3c/f3Y7": "d3JxOSsqaypuOyRtYGtvIWNlfWFxOmAkNw==",
        "d3JxOSsqaypuPyR8f2B6N3c/f3Y7YyU4": "d3JxOSsqaypuPyRtYGtvIWNlfWFxOmAk",
        "d3JxOSsqaypuPCR8f2B6N3c/f3Y7": "d3JxOSsqaypuPCRtYGtvIWNlfWFxOg==",
    }
    logs = []
    for old, new in replacements.items():
        n = text.count(old)
        if n:
            text = text.replace(old, new)
            logs.append(f"appconfig {old[:24]}... -> flfa ({n})")
    return text, logs


def patch_remote_config_url(text: str) -> tuple[str, list[str]]:
    old_values = [
        "https://raw.githubusercontent.com/tranotinhxaxam/conf/master/config-enc-v2-g.json",
        "https://play.flfa.store/tranotinhxaxam/conf/master/config-enc-v2-g.json",
    ]
    new = "/tranotinhxaxam/conf/master/config-enc-v2-g.json"
    total = 0
    for old in old_values:
        n = text.count(old)
        if n:
            text = text.replace(old, new)
            total += n
    return text, [f"remote config URL relative: {total}"]


def patch_response_guards(text: str) -> tuple[str, list[str]]:
    old = "void 0!==e.data"
    new = "null!=e.data"
    n = text.count(old)
    if n:
        text = text.replace(old, new)
    return text, [f"response null guards: {n}"]


def patch_register_fields(text: str) -> tuple[str, list[str]]:
    logs = []
    version_old = 'var o=cc.sys.localStorage.getItem("currversion");if((e='
    version_new = 'var o="3.17.1";if((e='
    n = text.count(version_old)
    if n:
        text = text.replace(version_old, version_new)
    logs.append(f"register version pinned: {n}")

    fg_old = "e.fg=h.default.getInstance().fingerprint,r.default.getInstance().cfWeb"
    fg_new = (
        "e.fg=h.default.getInstance().fingerprint,"
        'null==e.fg||0==e.fg.length&&(e.fg="fg-"+Date.now()),'
        "r.default.getInstance().cfWeb"
    )
    n = text.count(fg_old)
    if n:
        text = text.replace(fg_old, fg_new)
    logs.append(f"register fg fallback: {n}")
    return text, logs


def patch_cf_web_localhost(text: str) -> tuple[str, list[str]]:
    old = (
        "cc.sys.isNative?this.cfWeb.isEnabled=!1:"
        '("localhost"===location.hostname||location.hostname.includes("localhost:")'
        '||"127.0.0.1"===location.hostname)&&(this.cfWeb.isEnabled=!1)'
    )
    new = "cc.sys.isNative?this.cfWeb.isEnabled=!1:!0"
    n = text.count(old)
    if n:
        text = text.replace(old, new)
    return text, [f"cfWeb localhost enable: {n}"]


def patch_source_domains(text: str) -> tuple[str, list[str]]:
    replacements = {
        "https://api-sg.apixld.com": "https://api-sg.flfa.store",
        "https://dlgozeg.drsgems.com/8go88": "/8go88",
        "https://gali-stg.sportb2.com": "https://gali-stg.flfa.store",
        "https://gali.sb21.net": "https://gali.flfa.store",
        "https://oauth.sportb2.com": "https://oauth-sportb2.flfa.store",
        "https://gs.gameland.vip": "https://gs.flfa.store",
        "wss://gs.gameland.vip": "wss://gs.flfa.store",
        "https://gw-staging.stgame.win": "https://gw-staging.flfa.store",
        "https://hit-exchange.sgame.us": "https://exchangegw.flfa.store",
        "ws://hit-exchange.sgame.us": "ws://exchangegw.flfa.store",
        "https://web.hitclub.fun": "https://web-hitclub.flfa.store",
        "https://web.hit.club": "https://web-hitclub.flfa.store",
        "https://keno.vngapi.info": "https://keno.flfa.store",
        "https://nbg.vngapi.info": "https://nbg.flfa.store",
        "https://w001gw-pm.sgame.us": "https://w001gw-pm.flfa.store",
        "https://play.go88q.com": "https://play.flfa.store",
        "wss://dev-webnbg.gamingon.net/webnbg": "wss://ws-nbg.flfa.store/webnbg",
        "wss://wspub-keno.ggclick.net/": "wss://wspub-keno.flfa.store/",
        "https://api.ex-staging.gmstd.dev/": "https://api-ex-staging.flfa.store/",
        "wss://sock-bin.ex-staging.gmstd.dev": "wss://sock-bin-ex-staging.flfa.store",
        "https://prelive.fish.gmstd.dev": "https://prelive-fish.flfa.store",
        "wss://prelive.fish.gmstd.dev": "wss://prelive-fish.flfa.store",
        "https://nowsjk-stg.sportb2.com": "https://nowsjk-stg.flfa.store",
        "wss://nowsjk-stg.sportb2.com": "wss://nowsjk-stg.flfa.store",
        "https://102.stgame.win": "https://102-stgame.flfa.store",
        "https://gamebai.club": "https://gamebai.flfa.store",
        "https://sport.xeui.ui": "https://sport-xeui.flfa.store",
    }
    logs = []
    for old, new in replacements.items():
        n = text.count(old)
        if n:
            text = text.replace(old, new)
            logs.append(f"source domain {old} -> {new} ({n})")
    return text, logs


def patch_profile_storage(text: str) -> tuple[str, list[str]]:
    old = (
        "t.prototype.getUrlProfiler=function(t){void 0===t&&(t=0);"
        "var i=new d;switch(i.numRetry=t,t){case 0:if((n="
    )
    new = (
        "t.prototype.getUrlProfiler=function(t){void 0===t&&(t=0);"
        's.StorageUtil.setString(this.keyURL,"");'
        "var i=new d;switch(i.numRetry=t,t){case 0:if((n="
    )
    n = text.count(old)
    if n:
        text = text.replace(old, new)
    return text, [f"profile URL cache cleared before fetch: {n}"]


def patch_jackpot_guards(text: str) -> tuple[str, list[str]]:
    logs = []
    pairs = [
        ("t.data[0].vg_jackpots", "t.data&&t.data[0]?", "(t.data&&t.data[0]?t.data[0].vg_jackpots:[])"),
        ("e.data[0].vg_jackpots", "e.data&&e.data[0]?", "(e.data&&e.data[0]?e.data[0].vg_jackpots:[])"),
    ]
    for old, guard_marker, new in pairs:
        if guard_marker in text:
            logs.append(f"jackpot data guard already present: {old}")
            continue
        n = text.count(old)
        if n:
            text = text.replace(old, new)
            logs.append(f"jackpot data guard {old}: {n}")
    return text, logs


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("target", type=Path)
    parser.add_argument(
        "--output",
        type=Path,
        help="write result to this path instead of overwriting target",
    )
    args = parser.parse_args()
    path = args.target.resolve()
    text = path.read_text(encoding="utf-8", errors="replace")

    all_logs = []
    for fn in (
        patch_security,
        patch_app_config,
        patch_remote_config_url,
        patch_response_guards,
        patch_register_fields,
        patch_cf_web_localhost,
        patch_source_domains,
        patch_profile_storage,
        patch_jackpot_guards,
    ):
        text, logs = fn(text)
        all_logs.extend(logs)

    output = args.output.resolve() if args.output else path
    output.write_text(text, encoding="utf-8", newline="\n")
    print("\n".join(all_logs))
    return 0


if __name__ == "__main__":
    sys.exit(main())
