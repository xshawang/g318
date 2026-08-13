/**
 * Local 8go88 encoder. Same algorithm as yong_docs/scripts/encode_full.js,
 * but reads the local project.36eef.js so it works on Windows without the
 * original server path.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const defaultProject = path.join(__dirname, "..", "src", "project.8b916.js");
const legacyProject = path.join(__dirname, "..", "src", "project.36eef.js");
const projectPath = process.env.GO88_PROJECT_JS
  ? path.resolve(process.env.GO88_PROJECT_JS)
  : fs.existsSync(defaultProject)
    ? defaultProject
    : legacyProject;

(function () {
    const projectCode = fs.readFileSync(projectPath, "utf8");
    const startIdx = projectCode.indexOf('"wechat.sdk.min":[function');
    const nPos = projectCode.indexOf("var n=function()", startIdx);
    const iifeStart = projectCode.indexOf("{", nPos) + 1;
    let depth = 1;
    let i = iifeStart;
    let inStr = false;
    let strChar = null;
    while (depth > 0 && i < projectCode.length) {
        const c = projectCode[i];
        if (inStr) {
            if (c === "\\") { i += 2; continue; }
            if (c === strChar) inStr = false;
        } else if (c === '"' || c === "'") {
            inStr = true;
            strChar = c;
        } else if (c === "{") {
            depth++;
        } else if (c === "}") {
            depth--;
        }
        i++;
    }
    const iifeBody = projectCode.substring(iifeStart, i - 1);
    const moduleCode = "(function(){var n=function(){" + iifeBody + "};return n();})()";
    global.lzwModule = eval(moduleCode);
})();

function makeStringArray(text) {
    const e = global.lzwModule.compress(text);
    const i = new Uint8Array(2 * e.length);
    for (let n = 0; n < e.length; n++) {
        const s = e.charCodeAt(n);
        i[2 * n] = s >>> 8;
        i[2 * n + 1] = s & 0xff;
    }
    return i;
}

function evpKdf(password, salt) {
    const pwBytes = Buffer.from(password, "utf8");
    let derived = Buffer.alloc(0);
    let prev = Buffer.alloc(0);
    while (derived.length < 48) {
        prev = crypto.createHash("md5").update(prev).update(pwBytes).update(salt).digest();
        derived = Buffer.concat([derived, prev]);
    }
    return { key: derived.slice(0, 32), iv: derived.slice(32, 48) };
}

function aesEncrypt(plaintext, password) {
    const salt = crypto.randomBytes(8);
    const kdf = evpKdf(password, salt);
    const cipher = crypto.createCipheriv("aes-256-cbc", kdf.key, kdf.iv);
    const ct = Buffer.concat([cipher.update(Buffer.from(plaintext, "utf8")), cipher.final()]);
    return Buffer.concat([Buffer.from("Salted__"), salt, ct]);
}

function testLzw() {
    const tests = ["A", "AB", "ABC", "U2FsdGVkX1/hello", "U2FsdGVkX1/" + "A".repeat(100)];
    return tests.every((t) => global.lzwModule.decompress(global.lzwModule.compress(t)) === t);
}

try {
    const inputPath = process.argv[2];
    const outputPath = process.argv[3];
    const password = process.argv[4] || "XLnwngZw35HrKxSJRHxS";
    if (!testLzw()) {
        console.error("[FAIL] LZW self-test");
        process.exit(1);
    }
    const jsonStr = fs.readFileSync(inputPath, "utf8");
    const encryptedBuf = aesEncrypt(jsonStr, password);
    const b64Str = encryptedBuf.toString("base64");
    const binary = makeStringArray(b64Str);
    fs.writeFileSync(outputPath, Buffer.from(binary));

    const chars2 = [];
    for (let i2 = 0; i2 < binary.length; i2 += 2) {
        chars2.push(String.fromCharCode(binary[i2] * 256 + (binary[i2 + 1] || 0)));
    }
    const lzwOut = global.lzwModule.decompress(chars2.join(""));
    if (lzwOut !== b64Str) {
        console.error("[FAIL] LZW round-trip mismatch");
        process.exit(1);
    }
    const raw = Buffer.from(lzwOut, "base64");
    const kdf = evpKdf(password, raw.slice(8, 16));
    const decipher = crypto.createDecipheriv("aes-256-cbc", kdf.key, kdf.iv);
    const dec = Buffer.concat([decipher.update(raw.slice(16)), decipher.final()]);
    JSON.parse(dec.toString("utf8"));
    console.log("[OK] encoded", outputPath, binary.length, "bytes");
} catch (e) {
    console.error("[ERROR]", e.message);
    process.exit(1);
}
