'use client';
import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '@/lib/api';
import { marketplaceService } from '@/services/marketplace.service';
import type { MarketplaceParams, MarketplaceResponse } from '@/types/marketplace.types';

export function useMarketplace(params: MarketplaceParams) {
  const queryKey = JSON.stringify(params);
  const [state, setState] = useState<{ status: 'loading' | 'success' | 'error'; data: MarketplaceResponse | null; error: string | null; revision: number; key: string }>({ status: 'loading', data: null, error: null, revision: 0, key: '' });
  const retry = useCallback(() => setState((current) => ({ ...current, revision: current.revision + 1 })), []);

  useEffect(() => {
    const controller = new AbortController();
    marketplaceService.list(params, controller.signal)
      .then((data) => setState((current) => ({ ...current, status: 'success', data, error: null, key: queryKey })))
      .catch((reason) => {
        if (reason instanceof DOMException && reason.name === 'AbortError') return;
        setState((current) => ({ ...current, status: 'error', data: null, error: reason instanceof ApiError ? reason.message : 'Unable to load eyewear.', key: queryKey }));
      });
    return () => controller.abort();
  }, [params, queryKey, state.revision]);

  return state.key === queryKey ? { ...state, retry } : { ...state, status: 'loading' as const, data: null, error: null, retry };
}
