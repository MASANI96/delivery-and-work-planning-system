import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { HQ_LOCATION } from '../data/mockData';
import { RouteStop } from '../types';

interface RouteMapProps {
  stops: RouteStop[];
  lineColor: string;
  focusedStopId?: string | null;
  onSelectStop?: (customerId: string) => void;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function RouteMap({
  stops,
  lineColor,
  focusedStopId,
  onSelectStop,
}: RouteMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [HQ_LOCATION.lat, HQ_LOCATION.lng],
      zoom: 11,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    markersRef.current.clear();

    const coords: L.LatLngExpression[] = [[HQ_LOCATION.lat, HQ_LOCATION.lng]];

    // HQ marker (custom DivIcon so no external PNG icon dependency)
    const hqIcon = L.divIcon({
      className: 'custom-route-marker',
      html: `<div style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:10px;background:#1A2822;color:#ffffff;font-weight:700;font-size:12px;border:3px solid #ffffff;box-shadow:0 3px 10px rgba(0,0,0,0.28);">本社</div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });

    L.marker([HQ_LOCATION.lat, HQ_LOCATION.lng], { icon: hqIcon })
      .bindPopup(
        `<div style="min-width:170px;">
          <div style="font-weight:700;color:#1A2822;font-size:14px;">${escapeHtml(HQ_LOCATION.name)}</div>
          <div style="color:#54645C;font-size:12px;margin-top:4px;">${escapeHtml(HQ_LOCATION.address)}</div>
          <div style="color:#1F6B4A;font-size:12px;margin-top:6px;font-weight:700;">出発・帰社拠点</div>
        </div>`,
      )
      .addTo(group);

    stops.forEach((stop) => {
      const hasWarning = stop.warnings.length > 0;
      const pinBg = hasWarning ? '#B45309' : lineColor;
      const pos: L.LatLngExpression = [stop.customer.lat, stop.customer.lng];
      coords.push(pos);

      const stopIcon = L.divIcon({
        className: 'custom-route-marker',
        html: `<div style="display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:9999px;background:${pinBg};color:#ffffff;font-weight:700;font-size:14px;border:3px solid #ffffff;box-shadow:0 3px 10px rgba(0,0,0,0.28);">${stop.order}</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      const plantSummary = [
        stop.customer.plants.l > 0 ? `L:${stop.customer.plants.l}` : '',
        stop.customer.plants.m > 0 ? `M:${stop.customer.plants.m}` : '',
        stop.customer.plants.s > 0 ? `S:${stop.customer.plants.s}` : '',
        stop.customer.plants.other > 0 ? `他:${stop.customer.plants.other}` : '',
      ]
        .filter(Boolean)
        .join(' / ');

      const marker = L.marker(pos, { icon: stopIcon })
        .bindPopup(
          `<div style="min-width:210px;">
            <div style="font-size:12px;font-weight:700;color:${pinBg};">${stop.order}番目（${escapeHtml(stop.workStartTime)}〜${escapeHtml(stop.workEndTime)}）</div>
            <div style="font-weight:700;color:#1A2822;font-size:14px;margin-top:2px;">${escapeHtml(stop.customer.name)}</div>
            <div style="color:#54645C;font-size:12px;margin-top:4px;">${escapeHtml(stop.customer.address)}</div>
            <div style="color:#304039;font-size:12px;margin-top:6px;">鉢数：${escapeHtml(plantSummary)}（目安 ${stop.workMinutes}分）</div>
            <div style="color:#1F6B4A;font-size:12px;margin-top:4px;">理由：${escapeHtml(stop.reasonShort)}</div>
            ${
              hasWarning
                ? `<div style="color:#B45309;font-size:12px;font-weight:700;margin-top:4px;">注意：${escapeHtml(stop.warnings.join(' / '))}</div>`
                : ''
            }
          </div>`,
        )
        .on('click', () => {
          onSelectStop?.(stop.customer.id);
        })
        .addTo(group);

      markersRef.current.set(stop.customer.id, marker);
    });

    if (stops.length > 0) {
      coords.push([HQ_LOCATION.lat, HQ_LOCATION.lng]);
      L.polyline(coords, {
        color: lineColor,
        weight: 4,
        opacity: 0.85,
        dashArray: '8 6',
      }).addTo(group);
    }

    const bounds = L.latLngBounds(coords);
    map.fitBounds(bounds, { padding: [46, 46], maxZoom: 13 });
  }, [stops, lineColor, onSelectStop]);

  useEffect(() => {
    if (!focusedStopId || !mapRef.current) return;
    const marker = markersRef.current.get(focusedStopId);
    if (marker) {
      marker.openPopup();
    }
  }, [focusedStopId]);

  return (
    <div className="relative h-full min-h-[420px] w-full rounded-xl overflow-hidden border border-[#D4DDD8] bg-[#EBF0ED]">
      <div ref={containerRef} className="h-full w-full min-h-[420px]" />
      <div className="pointer-events-none absolute bottom-3 left-3 z-[20] rounded-lg bg-white/95 border border-[#D4DDD8] px-3 py-2 text-[12px] text-[#33443C] shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <span>
            <strong className="text-[#1A2822]">本社</strong>：柏出発・帰社
          </span>
          <span className="text-[#C7D0CB]">·</span>
          <span>
            <strong style={{ color: lineColor }}>丸番号</strong>：訪問順
          </span>
          <span className="text-[#C7D0CB]">·</span>
          <span className="text-[#B45309]">橙丸：時間/曜日注意</span>
        </div>
      </div>
    </div>
  );
}
