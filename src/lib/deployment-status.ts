// Cloudflare permits a build to run for 20 minutes; allow time for queueing
// and the GitHub check callback without dropping the deployment gate.
export const deploymentWaitMs = 25 * 60_000;
export class DeploymentCheckError extends Error {
  constructor(public readonly code: 'deployment_timeout' | 'deployment_failed' | 'check_status_unavailable') { super(code); }
}
type Options = {
  readState: () => Promise<'pending' | 'success' | 'failure'>;
  isPublished?: () => Promise<boolean>;
  timeoutMs?: number;
  intervalMs?: number;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
  onProgress?: (elapsedMs: number) => void;
};
export async function waitForPagesDeployment({readState, isPublished, timeoutMs = deploymentWaitMs, intervalMs = 20_000, now = Date.now, sleep = ms => new Promise(resolve => setTimeout(resolve, ms)), onProgress}: Options) {
  const started = now(); let errors = 0, lastProgress = -60_000;
  while (now() - started < timeoutMs) {
    let state: 'pending' | 'success' | 'failure' = 'pending';
    try { state = await readState(); errors = 0; }
    catch { errors++; }
    if (state === 'success') return 'check' as const;
    if (state === 'failure') throw new DeploymentCheckError('deployment_failed');
    // GitHub's Pages callback can remain pending after the deployment is live.
    // This probe must identify the exact new snapshot, never merely HTTP 200.
    try { if (await isPublished?.()) return 'public' as const; } catch { /* Keep waiting on a transient site request failure. */ }
    if (errors >= 3) throw new DeploymentCheckError('check_status_unavailable');
    const elapsed = now() - started;
    if (elapsed - lastProgress >= 60_000) { onProgress?.(elapsed); lastProgress = elapsed; }
    await sleep(Math.min(intervalMs, Math.max(0, timeoutMs - elapsed)));
  }
  throw new DeploymentCheckError('deployment_timeout');
}
