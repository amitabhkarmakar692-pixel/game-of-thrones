import React from 'react';
import { MapLocation, RegionId } from '../data/types';

interface RegionTheme {
  skyTop: string;
  skyBottom: string;
  farHill: string;
  nearHill: string;
  accent: string;
  silhouette: 'mountains' | 'coastal' | 'desert' | 'forest' | 'volcanic' | 'river';
}

const REGION_THEMES: Record<RegionId, RegionTheme> = {
  'beyond-the-wall': {
    skyTop: '#1e293b',
    skyBottom: '#64748b',
    farHill: '#94a3b8',
    nearHill: '#334155',
    accent: '#bae6fd',
    silhouette: 'mountains',
  },
  'the-north': {
    skyTop: '#334155',
    skyBottom: '#94a3b8',
    farHill: '#475569',
    nearHill: '#1e293b',
    accent: '#cbd5e1',
    silhouette: 'forest',
  },
  'iron-islands': {
    skyTop: '#0f172a',
    skyBottom: '#475569',
    farHill: '#334155',
    nearHill: '#1e293b',
    accent: '#38bdf8',
    silhouette: 'coastal',
  },
  riverlands: {
    skyTop: '#1d4ed8',
    skyBottom: '#93c5fd',
    farHill: '#3b82f6',
    nearHill: '#1e3a8a',
    accent: '#bfdbfe',
    silhouette: 'river',
  },
  vale: {
    skyTop: '#0369a1',
    skyBottom: '#7dd3fc',
    farHill: '#38bdf8',
    nearHill: '#0c4a6e',
    accent: '#e0f2fe',
    silhouette: 'mountains',
  },
  westerlands: {
    skyTop: '#7f1d1d',
    skyBottom: '#d97706',
    farHill: '#991b1b',
    nearHill: '#450a0a',
    accent: '#fde68a',
    silhouette: 'coastal',
  },
  crownlands: {
    skyTop: '#991b1b',
    skyBottom: '#f59e0b',
    farHill: '#7f1d1d',
    nearHill: '#451a03',
    accent: '#fef3c7',
    silhouette: 'coastal',
  },
  reach: {
    skyTop: '#15803d',
    skyBottom: '#86efac',
    farHill: '#16a34a',
    nearHill: '#14532d',
    accent: '#dcfce7',
    silhouette: 'river',
  },
  stormlands: {
    skyTop: '#1e293b',
    skyBottom: '#92400e',
    farHill: '#334155',
    nearHill: '#0f172a',
    accent: '#fbbf24',
    silhouette: 'coastal',
  },
  dorne: {
    skyTop: '#9a3412',
    skyBottom: '#fb923c',
    farHill: '#c2410c',
    nearHill: '#7c2d12',
    accent: '#ffedd5',
    silhouette: 'desert',
  },
  essos: {
    skyTop: '#115e59',
    skyBottom: '#d97706',
    farHill: '#134e4a',
    nearHill: '#1c1917',
    accent: '#fde68a',
    silhouette: 'volcanic',
  },
};

export const RegionBannerSvg: React.FC<{ location: MapLocation }> = ({ location }) => {
  const theme = REGION_THEMES[location.region];
  const gradId = `region-grad-${location.id}`;

  return (
    <div className="relative h-48 w-full overflow-hidden bg-slate-900">
      <svg
        viewBox="0 0 640 240"
        className="h-full w-full object-cover"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={theme.skyTop} />
            <stop offset="100%" stopColor={theme.skyBottom} />
          </linearGradient>
        </defs>
        <rect width="640" height="240" fill={`url(#${gradId})`} />

        {/* Celestial disc / sun or northern moon */}
        <circle cx="515" cy="64" r="28" fill={theme.accent} opacity="0.32" />
        <circle cx="515" cy="64" r="18" fill={theme.accent} opacity="0.55" />

        {/* Subtle latitude/longitude cartographic lines */}
        <g stroke="white" strokeOpacity="0.09" strokeWidth="1">
          <line x1="0" y1="60" x2="640" y2="60" />
          <line x1="0" y1="120" x2="640" y2="120" />
          <line x1="160" y1="0" x2="160" y2="240" />
          <line x1="320" y1="0" x2="320" y2="240" />
          <line x1="480" y1="0" x2="480" y2="240" />
        </g>

        {/* Far horizon */}
        {theme.silhouette === 'desert' ? (
          <path
            d="M0 168 Q120 128 250 156 T500 144 T640 162 L640 240 L0 240 Z"
            fill={theme.farHill}
            opacity="0.72"
          />
        ) : (
          <path
            d="M0 170 L85 112 L165 148 L268 88 L368 142 L456 98 L555 144 L640 116 L640 240 L0 240 Z"
            fill={theme.farHill}
            opacity="0.72"
          />
        )}

        {/* Foreground ridge & stylized stronghold silhouette */}
        <path
          d="M0 194 Q180 162 340 182 T640 176 L640 240 L0 240 Z"
          fill={theme.nearHill}
        />

        {/* Castle / City architectural skyline centered right */}
        <g fill="#0f172a" opacity="0.78">
          <rect x="266" y="128" width="108" height="62" />
          <rect x="276" y="106" width="22" height="24" />
          <rect x="308" y="96" width="26" height="34" />
          <rect x="344" y="110" width="20" height="20" />
          <polygon points="274,106 287,90 300,106" />
          <polygon points="305,96 321,76 337,96" />
          <polygon points="341,110 354,95 367,110" />
          {/* Warm lit keep windows */}
          <rect x="317" y="112" width="4" height="7" fill={theme.accent} opacity="0.85" />
          <rect x="324" y="112" width="4" height="7" fill={theme.accent} opacity="0.85" />
          <rect x="285" y="120" width="3" height="6" fill={theme.accent} opacity="0.7" />
        </g>

        {/* Water reflection shimmer for coastal/river regions */}
        {(theme.silhouette === 'coastal' || theme.silhouette === 'river') && (
          <g stroke={theme.accent} strokeOpacity="0.32" strokeWidth="1.5">
            <line x1="60" y1="212" x2="180" y2="212" />
            <line x1="220" y1="222" x2="380" y2="222" />
            <line x1="420" y1="210" x2="540" y2="210" />
          </g>
        )}
      </svg>

      {/* Bottom measured contrast scrim */}
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/35 to-transparent" />
      <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
        <div className="min-w-0">
          <p className="text-xs font-medium text-white/80 truncate">{location.regionName}</p>
          <p className="font-serif text-sm tracking-wide text-white/95 truncate">{location.house}</p>
        </div>
        <span
          className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-white/90 shadow-sm"
          style={{ backgroundColor: location.houseColor }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
};
