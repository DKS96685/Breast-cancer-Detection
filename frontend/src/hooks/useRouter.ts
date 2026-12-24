import { useCallback, useEffect, useState } from 'react';
import type { RoutePath } from '@/src/types/research';

const VALID_ROUTES: RoutePath[] = [
  '/',
  '/overview',
  '/workspace',
  '/image-intelligence',
  '/numerical-analysis',
  '/research',
  '/dataset',
  '/explainability',
  '/methodology',
  '/biology',
  '/rag',
  '/resources',
  '/developer',
];

function normalizeRoute(pathname: string): RoutePath {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return VALID_ROUTES.includes(clean as RoutePath) ? (clean as RoutePath) : '/';
}

export function useRouter() {
  const [route, setRoute] = useState<RoutePath>(() => {
    if (typeof window === 'undefined') return '/';
    return normalizeRoute(window.location.pathname);
  });

  useEffect(() => {
    const handlePopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((nextRoute: RoutePath) => {
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return { route, navigate };
}
