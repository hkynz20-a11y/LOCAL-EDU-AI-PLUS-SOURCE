import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  BookOpen,
  Compass,
  ExternalLink,
  FileText,
  Layers,
  MapPin,
  Maximize2,
  Satellite,
  X,
  ZoomIn,
} from 'lucide-react';
import { getTopicGrade } from '../data/curriculum';
import type { DigitalMaterial, GradeLevel, Landmark, Topic } from '../types/edu';
import { GRADE_LABELS, TOPIC_LABELS_SHORT } from '../utils/api';

interface DiscoveryAndArchiveProps {
  landmarks: Landmark[];
  materials: DigitalMaterial[];
  topics: Topic[];
  pdfUrl: string;
  onJumpToTopic: (topicId: number) => void;
}

type MapBaseMode = 'street' | 'satellite' | 'vector';

const CATEGORY_LABELS: Record<Landmark['category'], string> = {
  di_tich: 'Di tích lịch sử',
  danh_thang: 'Danh thắng thiên nhiên',
  van_hoa: 'Di sản văn hoá',
  hien_dai: 'Biểu tượng hiện đại',
};

const MATERIAL_TYPE_LABELS: Record<DigitalMaterial['type'], string> = {
  pdf: 'Tài liệu PDF gốc',
  historical: 'Tư liệu lịch sử',
  image: 'Hình ảnh',
  literary: 'Tư liệu văn học',
  art: 'Nghệ thuật Tuồng',
  policy: 'Chính sách – Văn bản',
  diagram: 'Sơ đồ – Quy hoạch',
  map: 'Bản đồ số',
  video: 'Video bài giảng',
};

// Geographic projection bounds for built-in Da Nang - Hoi An - My Son fallback SVG map
const GEO_BOUNDS = {
  minLat: 15.72,
  maxLat: 16.16,
  minLng: 107.94,
  maxLng: 108.42,
};

function projectToSvg(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng - GEO_BOUNDS.minLng) / (GEO_BOUNDS.maxLng - GEO_BOUNDS.minLng)) * 760 + 20;
  const y = ((GEO_BOUNDS.maxLat - lat) / (GEO_BOUNDS.maxLat - GEO_BOUNDS.minLat)) * 420 + 20;
  return { x, y };
}

const SVG_CALLOUT_OFFSETS: Record<string, { dx: number; dy: number; shortName?: string }> = {
  'LM-01': { dx: -102, dy: -28 },
  'LM-02': { dx: -52, dy: 56 },
  'LM-03': { dx: 96, dy: -34, shortName: 'Sông Hàn' },
  'LM-04': { dx: 98, dy: 6 },
  'LM-05': { dx: 82, dy: 16 },
  'LM-06': { dx: 0, dy: 24 },
  'LM-07': { dx: -112, dy: 16, shortName: 'Bảo tàng Chăm' },
  'LM-08': { dx: -14, dy: 24 },
  'LM-09': { dx: 0, dy: -24 },
};

