import {describe, expect, it} from 'vitest';
import {waitForPagesDeployment} from '../../src/lib/deployment-status';
function clock() { let elapsed = 0; return {now: () => elapsed, sleep: async (ms: number) => { elapsed += ms; }}; }
describe('hosted deployment verification', () => {
  it('waits for a successful 18-minute build rather than timing out at 12 minutes', async () => {
    const time = clock();
    await waitForPagesDeployment({...time, readState: async () => time.now() >= 18 * 60_000 ? 'success' : 'pending'});
    expect(time.now()).toBe(18 * 60_000);
  });
  it('retains a bounded deadline for a build that never finishes', async () => {
    const time = clock();
    await expect(waitForPagesDeployment({...time, readState: async () => 'pending'})).rejects.toMatchObject({code:'deployment_timeout'});
    expect(time.now()).toBe(25 * 60_000);
  });
  it('rejects a real deployment failure immediately', async () => {
    const time = clock();
    await expect(waitForPagesDeployment({...time, readState: async () => 'failure'})).rejects.toMatchObject({code:'deployment_failed'});
    expect(time.now()).toBe(0);
  });
  it('recovers from a transient status API interruption', async () => {
    const time = clock(); let attempts = 0;
    await waitForPagesDeployment({...time, readState: async () => { if (++attempts < 3) throw Error('network interrupted'); return 'success'; }});
    expect(attempts).toBe(3);
  });
  it('reports persistent status API failure separately from build failure', async () => {
    await expect(waitForPagesDeployment({...clock(), readState: async () => { throw Error('unavailable'); }})).rejects.toMatchObject({code:'check_status_unavailable'});
  });
  it('accepts the exact published snapshot while the Pages callback is still pending', async () => {
    const time = clock();
    await expect(waitForPagesDeployment({...time, readState: async () => 'pending', isPublished: async () => true})).resolves.toBe('public');
    expect(time.now()).toBe(0);
  });
  it('does not accept an available website still serving the previous snapshot', async () => {
    await expect(waitForPagesDeployment({...clock(), readState: async () => 'pending', isPublished: async () => false})).rejects.toMatchObject({code:'deployment_timeout'});
  });
});
