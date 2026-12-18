export function normalizeBasePath(rawBase: string = import.meta.env.BASE_URL): string {
  const cleaned = rawBase.trim().replace(/^\/+|\/+$/g, '');
  return cleaned ? `/${cleaned}` : '';
}

export function withBase(input: string): string {
  if (!input) return input;
  if (/^(?:https?:|mailto:|tel:|data:|#)/i.test(input) || input.startsWith('//')) {
    return input;
  }
  const base = normalizeBasePath();
  const normalized = input.startsWith('/') ? input : `/${input}`;
  if (base && (normalized === base || normalized.startsWith(`${base}/`))) {
    return normalized;
  }
  return `${base}${normalized}`;
}

export function toAbsoluteUrl(input: string, site: URL | string | undefined): string {
  if (!input) return '';
  if (/^https?:\/\//i.test(input)) return input;
  const target = withBase(input);
  if (!site) return target;
  try {
    return new URL(target, site).toString();
  } catch {
    return target;
  }
}

export function encodePathSegments(rawPath: string): string {
  return rawPath
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

export function isActiveRoute(
  currentPathname: string,
  targetHref: string,
  exact = false
): boolean {
  const clean = (p: string): string => {
    try {
      return decodeURIComponent(p).replace(/\/+$/, '') || '/';
    } catch {
      return p.replace(/\/+$/, '') || '/';
    }
  };
  const curr = clean(currentPathname);
  const target = clean(targetHref);
  return exact ? curr === target : curr === target || curr.startsWith(`${target}/`);
}
