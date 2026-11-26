export function postAuthPath(from, isAdmin = false) {
  const pathname = from?.pathname;
  if (typeof pathname !== 'string' || !pathname.startsWith('/') || pathname.startsWith('//') || pathname.includes('\\')) return '/app';
  try {
    const target = new URL(`${pathname}${from.search || ''}${from.hash || ''}`, 'https://greenshield.invalid');
    const decoded = decodeURIComponent(target.pathname).toLowerCase();
    if (target.origin !== 'https://greenshield.invalid' || /^\/login(?:\/|$)/.test(decoded)) return '/app';
    if (!isAdmin && /^(?:\/app)?\/admin(?:\/|$)/.test(decoded)) return '/app';
    return `${target.pathname}${target.search}${target.hash}`;
  } catch { return '/app'; }
}
