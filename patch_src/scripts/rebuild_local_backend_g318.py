#!/usr/bin/env python3
"""Rebuild the local 8go88 config with relative play.g318.com URLs.

g318-customized variant of rebuild_local_backend.py: maps the source domains
to *.g318.com instead of *.flfa.store.
"""

import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ENCODER = Path(__file__).resolve().parent / "encode_8go88_local.js"
REF_KEY = "XLnwngZw35HrKxSJRHxS"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parent.parent)
    args = parser.parse_args()
    root = args.root.resolve()

    decoded_path = root / "8go88.decoded.json"
    text = decoded_path.read_text(encoding="utf-8")
    domain_map = {
        "https://bodergatez.dsrcgoms.net": "https://play.g318.com",
        "https://play.go88.sb": "https://play.g318.com",
        "https://go88.sb": "https://g318.com",
        "https://authenstreamapi.hytsocesk.com": "https://authenstreamapi.g318.com",
        "wss://carkgwaiz.hytsocesk.com": "wss://carkgwaiz.g318.com",
        "wss://mynisketgw.hytsocesk.com": "wss://mynisketgw.g318.com",
        "wss://mynylifes.hytsocesk.com": "wss://mynylifes.g318.com",
        "https://gali.sb21.net": "https://gali.g318.com",
        "wss://nowsjk.sb21.net": "wss://nowsjk.g318.com",
        "wss://trat.sb21.net": "wss://trat.g318.com",
        "https://vuivita.sb21.net": "https://vuivita.g318.com",
        "https://keno.gamingon.net": "https://keno.g318.com",
        "https://api-nbg.gamingon.net": "https://api-nbg.g318.com",
        "https://nbg.gamingon.net": "https://nbg.g318.com",
        "wss://ws-nbg.gamingon.net": "wss://ws-nbg.g318.com",
        "https://api-keno.gamingon.net": "https://api-keno.g318.com",
        "https://livechat.go88.sb": "https://livechat.g318.com",
        "https://tables.kasoom.com": "https://tables.g318.com",
        "https://dlgemes.drsgems.com": "https://play.g318.com",
        "https://m.zenandfe.com": "https://m.g318.com",
        "https://zenandfe.com": "https://g318.com",
        "https://jakpotgwab.geightdors.net/glms": "/glms",
        "https://protoapitracz.geightdors.net/trackms": "/trackms",
        "https://pmbodergw.dsrcgoms.net": "https://pmbodergw.g318.com",
        "https://prebordergwpm.dsrcgoms.net": "https://prebordergwpm.g318.com",
        "https://ubodergatez.dsrcgoms.net": "https://ubodergatez.g318.com",
        "https://uboderappsgw.dsrcgoms.net": "https://uboderappsgw.g318.com",
        "https://bodergatez-login.dsrcgoms.net": "https://bodergatez-login.g318.com",
        "https://exchangegw.dsrcgoms.net": "https://exchangegw.g318.com",
        "ws://exchangegw.dsrcgoms.net": "ws://exchangegw.g318.com",
        "https://attestapy.dsrcgoms.net": "https://attestapy.g318.com",
        "https://otpapigw.geightdors.net": "https://otpapigw.g318.com",
        "https://kycgatewey.geightdors.net": "https://kycgatewey.g318.com",
        "https://api4.trakipsg.net": "https://api4.g318.com",
        "https://api6.trakipsg.net": "https://api6.g318.com",
        "https://api-rng.apixld.com": "https://api-rng.g318.com",
        "https://api-tx-g8.quayso1.com": "https://api-tx-g8.g318.com",
        "https://api-csn-g8.gameland.vip": "https://api-csn-g8.g318.com",
        "https://api.vgjt.info": "https://api-vgjt.g318.com",
        "wss://api.vgjt.info": "wss://api-vgjt.g318.com",
        "wss://wspub-keno.ggclick.net": "wss://wspub-keno.g318.com",
        "wss://gemsdatapi.genesockezlyfeapy.com": "wss://gemsdatapi.g318.com",
        "https://cofibeui.sportb2.com": "https://cofibeui.g318.com",
        "https://gwmrsfive.gwtenkges.com": "https://gwmrsfive.g318.com",
        "https://spadetechplay.evo-games.com": "https://spadetechplay.g318.com",
        "https://web-sg.quayso.live": "https://web-sg.g318.com",
        "https://sport.sbtyo.com": "https://sport-sbtyo.g318.com",
        "https://prod322.bti-sports.io": "https://prod322-bti-sports.g318.com",
        "wss://ws-tx-g8.quayso.tv": "wss://ws-tx-g8.g318.com",
        "wss://carkgwaizaps.gcarkeightes.net": "wss://carkgwaizaps.g318.com",
        "wss://mynygwaisaps.gcarkeightes.net": "wss://mynygwaisaps.g318.com",
        "wss://mynylifesaps.gcarkeightes.net": "wss://mynylifesaps.g318.com",
        "https://gwbordergandroysapp.wenteightapy.com": "https://gwbordergandroysapp.g318.com",
        "https://gwbordergiosapp.wenteightapy.com": "https://gwbordergiosapp.g318.com",
        "https://gw-staging.stgame.win": "https://gw-staging.g318.com",
        "https://gwstag-utracking.stgame.win": "https://gwstag-utracking.g318.com",
        "https://play.fa88.tv": "https://play-fa88.g318.com",
        "https://web.hitclub.fun": "https://web-hitclub.g318.com",
        "https://web.hitclub.win": "https://web-hitclub.g318.com",
        "web.hitclub.win": "web-hitclub.g318.com",
        "https://hitclub.win": "https://hitclub.g318.com",
        "carkgwaizv2.hytsocesk.com": "carkgwaizv2.g318.com",
        "mynisketgwv2.hytsocesk.com": "mynisketgwv2.g318.com",
        "carkgwaiz.hytsocesk.com": "carkgwaiz.g318.com",
        "mynisketgw.hytsocesk.com": "mynisketgw.g318.com",
        "hitclub.win": "hitclub.g318.com",
    }
    for old, new in domain_map.items():
        n = text.count(old)
        if n:
            text = text.replace(old, new)
            print(f"[MAP] {old} -> {new} ({n})")

    replacements = {
        "https://play.g318.com/": "/",
        "http://play.g318.com/": "/",
    }
    for old, new in replacements.items():
        text = text.replace(old, new)
    result = json.loads(text)

    with tempfile.TemporaryDirectory(prefix="go88-rebuild-g318-") as tmp:
        tmp = Path(tmp)
        input_path = tmp / "8go88.json"
        output_path = tmp / "8go88.bin"
        input_path.write_text(text, encoding="utf-8")
        env = os.environ.copy()
        project_js = root / "src" / "project.8b916.js"
        if not project_js.exists():
            project_js = root / "src" / "project.36eef.js"
        env["GO88_PROJECT_JS"] = str(project_js)
        subprocess.run(
            ["node", str(ENCODER), str(input_path), str(output_path), REF_KEY],
            check=True,
            env=env,
        )
        for target in (root / "8go88.bin", root / "remote_configs" / "8go88.bin"):
            shutil.copyfile(output_path, target)
            print("[OK]", target)

    for target in (root / "8go88.decoded.json", root / "remote_configs" / "8go88.decoded.json"):
        target.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
        print("[OK]", target)

    return 0


if __name__ == "__main__":
    sys.exit(main())
