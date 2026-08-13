#!/usr/bin/env python3
"""Rebuild the local 8go88 config with relative play.flfa.store URLs."""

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
        "https://bodergatez.dsrcgoms.net": "https://play.flfa.store",
        "https://play.go88.sb": "https://play.flfa.store",
        "https://go88.sb": "https://flfa.store",
        "https://authenstreamapi.hytsocesk.com": "https://authenstreamapi.flfa.store",
        "wss://carkgwaiz.hytsocesk.com": "wss://carkgwaiz.flfa.store",
        "wss://mynisketgw.hytsocesk.com": "wss://mynisketgw.flfa.store",
        "wss://mynylifes.hytsocesk.com": "wss://mynylifes.flfa.store",
        "https://gali.sb21.net": "https://gali.flfa.store",
        "wss://nowsjk.sb21.net": "wss://nowsjk.flfa.store",
        "wss://trat.sb21.net": "wss://trat.flfa.store",
        "https://vuivita.sb21.net": "https://vuivita.flfa.store",
        "https://keno.gamingon.net": "https://keno.flfa.store",
        "https://api-nbg.gamingon.net": "https://api-nbg.flfa.store",
        "https://nbg.gamingon.net": "https://nbg.flfa.store",
        "wss://ws-nbg.gamingon.net": "wss://ws-nbg.flfa.store",
        "https://api-keno.gamingon.net": "https://api-keno.flfa.store",
        "https://livechat.go88.sb": "https://livechat.flfa.store",
        "https://tables.kasoom.com": "https://tables.flfa.store",
        "https://dlgemes.drsgems.com": "https://play.flfa.store",
        "https://m.zenandfe.com": "https://m.flfa.store",
        "https://zenandfe.com": "https://flfa.store",
        "https://jakpotgwab.geightdors.net/glms": "/glms",
        "https://protoapitracz.geightdors.net/trackms": "/trackms",
        "https://pmbodergw.dsrcgoms.net": "https://pmbodergw.flfa.store",
        "https://prebordergwpm.dsrcgoms.net": "https://prebordergwpm.flfa.store",
        "https://ubodergatez.dsrcgoms.net": "https://ubodergatez.flfa.store",
        "https://uboderappsgw.dsrcgoms.net": "https://uboderappsgw.flfa.store",
        "https://bodergatez-login.dsrcgoms.net": "https://bodergatez-login.flfa.store",
        "https://exchangegw.dsrcgoms.net": "https://exchangegw.flfa.store",
        "ws://exchangegw.dsrcgoms.net": "ws://exchangegw.flfa.store",
        "https://attestapy.dsrcgoms.net": "https://attestapy.flfa.store",
        "https://otpapigw.geightdors.net": "https://otpapigw.flfa.store",
        "https://kycgatewey.geightdors.net": "https://kycgatewey.flfa.store",
        "https://api4.trakipsg.net": "https://api4.flfa.store",
        "https://api6.trakipsg.net": "https://api6.flfa.store",
        "https://api-rng.apixld.com": "https://api-rng.flfa.store",
        "https://api-tx-g8.quayso1.com": "https://api-tx-g8.flfa.store",
        "https://api-csn-g8.gameland.vip": "https://api-csn-g8.flfa.store",
        "https://api.vgjt.info": "https://api-vgjt.flfa.store",
        "wss://api.vgjt.info": "wss://api-vgjt.flfa.store",
        "wss://wspub-keno.ggclick.net": "wss://wspub-keno.flfa.store",
        "wss://gemsdatapi.genesockezlyfeapy.com": "wss://gemsdatapi.flfa.store",
        "https://cofibeui.sportb2.com": "https://cofibeui.flfa.store",
        "https://gwmrsfive.gwtenkges.com": "https://gwmrsfive.flfa.store",
        "https://spadetechplay.evo-games.com": "https://spadetechplay.flfa.store",
        "https://web-sg.quayso.live": "https://web-sg.flfa.store",
        "https://sport.sbtyo.com": "https://sport-sbtyo.flfa.store",
        "https://prod322.bti-sports.io": "https://prod322-bti-sports.flfa.store",
        "wss://ws-tx-g8.quayso.tv": "wss://ws-tx-g8.flfa.store",
        "wss://carkgwaizaps.gcarkeightes.net": "wss://carkgwaizaps.flfa.store",
        "wss://mynygwaisaps.gcarkeightes.net": "wss://mynygwaisaps.flfa.store",
        "wss://mynylifesaps.gcarkeightes.net": "wss://mynylifesaps.flfa.store",
        "https://gwbordergandroysapp.wenteightapy.com": "https://gwbordergandroysapp.flfa.store",
        "https://gwbordergiosapp.wenteightapy.com": "https://gwbordergiosapp.flfa.store",
        "https://gw-staging.stgame.win": "https://gw-staging.flfa.store",
        "https://gwstag-utracking.stgame.win": "https://gwstag-utracking.flfa.store",
        "https://play.fa88.tv": "https://play-fa88.flfa.store",
        "https://web.hitclub.fun": "https://web-hitclub.flfa.store",
        "https://web.hitclub.win": "https://web-hitclub.flfa.store",
        "web.hitclub.win": "web-hitclub.flfa.store",
        "https://hitclub.win": "https://hitclub.flfa.store",
        "carkgwaizv2.hytsocesk.com": "carkgwaizv2.flfa.store",
        "mynisketgwv2.hytsocesk.com": "mynisketgwv2.flfa.store",
        "carkgwaiz.hytsocesk.com": "carkgwaiz.flfa.store",
        "mynisketgw.hytsocesk.com": "mynisketgw.flfa.store",
        "hitclub.win": "hitclub.flfa.store",
    }
    for old, new in domain_map.items():
        n = text.count(old)
        if n:
            text = text.replace(old, new)
            print(f"[MAP] {old} -> {new} ({n})")

    replacements = {
        "https://play.flfa.store/": "/",
        "http://play.flfa.store/": "/",
    }
    for old, new in replacements.items():
        text = text.replace(old, new)
    result = json.loads(text)

    with tempfile.TemporaryDirectory(prefix="go88-rebuild-") as tmp:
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
