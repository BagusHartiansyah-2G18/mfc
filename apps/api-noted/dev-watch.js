const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, 'src');
let child;

function build() {
  try {
    execSync('npx tsc --build apps/api-noted/tsconfig.app.json', {
      stdio: 'inherit',
      cwd: path.resolve(__dirname, '../..'),
    });
    return true;
  } catch {
    return false;
  }
}

function start() {
  if (child) {
    try { child.kill(); } catch {}
  }
  child = spawn(process.execPath, ['apps/api-noted/dist/main.js'], {
    stdio: 'inherit',
    cwd: path.resolve(__dirname, '../..'),
  });
}

function walk(dir) {
  let out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out = out.concat(walk(p));
    else if (e.isFile()) out.push(p);
  }
  return out;
}

function snapshot() {
  const m = new Map();
  for (const f of walk(root)) {
    try { m.set(f, fs.statSync(f).mtimeMs); } catch {}
  }
  return m;
}

build();
start();

let prev = snapshot();
setInterval(() => {
  const next = snapshot();
  let changed = next.size !== prev.size;
  if (!changed) {
    for (const [k, v] of next) {
      if (prev.get(k) !== v) { changed = true; break; }
    }
  }
  if (changed) {
    prev = next;
    console.log('[api-noted] Source change detected, rebuilding...');
    if (build()) {
      console.log('[api-noted] Reloading...');
      start();
    } else {
      console.log('[api-noted] Build failed, keeping previous process.');
    }
  }
}, 1000);
