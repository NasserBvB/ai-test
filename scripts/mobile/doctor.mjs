#!/usr/bin/env node
/**
 * Print a pass/fail checklist for local Expo Android + iOS CLI tooling.
 * Safe to run on Linux (iOS section will skip; that is expected).
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const isMac = process.platform === "darwin";

function which(bin) {
  const r = spawnSync(process.platform === "win32" ? "where" : "which", [bin], {
    encoding: "utf8",
  });
  if (r.status !== 0) return null;
  return (r.stdout || "").trim().split("\n")[0] || null;
}

function run(bin, args) {
  const r = spawnSync(bin, args, { encoding: "utf8" });
  return {
    ok: r.status === 0,
    out: `${r.stdout || ""}${r.stderr || ""}`.trim(),
  };
}

function row(label, ok, detail = "") {
  const mark = ok ? "PASS" : "FAIL";
  console.log(`${mark.padEnd(4)}  ${label}${detail ? ` — ${detail}` : ""}`);
  return ok;
}

function androidHome() {
  return (
    process.env.ANDROID_HOME ||
    process.env.ANDROID_SDK_ROOT ||
    (isMac
      ? path.join(os.homedir(), "Library/Android/sdk")
      : path.join(os.homedir(), "Android/Sdk"))
  );
}

console.log(`Mobile doctor (${process.platform} ${os.arch()})\n`);

let failures = 0;

console.log("== Shared ==");
failures += !row("node", !!which("node"), which("node") || "missing") ? 1 : 0;
const nodeV = run("node", ["-v"]);
if (nodeV.ok) console.log(`      ${nodeV.out}`);
failures += !row("npm", !!which("npm"), which("npm") || "missing") ? 1 : 0;
failures += !row(
  "java",
  !!which("java"),
  which("java") || "missing (need JDK 17+)",
)
  ? 1
  : 0;
if (which("java")) {
  const jv = run("java", ["-version"]);
  if (jv.out) console.log(`      ${jv.out.split("\n")[0]}`);
}

console.log("\n== Android (CLI only — no Android Studio required) ==");
const sdk = androidHome();
const sdkOk = existsSync(sdk);
failures += !row("ANDROID_HOME / SDK dir", sdkOk, sdk) ? 1 : 0;

const sdkmanagerPath = path.join(sdk, "cmdline-tools/latest/bin/sdkmanager");
const hasSdkmanager = !!which("sdkmanager") || existsSync(sdkmanagerPath);
failures += !row(
  "sdkmanager",
  hasSdkmanager,
  hasSdkmanager
    ? which("sdkmanager") || sdkmanagerPath
    : "run pnpm mobile:setup:android",
)
  ? 1
  : 0;

const adbPath = which("adb") || path.join(sdk, "platform-tools/adb");
failures += !row("adb", !!which("adb") || existsSync(adbPath), adbPath) ? 1 : 0;

const emulatorPath = which("emulator") || path.join(sdk, "emulator/emulator");
const hasEmulator = !!which("emulator") || existsSync(emulatorPath);
if (hasEmulator) {
  row("emulator binary", true, emulatorPath);
} else {
  console.log(
    "SKIP  emulator binary — optional if you use a physical device (setup installs it)",
  );
}

if (which("adb") || existsSync(adbPath)) {
  const devices = run(which("adb") || adbPath, ["devices"]);
  console.log("      adb devices:");
  console.log(
    devices.out
      .split("\n")
      .map((l) => `        ${l}`)
      .join("\n"),
  );
}

console.log("\n== iOS / Xcode (macOS only) ==");
if (!isMac) {
  console.log(
    "SKIP  Host is not macOS — install Xcode on your Mac, then re-run doctor there.",
  );
  console.log(
    "      Cloud agents: use EAS Build (ios-simulator profile) or Expo Simulators.",
  );
} else {
  failures += !row("xcode-select", !!which("xcode-select")) ? 1 : 0;
  const xcp = run("xcode-select", ["-p"]);
  if (!row("Xcode path", xcp.ok, xcp.out || "sudo xcode-select -s /Applications/Xcode.app")) {
    failures += 1;
  }

  failures += !row("xcodebuild", !!which("xcodebuild")) ? 1 : 0;
  if (which("xcodebuild")) {
    const xv = run("xcodebuild", ["-version"]);
    console.log(
      xv.out
        .split("\n")
        .map((l) => `      ${l}`)
        .join("\n"),
    );
  }

  failures += !row("xcrun simctl", !!which("xcrun")) ? 1 : 0;
  if (which("xcrun")) {
    const sims = run("xcrun", ["simctl", "list", "devices", "available"]);
    const lines = sims.out
      .split("\n")
      .filter((l) => /iPhone|iPad/.test(l))
      .slice(0, 8);
    if (lines.length) {
      console.log("      sample simulators:");
      for (const l of lines) console.log(`        ${l.trim()}`);
    }
  }

  failures += !row(
    "pod (CocoaPods)",
    !!which("pod"),
    which("pod") || "brew install cocoapods",
  )
    ? 1
    : 0;
  row(
    "xcodegen (shader-pulse)",
    !!which("xcodegen"),
    which("xcodegen") || "brew install xcodegen (only for native shader app)",
  );
}

console.log("\n== Expo apps ==");
for (const app of [
  "focus-utility",
  "spice-pour",
  "timber-clear",
  "shelf-reset",
  "numberlane-daily",
]) {
  const pkg = path.join(ROOT, "apps", app, "package.json");
  row(app, existsSync(pkg), existsSync(pkg) ? "package.json" : "missing");
}

console.log(`
Next:
  pnpm mobile:setup:android   # CLI SDK + platform-tools + emulator image
  pnpm mobile:setup:ios       # Xcode CLI checks + simctl helpers (macOS)
  pnpm app <name> install && pnpm app <name> run:android
`);

if (failures > 0) {
  console.log(`Doctor finished with ${failures} hard failure(s).`);
  process.exit(1);
}
console.log("Doctor finished — core checks passed.");
