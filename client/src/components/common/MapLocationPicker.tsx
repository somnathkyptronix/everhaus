import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { MapPin, Search } from 'lucide-react';

interface MapLocationPickerProps {
  lat: number;
  lng: number;
  onChange: (coords: { lat: number; lng: number }) => void;
}

export const MapLocationPicker: React.FC<MapLocationPickerProps> = ({
  lat,
  lng,
  onChange,
}) => {
  const mapElRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;

    const tileUrl =
      import.meta.env.VITE_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const attribution =
      import.meta.env.VITE_MAP_ATTRIBUTION || '© OpenStreetMap contributors';

    const map = L.map(mapElRef.current, {
      center: [lat, lng],
      zoom: 6,
      scrollWheelZoom: false,
    });

    L.tileLayer(tileUrl, { attribution, maxZoom: 19 }).addTo(map);

    const marker = L.circleMarker([lat, lng], {
      radius: 9,
      color: '#182820',
      weight: 3,
      fillColor: '#C1AD91',
      fillOpacity: 0.9,
    }).addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      const next = {
        lat: Number(e.latlng.lat.toFixed(5)),
        lng: Number(e.latlng.lng.toFixed(5)),
      };
      marker.setLatLng([next.lat, next.lng]);
      onChange(next);
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (markerRef.current && mapRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    }
  }, [lat, lng]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
          searchQuery
        )}`
      );
      const data = (await res.json()) as { lat: string; lon: string }[];
      if (data[0]) {
        const next = {
          lat: Number(Number(data[0].lat).toFixed(5)),
          lng: Number(Number(data[0].lon).toFixed(5)),
        };
        mapRef.current?.setView([next.lat, next.lng], 13);
        markerRef.current?.setLatLng([next.lat, next.lng]);
        onChange(next);
      }
    } catch {
      // Allow manual clicking/entry if geocoding is offline
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="border border-charcoal/15 bg-pure">
      <div className="p-3 border-b border-charcoal/12 bg-ivory/60 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-forest font-medium">
          <MapPin className="w-4 h-4 text-oak" />
          <span>Click map to pin site coordinates</span>
        </div>

        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearch();
              }
            }}
            placeholder="Search town or postcode..."
            className="flex-1 bg-pure border border-charcoal/20 px-3 py-1.5 text-xs focus:outline-none focus:border-forest"
          />
          <button
            type="button"
            onClick={handleSearch}
            disabled={searching}
            className="px-3 py-1.5 bg-forest text-ivory text-xs inline-flex items-center gap-1 hover:bg-oak hover:text-forest transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{searching ? '...' : 'Locate'}</span>
          </button>
        </div>
      </div>

      <div ref={mapElRef} className="h-[290px] w-full z-10" />

      <div className="px-4 py-2.5 bg-ivory/40 border-t border-charcoal/12 flex flex-wrap items-center justify-between text-xs text-charcoal/75">
        <span>
          Selected Coordinates: <strong className="font-mono">{lat}, {lng}</strong>
        </span>
        <span>OpenStreetMap interactive coordinate selector</span>
      </div>
    </div>
  );
};
