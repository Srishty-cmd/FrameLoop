'use client';
import { ChevronLeft, ChevronRight, ImageOff, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

export function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const [selected, setSelected] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);
  const usableImages = images.length ? images : [''];
  const imageCount = usableImages.length;
  const move = useCallback((delta: number) => setSelected((current) => (current + delta + imageCount) % imageCount), [imageCount]);

  useEffect(() => {
    if (!viewerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setViewerOpen(false);
      if (event.key === 'ArrowLeft') move(-1);
      if (event.key === 'ArrowRight') move(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move, viewerOpen]);

  const image = usableImages[selected] ?? '';
  const unavailable = !image || failed.includes(image);
  return <div onKeyDown={(event) => { if (event.key === 'ArrowLeft') move(-1); if (event.key === 'ArrowRight') move(1); }}>
    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-input">
      <span className="absolute left-4 top-4 z-10 rounded-full border border-white/10 bg-black/65 px-3 py-1 text-[0.65rem] font-medium text-body">Pre-owned</span>
      <button type="button" onClick={() => !unavailable && setViewerOpen(true)} disabled={unavailable} aria-label={`Enlarge image ${selected + 1} of ${usableImages.length}`} className="size-full disabled:cursor-default">
        {unavailable ? <ImageFallback/> : <img src={image} alt={`${title}, view ${selected + 1}`} onError={() => setFailed((current) => [...current, image])} decoding="async" fetchPriority="high" className="size-full object-contain"/>}
      </button>
      {usableImages.length > 1 && <><GalleryArrow direction="left" onClick={() => move(-1)}/><GalleryArrow direction="right" onClick={() => move(1)}/></>}
    </div>
    {images.length > 1 && <div className="mt-3 grid grid-cols-4 gap-2" aria-label="Product image gallery">{images.map((path, index) => <button key={`${path}-${index}`} type="button" onClick={() => setSelected(index)} aria-label={`Show product image ${index + 1}`} aria-current={selected === index ? 'true' : undefined} className={`aspect-[4/3] overflow-hidden rounded-xl border-2 bg-input ${selected === index ? 'border-white' : 'border-transparent hover:border-border'}`}><img src={path} alt="" loading="lazy" decoding="async" onError={() => setFailed((current) => [...current, path])} className="size-full object-contain"/></button>)}</div>}
    {viewerOpen && <div role="dialog" aria-modal="true" aria-label="Enlarged product image" className="fixed inset-0 z-[70] grid place-items-center bg-black/90 p-4"><button type="button" onClick={() => setViewerOpen(false)} autoFocus aria-label="Close image viewer" className="absolute right-5 top-5 grid size-11 place-items-center rounded-full border border-white/20 bg-black"><X size={20}/></button><img src={image} alt={`${title}, enlarged view ${selected + 1}`} className="max-h-[88vh] max-w-full rounded-xl object-contain"/>{usableImages.length > 1 && <><GalleryArrow direction="left" onClick={() => move(-1)} viewer/><GalleryArrow direction="right" onClick={() => move(1)} viewer/></>}</div>}
  </div>;
}

function ImageFallback() { return <span className="grid size-full place-items-center text-muted-foreground"><span><ImageOff className="mx-auto" size={34}/><span className="mt-2 block text-xs">Image unavailable</span></span></span>; }
function GalleryArrow({ direction, onClick, viewer = false }: { direction: 'left'|'right'; onClick: () => void; viewer?: boolean }) { const Icon = direction === 'left' ? ChevronLeft : ChevronRight; return <button type="button" onClick={(event) => { event.stopPropagation(); onClick(); }} aria-label={`${direction === 'left' ? 'Previous' : 'Next'} image`} className={`absolute top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/65 ${direction === 'left' ? 'left-3' : 'right-3'} ${viewer ? 'sm:size-12' : ''}`}><Icon size={20}/></button>; }
