/**
 * Logger central (ESPECIFICACAO §0.1). Em produção, 'debug'/'info' ficam silenciados.
 * Nenhum console.log direto na app — usar sempre isto.
 */
type Level = 'debug' | 'info' | 'warn' | 'error';

const isDev = __DEV__;

function log(level: Level, message: string, meta?: unknown) {
  if (!isDev && (level === 'debug' || level === 'info')) return;

  const line = `[${level.toUpperCase()}] ${message}`;
  if (level === 'error') {
    // eslint-disable-next-line no-console
    console.error(line, meta ?? '');
  } else if (level === 'warn') {
    // eslint-disable-next-line no-console
    console.warn(line, meta ?? '');
  } else if (isDev) {
    // eslint-disable-next-line no-console
    console.log(line, meta ?? '');
  }
  // TODO (Fase 8): encaminhar 'error' para serviço de crash/analytics (sem PII).
}

export const logger = {
  debug: (m: string, meta?: unknown) => log('debug', m, meta),
  info: (m: string, meta?: unknown) => log('info', m, meta),
  warn: (m: string, meta?: unknown) => log('warn', m, meta),
  error: (m: string, meta?: unknown) => log('error', m, meta),
};
