import { devFlag, takeDeckFailure } from '@/lib/dev-flags';

/** Why a request failed, so screens can show a translated, friendly message. */
export type NetErrorCode = 'offline' | 'timeout' | 'server' | 'bad-data';

export class NetError extends Error {
  code: NetErrorCode;
  constructor(code: NetErrorCode, detail?: string) {
    super(detail ?? code);
    this.name = 'NetError';
    this.code = code;
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * fetch + JSON with a timeout. Checks the HTTP status before parsing
 * (a bad tarot id returns an HTML 404 page, not JSON).
 */
export async function fetchJson<T>(url: string, opts: { timeoutMs?: number; source?: 'tarot' | 'weather' } = {}): Promise<T> {
  const timeoutMs = opts.timeoutMs ?? 10000;
  if (devFlag('offline')) throw new NetError('offline', 'Simulated offline');
  if (devFlag('slow')) {
    await sleep(timeoutMs);
    throw new NetError('timeout', 'Simulated slow network');
  }
  if (opts.source === 'tarot' && (takeDeckFailure() || devFlag('apiError'))) {
    await sleep(2500); // long enough to see the loading state
    throw new NetError('server', 'Simulated HTTP 500');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(url, { signal: controller.signal });
  } catch (e) {
    throw new NetError(controller.signal.aborted ? 'timeout' : 'offline', e instanceof Error ? e.message : undefined);
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) throw new NetError('server', `HTTP ${res.status}`);
  try {
    return (await res.json()) as T;
  } catch {
    throw new NetError('bad-data', 'Response was not JSON');
  }
}

/** Reject if a promise takes longer than `ms` (e.g. waiting for a GPS fix). */
export function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([p, sleep(ms).then(() => Promise.reject(new NetError('timeout')))]);
}

export function errorCode(e: unknown): NetErrorCode {
  return e instanceof NetError ? e.code : 'server';
}