function BuiltInDanangSvgMap({
  landmarks,
  selectedId,
  onSelect,
}: {
  landmarks: Landmark[];
  selectedId: string;
  onSelect: (lm: Landmark) => void;
}) {
  return (
    <div className="relative h-[400px] sm:h-[440px] w-full bg-blue-50 select-none overflow-hidden">
      <svg
        viewBox="0 0 800 460"
        className="h-full w-full"
        role="img"
        aria-label="Bản đồ địa lý số Đà Nẵng – Hội An – Mỹ Sơn với 9 địa danh"
      >
        <defs>
          <linearGradient id="oceanGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#7dd3fc" />
          </linearGradient>
          <linearGradient id="landGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="60%" stopColor="#ecfdf5" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </linearGradient>
        </defs>

        {/* Ocean / East Sea */}
        <rect x="0" y="0" width="800" height="460" fill="url(#oceanGrad)" />

        {/* Mainland Da Nang & Quang Nam coastline */}
        <path
          d="M 0,0 L 420,0 C 445,45 480,68 535,62 C 575,58 605,78 590,104 C 572,118 538,112 505,115 C 488,125 496,158 518,195 C 546,245 612,300 695,380 L 760,460 L 0,460 Z"
          fill="url(#landGrad)"
          stroke="#94a3b8"
          strokeWidth="1.5"
        />

        {/* Ba Na – Truong Son mountain shading on the west */}
        <path
          d="M 0,60 Q 130,110 185,220 T 260,460 L 0,460 Z"
          fill="#bbf7d0"
          opacity="0.45"
        />

        {/* Cu Lao Cham island */}
        <ellipse cx="730" cy="308" rx="18" ry="11" fill="#d1fae5" stroke="#64748b" strokeWidth="1" />
        <text x="730" y="330" textAnchor="middle" fontSize="10" fill="#0369a1" fontWeight="600">
          Cù Lao Chàm
        </text>

        {/* Han River */}
        <path
          d="M 476,105 C 474,142 478,175 470,225 C 464,258 452,290 440,320"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="7"
          strokeLinecap="round"
        />
        {/* Thu Bon / Co Co River to Hoi An */}
        <path
          d="M 320,395 C 410,365 510,335 645,305 C 675,298 692,308 708,325"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Geographic labels positioned away from callout badges */}
        <text x="480" y="28" fontSize="11.5" fill="#0369a1" fontWeight="700">
          Vịnh Đà Nẵng
        </text>
        <text x="615" y="88" fontSize="11" fill="#0f766e" fontWeight="700">
          Bán đảo Sơn Trà
        </text>
        <text x="695" y="218" fontSize="12" fill="#0284c7" fontWeight="600">
          Biển Đông
        </text>
        <text x="40" y="108" fontSize="11" fill="#15803d" fontWeight="600">
          Vùng núi Bà Nà – Hoà Vang
        </text>

        {/* Heritage corridor polyline */}
        <polyline
          points={landmarks
            .map((l) => {
              const p = projectToSvg(l.lat, l.lng);
              return `${p.x},${p.y}`;
            })
            .join(' ')}
          fill="none"
          stroke="#0284c7"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          opacity="0.4"
        />

        {/* Landmark geographic anchor dots + non-overlapping numbered callouts */}
        {landmarks.map((lm, idx) => {
          const { x, y } = projectToSvg(lm.lat, lm.lng);
          const isSelected = lm.id === selectedId;
          const offset = SVG_CALLOUT_OFFSETS[lm.id] ?? { dx: 0, dy: 24 };
          const isDowntownCluster = ['LM-01', 'LM-02', 'LM-03', 'LM-04', 'LM-05', 'LM-07'].includes(
            lm.id
          );
          const displayLabel = offset.shortName ?? lm.name;

          return (
            <g
              key={lm.id}
              transform={`translate(${x}, ${y})`}
              onClick={() => onSelect(lm)}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={`${idx + 1}. ${lm.name}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(lm);
                }
              }}
            >
              {isDowntownCluster ? (
                <>
                  {/* Hairline leader from exact coordinate to non-overlapping pill */}
                  <line
                    x1="0"
                    y1="0"
                    x2={offset.dx}
                    y2={offset.dy}
                    stroke={isSelected ? '#0f2847' : '#1d4ed8'}
                    strokeWidth={isSelected ? '1.8' : '1.1'}
                    opacity="0.8"
                  />
                  {/* True coordinate anchor dot */}
                  <circle
                    r={isSelected ? 5.5 : 4}
                    fill={isSelected ? '#0f2847' : '#1d4ed8'}
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  {/* Numbered pill callout */}
                  <g transform={`translate(${offset.dx}, ${offset.dy})`}>
                    <rect
                      x="-58"
                      y="-11"
                      width="116"
                      height="22"
                      rx="11"
                      fill={isSelected ? '#0f172a' : '#ffffff'}
                      stroke={isSelected ? '#0f2847' : '#1d4ed8'}
                      strokeWidth={isSelected ? '1.5' : '1'}
                    />
                    <circle
                      cx="-45"
                      cy="0"
                      r="8"
                      fill={isSelected ? '#0284c7' : '#0369a1'}
                    />
                    <text
                      x="-45"
                      y="3.5"
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      {idx + 1}
                    </text>
                    <text
                      x="-32"
                      y="3.5"
                      textAnchor="start"
                      fontSize="9.5"
                      fontWeight="700"
                      fill={isSelected ? '#ffffff' : '#0f172a'}
                    >
                      {displayLabel.length > 15 ? `${displayLabel.slice(0, 14)}…` : displayLabel}
                    </text>
                  </g>
                </>
              ) : (
                <>
                  {isSelected && <circle r="20" fill="#0284c7" opacity="0.22" />}
                  <circle
                    r={isSelected ? 14 : 11}
                    fill={isSelected ? '#0f2847' : '#1d4ed8'}
                    stroke="#ffffff"
                    strokeWidth="2.5"
                  />
                  <text
                    y="4"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="#ffffff"
                  >
                    {idx + 1}
                  </text>
                  <g transform={`translate(${offset.dx}, ${offset.dy})`}>
                    <rect
                      x="-58"
                      y="-10"
                      width="116"
                      height="18"
                      rx="4"
                      fill={isSelected ? '#0f172a' : '#ffffff'}
                      fillOpacity="0.95"
                      stroke={isSelected ? '#0f172a' : '#bae6fd'}
                      strokeWidth="1"
                    />
                    <text
                      y="2.5"
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill={isSelected ? '#ffffff' : '#0f172a'}
                    >
                      {displayLabel}
                    </text>
                  </g>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function ArchiveCustomGraphic({ material }: { material: DigitalMaterial }) {
  if (material.id === 'MAT-00') {
    return (
      <div className="h-44 w-full bg-gradient-to-br from-[#0f2847] via-[#13315c] to-[#1d4ed8] p-5 flex flex-col justify-between text-white">
        <div className="text-[11px] font-semibold text-blue-200">
          SỞ GIÁO DỤC VÀ ĐÀO TẠO TP ĐÀ NẴNG
        </div>
        <div>
          <p className="font-display text-lg font-extrabold leading-snug">
            Tài liệu Giáo dục địa phương Lớp 11
          </p>
          <p className="text-xs text-blue-100 mt-1">
            6 Chủ đề chính thức · Toàn văn 70 trang PDF
          </p>
        </div>
        <div className="text-[11px] font-mono-data text-blue-200">
          Trường THPT Bắc Trà My · Năm học 2025–2026
        </div>
      </div>
    );
  }

  if (material.id === 'MAT-05') {
    return (
      <div className="h-44 w-full bg-slate-100 p-4 flex items-center justify-center">
        <svg viewBox="0 0 320 130" className="h-full w-full max-w-[300px]" aria-hidden="true">
          <rect x="8" y="10" width="304" height="32" rx="6" fill="#0369a1" />
          <text x="160" y="30" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#ffffff">
            CHÍNH SÁCH AN SINH XÃ HỘI ĐÀ NẴNG
          </text>
          <rect x="8" y="52" width="94" height="66" rx="6" fill="#ffffff" stroke="#7dd3fc" />
          <text x="55" y="79" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0369a1">
            5 KHÔNG
          </text>
          <text x="55" y="99" textAnchor="middle" fontSize="9.5" fill="#475569">
            Đói · Mù chữ · Lang thang...
          </text>
          <rect x="113" y="52" width="94" height="66" rx="6" fill="#ffffff" stroke="#7dd3fc" />
          <text x="160" y="79" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0284c7">
            3 CÓ
          </text>
          <text x="160" y="99" textAnchor="middle" fontSize="9.5" fill="#475569">
            Nhà ở · Việc làm · Văn minh
          </text>
          <rect x="218" y="52" width="94" height="66" rx="6" fill="#ffffff" stroke="#7dd3fc" />
          <text x="265" y="79" textAnchor="middle" fontSize="15" fontWeight="800" fill="#059669">
            4 AN
          </text>
          <text x="265" y="99" textAnchor="middle" fontSize="9.5" fill="#475569">
            ANTT · ATGT · ATTP · ASXH
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className="h-44 w-full bg-slate-100 p-4 flex items-center justify-center">
      <svg viewBox="0 0 320 130" className="h-full w-full max-w-[300px]" aria-hidden="true">
        <path
          d="M 18,16 L 190,16 Q 230,36 220,58 Q 195,70 212,116 L 18,116 Z"
          fill="#ffffff"
          stroke="#bae6fd"
          strokeWidth="1.5"
        />
        <line x1="65" y1="45" x2="175" y2="38" stroke="#0284c7" strokeDasharray="3 3" strokeWidth="1.5" />
        <line x1="175" y1="38" x2="195" y2="75" stroke="#0284c7" strokeDasharray="3 3" strokeWidth="1.5" />
        <line x1="195" y1="75" x2="150" y2="102" stroke="#0284c7" strokeDasharray="3 3" strokeWidth="1.5" />
        <circle cx="65" cy="45" r="5" fill="#0369a1" />
        <circle cx="175" cy="38" r="5" fill="#0369a1" />
        <circle cx="195" cy="75" r="5" fill="#0369a1" />
        <circle cx="150" cy="102" r="5" fill="#0369a1" />
        <text x="65" y="34" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f172a">
          Bà Nà
        </text>
        <text x="175" y="28" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f172a">
          Sông Hàn – Điện Hải
        </text>
        <text x="260" y="55" fontSize="10" fontWeight="700" fill="#0369a1">
          9 Địa danh
        </text>
        <text x="260" y="72" fontSize="9.5" fill="#475569">
          Hội An · Mỹ Sơn
        </text>
      </svg>
    </div>
  );
}

export function DiscoveryAndArchive({
  landmarks,
  materials,
  topics,
  pdfUrl,
  onJumpToTopic,
}: DiscoveryAndArchiveProps) {
  const [tab, setTab] = useState<'map' | 'archive'>('map');
  const [mapMode, setMapMode] = useState<MapBaseMode>('street');
  const [tileNotice, setTileNotice] = useState<string | null>(null);
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string>(
    landmarks[0]?.id ?? 'LM-01'
  );
  const [archiveGrade, setArchiveGrade] = useState<GradeLevel | 'all'>('all');
  const [archiveTopic, setArchiveTopic] = useState<number | 'all'>('all');
  const [archiveType, setArchiveType] = useState<DigitalMaterial['type'] | 'all'>('all');
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    title: string;
    caption?: string;
  } | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());

  const selectedLandmark = useMemo(
    () => landmarks.find((l) => l.id === selectedLandmarkId) ?? landmarks[0],
    [landmarks, selectedLandmarkId]
  );

  const visibleArchiveTopics = useMemo(
    () =>
      archiveGrade === 'all'
        ? topics
        : topics.filter((t) => (t.grade ?? getTopicGrade(t.id)) === archiveGrade),
    [topics, archiveGrade]
  );

  const filteredMaterials = useMemo(() => {
    return materials.filter((m) => {
      const mGrade = m.grade ?? getTopicGrade(m.topicId);
      if (archiveGrade !== 'all' && mGrade !== archiveGrade) return false;
      if (archiveTopic !== 'all' && m.topicId !== archiveTopic) return false;
      if (archiveType !== 'all' && m.type !== archiveType) return false;
      return true;
    });
  }, [materials, archiveGrade, archiveTopic, archiveType]);

  // Initialize Leaflet Map whenever tab === 'map' and mapMode !== 'vector'
  useEffect(() => {
    if (tab !== 'map' || mapMode === 'vector' || !mapContainerRef.current || landmarks.length === 0) {
      return;
    }

    const container = mapContainerRef.current;
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }
    markersRef.current.clear();

    const map = L.map(container, {
      center: [15.98, 108.18],
      zoom: 10,
      scrollWheelZoom: false,
      zoomControl: true,
    });
    mapInstanceRef.current = map;

    const osmUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
    const esriStreetUrl =
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';
    const esriSatUrl =
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    const esriLabelsUrl =
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';

    let tileErrorCount = 0;
    let activeLayer: L.TileLayer;

    if (mapMode === 'satellite') {
      setTileNotice(null);
      activeLayer = L.tileLayer(esriSatUrl, {
        attribution: '&copy; Esri World Imagery',
        maxZoom: 18,
      }).addTo(map);
      L.tileLayer(esriLabelsUrl, { maxZoom: 18 }).addTo(map);
    } else {
      setTileNotice(null);
      activeLayer = L.tileLayer(osmUrl, {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);
    }

    activeLayer.on('tileerror', () => {
      tileErrorCount += 1;
      if (tileErrorCount === 4 && mapMode === 'street') {
        // Fallback to Esri World Street Map once
        map.removeLayer(activeLayer);
        const esriFallback = L.tileLayer(esriStreetUrl, {
          attribution: '&copy; Esri World Street Map',
          maxZoom: 18,
        }).addTo(map);
        let esriErrors = 0;
        esriFallback.on('tileerror', () => {
          esriErrors += 1;
          if (esriErrors >= 4) {
            setTileNotice('Mạng hiện tại hạn chế tải ô bản đồ trực tuyến, đã chuyển sang Bản đồ số Đà Nẵng tích hợp.');
            setMapMode('vector');
          }
        });
      } else if (tileErrorCount >= 6 && mapMode === 'satellite') {
        setTileNotice('Không thể tải lớp ảnh vệ tinh, đã chuyển sang Bản đồ số Đà Nẵng tích hợp.');
        setMapMode('vector');
      }
    });

    // Add markers
    const latLngs: L.LatLngExpression[] = [];
    landmarks.forEach((lm, idx) => {
      latLngs.push([lm.lat, lm.lng]);
      const isSelected = lm.id === selectedLandmarkId;
      const markerIcon = L.divIcon({
        className: 'custom-danang-pin',
        html: `<div style="width:${isSelected ? 32 : 28}px;height:${isSelected ? 32 : 28}px;border-radius:9999px;background:${isSelected ? '#0f2847' : '#1d4ed8'};color:#fff;border:2.5px solid #fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;box-shadow:0 3px 8px rgba(15,23,42,0.35);">${idx + 1}</div>`,
        iconSize: [isSelected ? 32 : 28, isSelected ? 32 : 28],
        iconAnchor: [isSelected ? 16 : 14, isSelected ? 16 : 14],
      });

      const marker = L.marker([lm.lat, lm.lng], { icon: markerIcon }).addTo(map);
      marker.bindTooltip(`${idx + 1}. ${lm.name}`, { direction: 'top', offset: [0, -10] });
      marker.on('click', () => {
        setSelectedLandmarkId(lm.id);
      });
      markersRef.current.set(lm.id, marker);
    });

    if (latLngs.length > 0) {
      map.fitBounds(L.latLngBounds(latLngs), { padding: [36, 36], maxZoom: 12 });
    }

    // Guarantee container dimensions are computed cleanly after layout/tab transitions
    const rafId = requestAnimationFrame(() => map.invalidateSize());
    const timerId = window.setTimeout(() => map.invalidateSize(), 200);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            map.invalidateSize();
          })
        : null;
    resizeObserver?.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      resizeObserver?.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      markersRef.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, mapMode, landmarks]);

  // Update active pin styling smoothly without re-creating the map
  useEffect(() => {
    landmarks.forEach((lm, idx) => {
      const marker = markersRef.current.get(lm.id);
      if (!marker) return;
      const isSelected = lm.id === selectedLandmarkId;
      marker.setIcon(
        L.divIcon({
          className: 'custom-danang-pin',
          html: `<div style="width:${isSelected ? 32 : 28}px;height:${isSelected ? 32 : 28}px;border-radius:9999px;background:${isSelected ? '#0f2847' : '#1d4ed8'};color:#fff;border:2.5px solid #fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;box-shadow:0 3px 8px rgba(15,23,42,0.35);">${idx + 1}</div>`,
          iconSize: [isSelected ? 32 : 28, isSelected ? 32 : 28],
          iconAnchor: [isSelected ? 16 : 14, isSelected ? 16 : 14],
        })
      );
      if (isSelected) {
        marker.setZIndexOffset(500);
      } else {
        marker.setZIndexOffset(0);
      }
    });
  }, [selectedLandmarkId, landmarks]);

  const handleSelectLandmark = (lm: Landmark) => {
    setSelectedLandmarkId(lm.id);
    if (mapInstanceRef.current && mapMode !== 'vector') {
      mapInstanceRef.current.setView([lm.lat, lm.lng], 14, { animate: true });
    }
  };

  const handleFitAllBounds = () => {
    if (!mapInstanceRef.current || landmarks.length === 0) return;
    const bounds = L.latLngBounds(landmarks.map((l) => [l.lat, l.lng] as L.LatLngExpression));
    mapInstanceRef.current.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 });
  };

  const handleFocusDowntown = () => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.setView([16.068, 108.232], 13, { animate: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <div className="edu-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Bản đồ khám phá Đà Nẵng & Kho tư liệu số
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Kết nối {landmarks.length} địa danh lịch sử – văn hoá tiêu biểu và tư liệu ảnh chuẩn xác theo chương trình THPT (Lớp 10, 11 và 12).
          </p>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTab('map')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'map' ? 'bg-white text-[#0f2847] shadow-sm' : 'text-slate-600'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>Bản đồ khám phá (9 địa danh)</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('archive')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'archive' ? 'bg-white text-[#0f2847] shadow-sm' : 'text-slate-600'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Kho tư liệu số</span>
          </button>
        </div>
      </div>

      {tab === 'map' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Map Canvas + Controls + 9 Landmark Selector Grid */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              {/* Map Layer & Zoom Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3.5 py-2.5">
                <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setMapMode('street')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      mapMode === 'street' ? 'bg-[#0f2847] text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Bản đồ phố</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapMode('satellite')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      mapMode === 'satellite' ? 'bg-[#0f2847] text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Satellite className="h-3.5 w-3.5" />
                    <span>Vệ tinh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapMode('vector')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      mapMode === 'vector' ? 'bg-[#0f2847] text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>Bản đồ số Đà Nẵng</span>
                  </button>
                </div>

                {mapMode !== 'vector' && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleFitAllBounds}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0f2847] hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Toàn cảnh (9 điểm)</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleFocusDowntown}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0f2847] hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                      <span>Trung tâm Sông Hàn</span>
                    </button>
                  </div>
                )}
              </div>

              {tileNotice && (
                <div className="bg-[#fefce8] border-b border-amber-200 px-3.5 py-2 text-xs text-amber-900">
                  {tileNotice}
                </div>
              )}

              {mapMode === 'vector' ? (
                <BuiltInDanangSvgMap
                  landmarks={landmarks}
                  selectedId={selectedLandmarkId}
                  onSelect={handleSelectLandmark}
                />
              ) : (
                <div
                  ref={mapContainerRef}
                  data-testid="danang-leaflet-map"
                  className="h-[400px] sm:h-[440px] w-full z-10 bg-blue-50"
                />
              )}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {landmarks.map((lm, idx) => {
                const active = selectedLandmark?.id === lm.id;
                return (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => handleSelectLandmark(lm)}
                    className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0f2847] bg-[#0f2847] text-white'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-[#1d4ed8]'
                    }`}
                  >
                    <p className={`text-[11px] font-semibold ${active ? 'text-blue-100' : 'text-[#1d4ed8]'}`}>
                      {idx + 1}. {CATEGORY_LABELS[lm.category]}
                    </p>
                    <p className="font-display text-sm font-bold mt-0.5">{lm.name}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detail Panel */}
          <div className="lg:col-span-5">
            {selectedLandmark && (
              <article className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                {selectedLandmark.imageUrl && !imgErrors[selectedLandmark.id] ? (
                  <div className="relative group">
                    <img
                      src={selectedLandmark.imageUrl}
                      alt={selectedLandmark.imageCaption || selectedLandmark.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setImgErrors((prev) => ({
                          ...prev,
                          [selectedLandmark.id]: true,
                        }))
                      }
                      className="h-60 w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-3.5 pt-8 flex items-end justify-between gap-2">
                      <p className="text-xs leading-snug text-white/95 line-clamp-2">
                        {selectedLandmark.imageCaption || selectedLandmark.name}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxImage({
                            src: selectedLandmark.imageUrl!,
                            title: selectedLandmark.name,
                            caption: selectedLandmark.imageCaption,
                          })
                        }
                        aria-label={`Xem ảnh lớn ${selectedLandmark.name}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-900 hover:bg-white shrink-0 cursor-pointer"
                      >
                        <Maximize2 className="h-3 w-3" />
                        <span>Phóng to</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="h-44 w-full bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50 flex items-center justify-center p-6 text-center">
                    <div>
                      <MapPin className="mx-auto h-8 w-8 text-[#1d4ed8] mb-2" />
                      <p className="font-display text-base font-bold text-[#0f2847]">
                        {selectedLandmark.name}
                      </p>
                    </div>
                  </div>
                )}

                <div className="p-6 space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-[#1d4ed8]">
                      {CATEGORY_LABELS[selectedLandmark.category]} · {selectedLandmark.location}
                    </p>
                    <h2 className="font-display text-xl font-bold text-slate-900 mt-1">
                      {selectedLandmark.name}
                    </h2>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-700">
                    {selectedLandmark.intro}
                  </p>

                  <div className="space-y-2.5 text-xs sm:text-sm text-slate-700 border-t border-slate-100 pt-3">
                    <div>
                      <strong className="text-slate-900">Giá trị lịch sử: </strong>
                      <span>{selectedLandmark.historicalValue}</span>
                    </div>
                    <div>
                      <strong className="text-slate-900">Giá trị văn hoá: </strong>
                      <span>{selectedLandmark.culturalValue}</span>
                    </div>
                    <div>
                      <strong className="text-slate-900">
                        Gắn kết chương trình ({(selectedLandmark.grades ?? [11]).map((g) => `Lớp ${g}`).join(' · ')}):{' '}
                      </strong>
                      <span className="text-[#1d4ed8] font-medium">
                        {selectedLandmark.curriculumConnection}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Toạ độ: {selectedLandmark.lat.toFixed(4)}°N, {selectedLandmark.lng.toFixed(4)}°E · {selectedLandmark.referenceSource}
                    </p>
                  </div>

                  {selectedLandmark.isHeritageDiscoveryNote && (
                    <div className="rounded-xl border border-amber-200 bg-[#fefce8] p-3 text-xs text-amber-900">
                      {selectedLandmark.isHeritageDiscoveryNote}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {selectedLandmark.relatedTopicIds.map((tId) => {
                      const tGrade = getTopicGrade(tId);
                      const shortPrefix = TOPIC_LABELS_SHORT[tId]?.split(':')[0] || `Chủ đề ${tId}`;
                      return (
                        <button
                          key={tId}
                          type="button"
                          onClick={() => onJumpToTopic(tId)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0f2847] hover:bg-[#0f2847] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>Học {shortPrefix} {tGrade === 11 ? '(Lớp 11)' : ''}</span>
                        </button>
                      );
                    })}
                    <a
                      href={
                        selectedLandmark.googleMapsUrl ||
                        `https://www.google.com/maps/search/?api=1&query=${selectedLandmark.lat},${selectedLandmark.lng}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#1d4ed8] hover:text-[#0f2847] whitespace-nowrap shrink-0"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Mở trên Google Maps</span>
                    </a>
                  </div>
                </div>
              </article>
            )}
          </div>
        </div>
      )}

      {tab === 'archive' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col lg:flex-row gap-4 items-start lg:items-end justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1 w-full">
              <div>
                <label htmlFor="arc-grade" className="block text-xs font-semibold text-slate-700 mb-1">
                  Khối lớp
                </label>
                <select
                  id="arc-grade"
                  value={archiveGrade}
                  onChange={(e) => {
                    const val = e.target.value;
                    setArchiveGrade(val === 'all' ? 'all' : (Number(val) as GradeLevel));
                    setArchiveTopic('all');
                  }}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="all">Tất cả 3 khối (10 · 11 · 12)</option>
                  <option value="10">Lớp 10</option>
                  <option value="11">Lớp 11</option>
                  <option value="12">Lớp 12</option>
                </select>
              </div>
              <div>
                <label htmlFor="arc-topic" className="block text-xs font-semibold text-slate-700 mb-1">
                  Lọc theo chủ đề
                </label>
                <select
                  id="arc-topic"
                  value={archiveTopic}
                  onChange={(e) =>
                    setArchiveTopic(e.target.value === 'all' ? 'all' : Number(e.target.value))
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="all">Tất cả {visibleArchiveTopics.length} chủ đề</option>
                  {visibleArchiveTopics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {TOPIC_LABELS_SHORT[t.id] || `Chủ đề ${t.id}: ${t.shortTitle}`}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="arc-type" className="block text-xs font-semibold text-slate-700 mb-1">
                  Loại học liệu
                </label>
                <select
                  id="arc-type"
                  value={archiveType}
                  onChange={(e) =>
                    setArchiveType(e.target.value as DigitalMaterial['type'] | 'all')
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="all">Tất cả loại tư liệu</option>
                  {Object.entries(MATERIAL_TYPE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <a
              href={pdfUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1d4ed8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1e40af] whitespace-nowrap shrink-0"
            >
              <ExternalLink className="h-4 w-4" />
              <span>Mở toàn văn PDF Lớp 11 (70 trang)</span>
            </a>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredMaterials.map((mat) => {
              const mGrade = mat.grade ?? getTopicGrade(mat.topicId);
              return (
              <article
                key={mat.id}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between"
              >
                {mat.previewImage && !imgErrors[mat.id] ? (
                  <div className="relative">
                    <img
                      src={mat.previewImage}
                      alt={mat.imageCaption || mat.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setImgErrors((prev) => ({ ...prev, [mat.id]: true }))
                      }
                      className="h-44 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxImage({
                          src: mat.previewImage!,
                          title: mat.title,
                          caption: mat.imageCaption || mat.description,
                        })
                      }
                      aria-label={`Xem ảnh lớn ${mat.title}`}
                      className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-900 shadow-sm hover:bg-white cursor-pointer"
                    >
                      <Maximize2 className="h-3 w-3" />
                      <span>Xem ảnh</span>
                    </button>
                  </div>
                ) : (
                  <ArchiveCustomGraphic material={mat} />
                )}

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="text-xs text-slate-500">
                      <span className="font-semibold text-[#1d4ed8]">
                        {GRADE_LABELS[mGrade]} · {TOPIC_LABELS_SHORT[mat.topicId]?.split(':')[0] || `Chủ đề ${mat.topicId}`}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>{MATERIAL_TYPE_LABELS[mat.type]}</span>
                      {mat.docPage ? (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>Trang {mat.docPage}</span>
                        </>
                      ) : null}
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {mat.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600">
                      {mat.description}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 pt-3 space-y-1 text-[11px] text-slate-500">
                    <div>
                      <strong>Đơn vị cung cấp:</strong> {mat.provider}
                    </div>
                    <div>
                      <strong>Thời kì:</strong> {mat.period} · {mat.usageRights}
                    </div>
                    <div className="pt-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => onJumpToTopic(mat.topicId)}
                        className="text-xs font-semibold text-[#1d4ed8] hover:text-[#0f2847] cursor-pointer"
                      >
                        Đọc bài học liên quan →
                      </button>
                      {mat.url && (
                        <a
                          href={mat.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold text-[#1d4ed8] hover:underline"
                        >
                          Mở PDF
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Lightbox Modal for inspecting landmark/archive photos */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="max-w-3xl w-full rounded-2xl bg-white overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <h3 className="font-display text-base font-bold text-slate-900">
                {lightboxImage.title}
              </h3>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Đóng xem ảnh"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="bg-slate-900">
              <img
                src={lightboxImage.src}
                alt={lightboxImage.title}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-full object-contain mx-auto"
              />
            </div>
            {lightboxImage.caption && (
              <div className="px-5 py-3 text-xs text-slate-600 bg-slate-50">
                {lightboxImage.caption}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
