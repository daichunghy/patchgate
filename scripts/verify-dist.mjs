import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const distPath = path.join(projectRoot, 'dist');
const tsconfigPath = path.join(projectRoot, 'tsconfig.json');

let hasErrors = false;

function reportError(msg) {
  console.error(`❌ ERROR: ${msg}`);
  hasErrors = true;
}

function reportSuccess(msg) {
  console.log(`✅ SUCCESS: ${msg}`);
}

async function verify() {
  console.log('Verifying dist/ directory...\n');

  // 1. Check dist/ exists
  if (!fs.existsSync(distPath)) {
    reportError('dist/ directory does not exist.');
    process.exit(1);
  }
  reportSuccess('dist/ directory exists.');

  // 2. Verify the CLI and self-contained Action bundle exist
  const cliJsPath = path.join(distPath, 'src', 'cli.js');
  const actionIndexPath = path.join(distPath, 'action', 'index.js');
  
  if (!fs.existsSync(cliJsPath)) {
    reportError(`Missing: ${cliJsPath}`);
  } else {
    reportSuccess(`Found: ${cliJsPath}`);
  }

  if (!fs.existsSync(actionIndexPath)) {
    reportError(`Missing: ${actionIndexPath}`);
  } else {
    reportSuccess(`Found: ${actionIndexPath}`);
    const actionSource = fs.readFileSync(actionIndexPath, 'utf8');
    if (/\bfrom\s*["'](?:ajv|yaml)(?:\/|["'])|\bimport\s*\(["'](?:ajv|yaml)/.test(actionSource)) {
      reportError('Action bundle still contains an external ajv/yaml runtime import.');
    } else {
      reportSuccess('Action bundle has no external ajv/yaml runtime import.');
    }
    const cleanRoom = fs.mkdtempSync(path.join(tmpdir(), 'patchgate-action-verify-'));
    try {
      // Match action.yml's entrypoint layout: a root-level index.js does not
      // trigger the Action's direct-entrypoint guard and can exit zero inertly.
      const actionDirectory = path.join(cleanRoom, 'dist', 'action');
      fs.mkdirSync(actionDirectory, { recursive: true });
      for (const file of fs.readdirSync(path.join(distPath, 'action'))) {
        if (file.endsWith('.js') || file === 'package.json') fs.copyFileSync(path.join(distPath, 'action', file), path.join(actionDirectory, file));
      }
      // Never inherit a live event, token, output channel, or Node preload.
      // Preserve only OS runtime essentials (not the caller's PATH or GitHub context).
      const osEnv = Object.fromEntries(Object.entries(process.env)
        .filter(([key]) => ['systemroot', 'windir', 'tmp', 'temp', 'tmpdir'].includes(key.toLowerCase())));
      const result = spawnSync(process.execPath, [path.join(actionDirectory, 'index.js')], {
        cwd: cleanRoom,
        encoding: 'utf8',
        timeout: 15_000,
        env: {
          ...osEnv,
          GITHUB_ACTIONS: 'true',
          GITHUB_EVENT_PATH: path.join(cleanRoom, 'missing-event.json'),
        },
      });
      const expectedDiagnostic = 'PatchGate Action: GITHUB_EVENT_PATH is missing or does not exist.';
      const cleanRoomStarted = result.status === 2 && !result.error
        && String(result.stderr).split(/\r?\n/).includes(expectedDiagnostic);
      if (!cleanRoomStarted || /ERR_MODULE_NOT_FOUND|Cannot find module/.test(String(result.stderr))) reportError('Action bundle did not pass the clean-room startup smoke test.');
      else reportSuccess('Action bundle starts in a clean room without source schemas or node_modules.');
    } finally {
      fs.rmSync(cleanRoom, { recursive: true, force: true });
    }
  }

  // 3. Verify dist was built from current source (tsconfig mtime vs dist mtime)
  if (fs.existsSync(tsconfigPath)) {
    const tsconfigStat = fs.statSync(tsconfigPath);
    const distStat = fs.statSync(distPath);
    if (distStat.mtimeMs < tsconfigStat.mtimeMs) {
      reportError('dist/ is older than tsconfig.json, might be stale.');
    } else {
      reportSuccess('dist/ mtime is newer or equal to tsconfig.json.');
    }
  } else {
    reportError('tsconfig.json not found to compare mtimes.');
  }

  // 4. Verify no .ts files leaked into dist/
  function walkDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        walkDir(fullPath);
      } else {
        if (file.endsWith('.ts') && !file.endsWith('.d.ts')) {
          reportError(`.ts file leaked into dist: ${fullPath}`);
        }
      }
    }
  }

  walkDir(distPath);
  reportSuccess('No raw .ts files leaked into dist/.');

  console.log('\nVerification complete.');
  if (hasErrors) {
    process.exit(1);
  }
}

verify().catch(err => {
  console.error(err);
  process.exit(1);
});
