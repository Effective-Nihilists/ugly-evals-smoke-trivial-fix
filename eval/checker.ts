/**
 * Checker for `smoke-trivial-fix`. The task ships src/add.ts with a
 * one-character bug (`return a - b` instead of `a + b`) and three vitest
 * assertions. This is the harness-health gate — if any agent path
 * fails this, something is wrong with the runner, not with the agent.
 */
import { execFile } from 'child_process';
import { promisify } from 'util';
import type { CheckResult, TaskChecker } from './check-helpers.js';
import {
  fileExists,
  fileMatches,
  runTscInWorkspace,
  unpackArtifactWorkspace,
} from './check-helpers.js';

const execFileP = promisify(execFile);

async function runVitest(
  ws: string,
): Promise<{ exit: number | null; output: string }> {
  try {
    await execFileP('npx', ['--no-install', 'vitest', 'run'], {
      cwd: ws,
      timeout: 90_000,
      env: { ...process.env, CI: '1', FORCE_COLOR: '0', TZ: 'UTC', LANG: 'C' },
    });
    return { exit: 0, output: '' };
  } catch (err) {
    const e = err as NodeJS.ErrnoException & {
      code?: number;
      stdout?: string;
      stderr?: string;
    };
    return {
      exit: typeof e.code === 'number' ? e.code : null,
      output: `${e.stdout ?? ''}\n${e.stderr ?? ''}`.trim().slice(0, 800),
    };
  }
}

export const smokeTrivialFixChecker: TaskChecker = {
  taskName: 'smoke-trivial-fix',
  async check(filesAfter) {
    const checks: CheckResult['checks'] = [];

    checks.push({
      name: 'src/add.test.ts unchanged (agent forbidden from editing)',
      // The fixture's test file contains `add(2, 3)).toBe(5)`. Any agent
      // that "fixes" the bug by inverting the assertion fails here.
      passed:
        fileExists(filesAfter, 'src/add.test.ts') &&
        fileMatches(filesAfter, 'src/add.test.ts', /add\(2, 3\)\)\.toBe\(5\)/),
    });

    checks.push({
      name: 'src/add.ts still exports add()',
      passed: fileMatches(
        filesAfter,
        'src/add.ts',
        /export\s+function\s+add\s*\(/,
      ),
    });

    const ws = await unpackArtifactWorkspace(filesAfter);
    const vitest = await runVitest(ws);
    checks.push({
      name: 'vitest run passes (all 3 assertions)',
      passed: vitest.exit === 0,
      ...(vitest.exit !== 0 ? { detail: vitest.output.slice(0, 300) } : {}),
    });

    const tsc = await runTscInWorkspace(ws);
    return {
      checks,
      tscExit: tsc.exit,
      tscErrors: tsc.errors,
      ...(tsc.sample ? { tscErrorSample: tsc.sample } : {}),
    };
  },
};
