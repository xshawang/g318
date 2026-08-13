#!/usr/bin/env python3
"""Decode a local Go88 8go88 binary to JSON without external openssl."""

import argparse
import base64
import json
from hashlib import md5
from pathlib import Path

from cryptography.hazmat.backends import default_backend
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes


REF_KEY = "XLnwngZw35HrKxSJRHxS"


def lzw_decompress(chars: str) -> str | None:
    e = len(chars)
    i_val = 32768
    val = ord(chars[0]) if chars else 0
    position = i_val
    idx = 1

    def read_bits(num_bits):
        nonlocal val, position, idx
        s = 0
        l = 1
        c = 1 << num_bits
        while l != c:
            r = val & position
            position >>= 1
            if position == 0:
                position = i_val
                val = ord(chars[idx]) if idx < e else 0
                idx += 1
            if r:
                s |= l
            l <<= 1
        return s

    u = [0, 1, 2, None]
    d = 4
    p = 4
    f = 3
    s = read_bits(2)
    if s == 0:
        s = read_bits(8)
        h = chr(s & 0xFFFF)
    elif s == 1:
        s = read_bits(16)
        h = chr(s & 0xFFFF)
    elif s == 2:
        return ""
    else:
        return None

    u[3] = h
    a_str = h
    m = [h]
    while True:
        if idx > e:
            return ""
        s = read_bits(f)
        h = s
        if h == 0:
            s = read_bits(8)
            u.append(chr(s & 0xFFFF))
            h = p
            p += 1
            d -= 1
        elif h == 1:
            s = read_bits(16)
            u.append(chr(s & 0xFFFF))
            h = p
            p += 1
            d -= 1
        elif h == 2:
            return "".join(m)
        if d == 0:
            d = 1 << f
            f += 1
        if h < len(u) and u[h]:
            g = u[h]
        else:
            if h != p:
                return None
            g = a_str + a_str[0]
        m.append(g)
        u.append(a_str + g[0])
        p += 1
        a_str = g
        d -= 1
        if d == 0:
            d = 1 << f
            f += 1


def read_string_array(data: bytes) -> str | None:
    chars = []
    for i in range(0, len(data), 2):
        if i + 1 < len(data):
            code = data[i] * 256 + data[i + 1]
            chars.append(chr(code & 0xFFFF))
        else:
            chars.append(chr(data[i]))
    return lzw_decompress("".join(chars))


def evp_kdf(password: str, salt: bytes, key_size=32, iv_size=16):
    derived = b""
    prev = b""
    while len(derived) < key_size + iv_size:
        prev = md5(prev + password.encode("utf-8") + salt).digest()
        derived += prev
    return derived[:key_size], derived[key_size : key_size + iv_size]


def decode_binary(data: bytes, password: str = REF_KEY) -> dict:
    decompressed = read_string_array(data)
    if not decompressed:
        raise ValueError("LZW decompress failed")
    raw = base64.b64decode(decompressed.strip())
    if raw[:8] == b"Salted__":
        salt, ct = raw[8:16], raw[16:]
    else:
        salt, ct = b"\x00" * 8, raw
    key, iv = evp_kdf(password, salt)
    dec = Cipher(algorithms.AES(key), modes.CBC(iv), backend=default_backend()).decryptor()
    plain = dec.update(ct) + dec.finalize()
    pad = plain[-1]
    if 1 <= pad <= 16:
        plain = plain[:-pad]
    return json.loads(plain.decode("utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("binary", type=Path)
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    config = decode_binary(args.binary.read_bytes())
    text = json.dumps(config, ensure_ascii=False, indent=2)
    if args.output:
        args.output.write_text(text, encoding="utf-8")
    else:
        print(text)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
