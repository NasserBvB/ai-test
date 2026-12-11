#!/usr/bin/env node
/**
 * Unified local-dev CLI for product apps.
 *
 * Usage (from repo root):
 *   node scripts/mobile/app.mjs list
 *   node scripts/mobile/app.mjs help
 *   node scripts/mobile/app.mjs <app> <command> [-- ...]
 *   node scripts/mobile/app.mjs all typecheck
 *
 * Prefer root package.json scripts: `pnpm app …` / `pnpm mobile:…`
 */
import { spawn } from "node:child_process";
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");
const META = JSON.parse(
  readFileSync(path.join(__dirname, "apps.json"), "utf8"),
);

const EXPO = new Set(META.expoApps);
const UNITY = new Set(META.unityApps);
const NATIVE = new Set(META.nativeApps);
const ALL = new Set([...EXPO, ...UNITY, ...NATIVE]);

function resolveApp(name) {
  if (!name) return null;
  const key = name.toLowerCase();
  if (ALL.has(key)) return key;
  if (META.aliases[key]) return META.aliases[key];
  return null;
}

function appDir(app) {
  return path.join(ROOT, "apps", app);
}

function printHelp() {
  const cmds = Object.entries(META.commands)
    .map(([k, v]) => `  ${k.padEnd(22)} ${v.desc}`)
    .join("\n");

  console.log(`Mobile app CLI

Usage:
  pnpm app list
  pnpm app help
  pnpm app <app> <command> [-- extra args]
  pnpm app all typecheck|install|env

Apps (aliases in parentheses):
  Expo:   ${META.expoApps.join(", ")}
  Unity:  ${META.unityApps.join(", ")}
  Native: ${META.nativeApps.join(", ")}

Expo commands:
${cmds}

Native (shader-pulse):
  open     Generate Xcode project (xcodegen) and open it
  build    xcodebuild for iOS Simulator
  run      Build + install + launch on booted Simulator

Agent shorthand — say any of these and run the matching command:
  "doctor" / "check mobile env"           → pnpm mobile:doctor
  "setup android"                         → pnpm mobile:setup:android
  "setup ios" / "setup xcode"             → pnpm mobile:setup:ios
  "list apps"                             → pnpm app list
  "install <app>"                         → pnpm app <app> install
  "start <app>"                           → pnpm app <app> start
  "run <app> on android"                  → pnpm app <app> run:android
  "run <app> on ios"                      → pnpm app <app> run:ios
  "web <app>"                             → pnpm app <app> web
  "typecheck all"                         → pnpm app:typecheck
  "open shader game"                      → pnpm app shader-pulse open
`);
}

function listApps() {
  console.log("Expo apps (AppLovin MAX → development build required):");
  for (const app of META.expoApps) {
    const dir = appDir(app);
    const ready = existsSync(path.join(dir, "package.json"));
    const hasEnv = existsSync(path.join(dir, ".env"));
    console.log(
      `  ${app.padEnd(20)} ${ready ? "ok" : "missing"}  env:${hasEnv ? "yes" : "no (.env.example)"}`,
    );
  }
  console.log("\nUnity:");
  for (const app of META.unityApps) {
    console.log(`  ${app.padEnd(20)} open in Unity Editor`);
  }
  console.log("\nNative SwiftUI + Metal:");
  for (const app of META.nativeApps) {
    console.log(`  ${app.padEnd(20)} pnpm app ${app} open`);
  }
}

function run(cmd, args, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      cwd,
      stdio: "inherit",
      env: process.env,
      shell: process.platform === "win32",
    });
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} ${args.join(" ")} exited ${code}`));
    });
  });
}

function ensureEnv(app) {
  const dir = appDir(app);
  const envPath = path.join(dir, ".env");
  const example = path.join(dir, ".env.example");
  if (existsSync(envPath)) {
    console.log(`Already have ${path.relative(ROOT, envPath)}`);
    return;
  }
  if (!existsSync(example)) {
    throw new Error(`No .env.example in ${dir}`);
  }
  copyFileSync(example, envPath);
  console.log(`Created ${path.relative(ROOT, envPath)} from .env.example`);
  console.log("Fill AppLovin keys before testing ads; UI still runs without them.");
}

async function runExpo(app, command, extra) {
  const dir = appDir(app);
  if (!existsSync(path.join(dir, "package.json"))) {
    throw new Error(`Missing package.json in ${dir}`);
  }

  if (command === "env") {
    ensureEnv(app);
    return;
  }

  const meta = META.commands[command];
  if (!meta || meta.kind !== "expo") {
    throw new Error(
      `Unknown Expo command "${command}". Run: pnpm app help`,
    );
  }

  if (command === "install") {
    await run("npm", ["install", ...extra], dir);
    return;
  }

  const script = meta.npm;
  const pkg = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8"));
  if (!pkg.scripts?.[script]) {
    throw new Error(
      `App ${app} is missing npm script "${script}". Update its package.json.`,
    );
  }

  await run("npm", ["run", script, "--", ...extra], dir);
}

async function runNative(app, command, extra) {
  const dir = appDir(app);
  if (app !== "shader-pulse") {
    throw new Error(`No native handlers for ${app}`);
  }

  const setup = path.join(dir, "scripts", "xcode.sh");
  if (!existsSync(setup)) {
    throw new Error(`Missing ${setup}`);
  }

  if (!["open", "build", "run", "help"].includes(command)) {
    throw new Error(
      `shader-pulse commands: open | build | run (got "${command}")`,
    );
  }

  await run("bash", [setup, command, ...extra], dir);
}

async function runUnity(app, command) {
  console.log(
    `${app} is a Unity project. Open apps/${app} in Unity Hub.\n` +
      `Requested command "${command}" is not wired for Unity yet.`,
  );
}

async function runAll(command, extra) {
  const allowed = new Set(["typecheck", "install", "env"]);
  if (!allowed.has(command)) {
    throw new Error(`"all" only supports: ${[...allowed].join(", ")}`);
  }
  for (const app of META.expoApps) {
    console.log(`\n==> ${app} ${command}`);
    await runExpo(app, command, extra);
  }
}

async function main() {
  const [, , a0, a1, ...rest] = process.argv;

  if (!a0 || a0 === "help" || a0 === "--help" || a0 === "-h") {
    printHelp();
    return;
  }
  if (a0 === "list") {
    listApps();
    return;
  }

  if (a0 === "all") {
    if (!a1) throw new Error("Usage: pnpm app all <typecheck|install|env>");
    await runAll(a1, rest);
    return;
  }

  const app = resolveApp(a0);
  if (!app) {
    throw new Error(
      `Unknown app "${a0}". Try: pnpm app list`,
    );
  }
  if (!a1) {
    throw new Error(`Usage: pnpm app ${app} <command>`);
  }

  if (EXPO.has(app)) await runExpo(app, a1, rest);
  else if (NATIVE.has(app)) await runNative(app, a1, rest);
  else if (UNITY.has(app)) await runUnity(app, a1);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
