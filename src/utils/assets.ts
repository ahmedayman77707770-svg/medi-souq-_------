export interface MediSouqRuntimeConfig {
  assetBaseUrl?: string;
  mountSelector?: string;
  hideHeader?: boolean;
  hideFooter?: boolean;
}

declare global {
  interface Window {
    MEDI_SOUQ_CONFIG?: MediSouqRuntimeConfig;
  }
}

export function resolveAssetUrl(
  relativePath: string,
  baseUrlOverride?: string,
): string {
  const cleanPath = relativePath.replace(/^\/+/, '');
  const runtimeBase =
    baseUrlOverride ??
    (typeof window !== 'undefined' ? window.MEDI_SOUQ_CONFIG?.assetBaseUrl : undefined);

  if (runtimeBase && runtimeBase.trim().length > 0) {
    const normalizedBase = runtimeBase.endsWith('/')
      ? runtimeBase
      : `${runtimeBase}/`;
    return `${normalizedBase}${cleanPath}`;
  }

  const viteBase =
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.BASE_URL === 'string'
      ? import.meta.env.BASE_URL
      : './';

  const normalizedViteBase = viteBase.endsWith('/') ? viteBase : `${viteBase}/`;
  return `${normalizedViteBase}${cleanPath}`;
}
