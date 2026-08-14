import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  /** Tinggi snap dalam % viewport, urut dari kecil ke besar. */
  snapPoints?: number[];
  /** Kendalikan snap dari luar (dipakai layar Tracking). Kosongkan untuk mode mandiri. */
  snapIndex?: number;
  onSnapChange?: (index: number) => void;
  footer?: ReactNode;
  /**
   * `false` = panel menempel, bukan dialog: tanpa latar gelap, tanpa kunci scroll,
   * tanpa rebut fokus, dan Esc tidak menutup. Dipakai layar Tracking supaya peta
   * di belakangnya tetap bisa digeser dan di-zoom.
   */
  modal?: boolean;
  /** Jarak dari bawah layar, mis. supaya panel menempel duduk di atas bottom nav. */
  bottomOffset?: string;
  children: ReactNode;
}

/** Bottom sheet dengan tarik-untuk-snap. Turun di bawah setengah snap terkecil = tutup. */
export function Sheet({
  open,
  onClose,
  title,
  snapPoints = [90],
  snapIndex,
  onSnapChange,
  footer,
  modal = true,
  bottomOffset,
  children,
}: SheetProps) {
  const { t } = useTranslation();
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const dragStartRef = useRef(0);
  const dragYRef = useRef(0);

  const [innerSnap, setInnerSnap] = useState(snapPoints.length - 1);
  const [dragY, setDragY] = useState(0);

  const activeSnap = snapIndex ?? innerSnap;
  const setSnap = useCallback(
    (index: number) => {
      setInnerSnap(index);
      onSnapChange?.(index);
    },
    [onSnapChange],
  );

  useEffect(() => {
    if (!open || !modal) return;

    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();

    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflow;
      restoreFocusRef.current?.focus();
    };
  }, [open, modal, onClose]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = event.clientY;
    dragYRef.current = 0;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    // Ref jadi sumber kebenaran; state hanya untuk menggambar posisi seret.
    dragYRef.current = event.clientY - dragStartRef.current;
    setDragY(dragYRef.current);
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.releasePointerCapture(event.pointerId);

    // Jangan baca `dragY` di sini: pada seret cepat, down/move/up terjadi dalam
    // satu batch React sehingga state-nya masih 0 dan snap tidak pernah berubah.
    const distance = dragYRef.current;
    if (distance === 0) return;

    const targetVh = snapPoints[activeSnap] - (distance / window.innerHeight) * 100;
    dragYRef.current = 0;
    setDragY(0);

    if (targetVh < snapPoints[0] / 2) {
      onClose();
      return;
    }

    const nearest = snapPoints.reduce(
      (best, point, index) =>
        Math.abs(point - targetVh) < Math.abs(snapPoints[best] - targetVh) ? index : best,
      0,
    );
    setSnap(nearest);
  };

  if (!open) return null;

  return (
    <div className={cn('fixed inset-0 z-50', !modal && 'pointer-events-none')}>
      {modal && (
        <button
          type="button"
          aria-label={t('action.cancel')}
          onClick={onClose}
          className="absolute inset-0 bg-graphite-950/40"
        />
      )}

      <div
        ref={panelRef}
        role={modal ? 'dialog' : 'group'}
        aria-modal={modal || undefined}
        aria-label={typeof title === 'string' ? title : undefined}
        tabIndex={modal ? -1 : undefined}
        style={{
          height: `${snapPoints[activeSnap]}dvh`,
          bottom: bottomOffset,
          transform: dragY ? `translateY(${Math.max(0, dragY)}px)` : undefined,
        }}
        className={cn(
          'safe-b pointer-events-auto absolute inset-x-0 bottom-0 flex flex-col overflow-hidden',
          'rounded-t-xl bg-surface shadow-sheet outline-none',
          !dragY && 'transition-[height] duration-200',
        )}
      >
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="flex shrink-0 cursor-grab touch-none justify-center py-3 active:cursor-grabbing"
        >
          <span className="h-1 w-10 rounded-full bg-slate-300" aria-hidden="true" />
        </div>

        {title && (
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 pb-3">
            <h2 className="truncate text-h2 text-ink">{title}</h2>
            {/* Panel menempel tidak punya "tutup" — hanya berpindah posisi snap. */}
            {modal && (
              <button
                type="button"
                onClick={onClose}
                aria-label={t('action.cancel')}
                className="tap -mr-2 inline-flex items-center justify-center rounded-md text-muted hover:bg-gold-50"
              >
                <X size={19} aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>

        {footer && <div className="shrink-0 border-t border-border p-4">{footer}</div>}
      </div>
    </div>
  );
}
