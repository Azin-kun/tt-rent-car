import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet';
import { RefreshCw, WifiOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui';
import type { LatLng, TrackingSession } from '@/types';

/** Monas — tampilan awal sebelum ada sesi terpilih. */
const JAKARTA_CENTER: LatLng = [-6.1754, 106.8272];

/**
 * Ikon bawaan Leaflet memuat PNG lewat path relatif yang rusak setelah di-bundle.
 * Titik sendiri lebih ringan dan ikut token warna: kelasnya literal di sumber,
 * jadi Tailwind tetap membangkitkannya.
 */
function dotIcon(active: boolean): L.DivIcon {
  const size = active ? 18 : 14;
  const color = active ? 'bg-maroon-700' : 'bg-slate-500';

  return L.divIcon({
    className: '',
    html: `<span class="block size-full rounded-full ${color} ring-2 ring-white shadow-md"></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function FlyTo({ position }: { position: LatLng | null }) {
  const map = useMap();

  useEffect(() => {
    if (!position) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) map.setView(position, 14);
    else map.flyTo(position, 14, { duration: 0.8 });
  }, [position, map]);

  return null;
}

export interface TrackingMapProps {
  sessions: TrackingSession[];
  selected: TrackingSession | null;
  onSelect: (session: TrackingSession) => void;
  height: string;
}

export function TrackingMap({ sessions, selected, onSelect, height }: TrackingMapProps) {
  const { t } = useTranslation(['tracking', 'common']);
  const [tilesFailed, setTilesFailed] = useState(() => !navigator.onLine);

  useEffect(() => {
    const online = () => setTilesFailed(false);
    const offline = () => setTilesFailed(true);
    window.addEventListener('online', online);
    window.addEventListener('offline', offline);
    return () => {
      window.removeEventListener('online', online);
      window.removeEventListener('offline', offline);
    };
  }, []);

  if (tilesFailed) {
    return (
      <div
        style={{ height }}
        className="flex flex-col items-center justify-center gap-2 bg-slate-50 px-8 text-center"
      >
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-gold-100 text-gold-900">
          <WifiOff size={22} aria-hidden="true" />
        </span>
        <p className="text-h3 text-ink">{t('tracking:map.offline')}</p>
        <p className="max-w-xs text-body-sm text-muted">{t('tracking:map.offlineHint')}</p>
        <Button
          size="sm"
          variant="secondary"
          icon={RefreshCw}
          className="mt-1"
          onClick={() => setTilesFailed(!navigator.onLine)}
        >
          {t('tracking:map.retry')}
        </Button>
      </div>
    );
  }

  return (
    <div style={{ height }} role="region" aria-label={t('tracking:map.label')}>
      <MapContainer
        center={selected?.current ?? JAKARTA_CENTER}
        zoom={12}
        scrollWheelZoom
        className="size-full"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution={t('tracking:map.attribution')}
          eventHandlers={{
            tileerror: () => {
              if (!navigator.onLine) setTilesFailed(true);
            },
          }}
        />

        {selected && (
          <Polyline
            positions={selected.route}
            pathOptions={{ color: 'var(--chart-1)', weight: 4, opacity: 0.9 }}
          />
        )}

        {sessions.map((session) => (
          <Marker
            key={session.id}
            position={session.current}
            icon={dotIcon(session.id === selected?.id)}
            eventHandlers={{ click: () => onSelect(session) }}
          />
        ))}

        <FlyTo position={selected?.current ?? null} />
      </MapContainer>
    </div>
  );
}
