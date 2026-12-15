'use client';
import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '@/lib/api';
import { marketplaceService } from '@/services/marketplace.service';
import type { MarketplaceListingDetail } from '@/types/marketplace.types';

type ProductState =
  | { status: 'loading'; item: null; message: null }
  | { status: 'success'; item: MarketplaceListingDetail; message: null }
  | { status: 'not-found' | 'error'; item: null; message: string };

export function useProductDetails(id: string) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState<ProductState>({ status: 'loading', item: null, message: null });
  const retry = useCallback(() => { setState({ status: 'loading', item: null, message: null }); setRevision((value) => value + 1); }, []);

  useEffect(() => {
    const controller = new AbortController();
    marketplaceService.detail(id, controller.signal)
      .then((item) => setState({ status: 'success', item, message: null }))
      .catch((reason) => {
        if (reason instanceof DOMException && reason.name === 'AbortError') return;
        if (reason instanceof ApiError && (reason.status === 404 || reason.status === 400)) {
          setState({ status: 'not-found', item: null, message: 'This listing is unavailable, reserved, removed, or the link is invalid.' });
          return;
        }
        setState({ status: 'error', item: null, message: reason instanceof ApiError ? reason.message : 'Unable to load this listing.' });
      });
    return () => controller.abort();
  }, [id, revision]);

  return { ...state, retry };
}
