import React, { useState } from 'react';
import { Layers, X } from 'lucide-react';
import { CHARACTER_JOURNEYS } from '../data/geography';
import { MapOverlays, MapStyle } from '../data/types';

interface LayerSwitcherProps {
  mapStyle: MapStyle;
  onStyleChange: (style: MapStyle) => void;
  overlays: MapOverlays;
  onToggleOverlay: (key: keyof MapOverlays) => void;
  activeJourneyIds: string[];
  onToggleJourney: (journeyId: string) => void;
  drawerOpen: boolean;
}

const STYLE_CARDS: {
  id: MapStyle;
  label: string;
  previewBg: string;
  previewLand: string;
  previewAccent: string;
}[] = [
  {
    id: 'default',
    label: 'Default',
    previewBg: '#a9d3e3',
    previewLand: '#f3f1ea',
    previewAccent: '#fcd35c',
  },
  {
    id: 'satellite',
    label: 'Satellite',
    previewBg: '#0d263b',
    previewLand: '#2e4a35',
    previewAccent: '#f59e0b',
  },
  {
    id: 'political',
    label: 'Realms',
    previewBg: '#b8d7e6',
    previewLand: '#fca5a5',
    previewAccent: '#1d4ed8',
  },
  {
    id: 'parchment',
    label: 'Parchment',
    previewBg: '#d9ceb7',
    previewLand: '#efe5ce',
    previewAccent: '#8c4b27',
  },
];

const OVERLAY_ITEMS: { key: keyof MapOverlays; label: string }[] = [
  { key: 'roads', label: 'Roads & Highways' },
  { key: 'seaLanes', label: 'Sea Lanes' },
  { key: 'borders', label: 'Kingdom Borders' },
  { key: 'terrain', label: 'Terrain & Rivers' },
  { key: 'journeys', label: 'Character Journeys' },
  { key: 'labels', label: 'Place Labels' },
];

export const LayerSwitcher: React.FC<LayerSwitcherProps> = ({
  mapStyle,
  onStyleChange,
  overlays,
  onToggleOverlay,
  activeJourneyIds,
  onToggleJourney,
  drawerOpen,
}) => {
  const [open, setOpen] = useState(false);
  const currentCard = STYLE_CARDS.find((c) => c.id === mapStyle) ?? STYLE_CARDS[0];

  return (
    <div
      className={`fixed bottom-4 z-30 transition-all duration-200 ${
        drawerOpen ? 'left-4 sm:left-[404px]' : 'left-4'
      }`}
    >
      {open && (
        <div
          role="dialog"
          aria-label="Map layers and details"
          className="mb-3 w-80 rounded-xl border border-slate-200 bg-white p-4 shadow-2xl"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xs font-bold text-slate-900">Map Type</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close layers panel"
              className="flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-2.5 grid grid-cols-4 gap-2">
            {STYLE_CARDS.map((card) => {
              const active = mapStyle === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onStyleChange(card.id)}
                  aria-pressed={active}
                  className="group flex flex-col items-center gap-1 focus-visible:outline-none"
                >
                  <span
                    className={`relative block h-12 w-full overflow-hidden rounded-lg border-2 transition-all ${
                      active
                        ? 'border-[#1a73e8] ring-2 ring-blue-500/25'
                        : 'border-slate-200 group-hover:border-slate-400'
                    }`}
                    style={{ backgroundColor: card.previewBg }}
                  >
                    <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden="true">
                      <path
                        d="M6 8 L26 6 L28 24 L20 42 L8 38 Z"
                        fill={card.previewLand}
                      />
                      <path
                        d="M34 14 L48 12 L48 44 L36 42 Z"
                        fill={card.previewLand}
                      />
                      <path
                        d="M16 10 L18 36"
                        stroke={card.previewAccent}
                        strokeWidth="2.5"
                        fill="none"
                      />
                    </svg>
                  </span>
                  <span
                    className={`text-[11px] font-medium ${
                      active ? 'text-[#1a73e8]' : 'text-slate-600'
                    }`}
                  >
                    {card.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 border-t border-slate-100 pt-3">
            <h2 className="font-display text-xs font-bold text-slate-900">Map Details</h2>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {OVERLAY_ITEMS.map(({ key, label }) => {
                const checked = overlays[key];
                return (
                  <label
                    key={key}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-xs text-slate-700 hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleOverlay(key)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-[#1a73e8] focus:ring-blue-500"
                    />
                    <span className="truncate">{label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {overlays.journeys && (
            <div className="mt-3 border-t border-slate-100 pt-2.5">
              <div className="text-[11px] font-semibold text-slate-500">Active Journeys</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {CHARACTER_JOURNEYS.map((j) => {
                  const active = activeJourneyIds.includes(j.id);
                  return (
                    <button
                      key={j.id}
                      type="button"
                      onClick={() => onToggleJourney(j.id)}
                      aria-pressed={active}
                      className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                        active
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: j.color }}
                        aria-hidden="true"
                      />
                      <span>{j.character.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Google Maps Square Layers Thumbnail Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Map layers"
        className="group relative flex h-16 w-16 flex-col items-center justify-end overflow-hidden rounded-xl border-2 border-white bg-slate-900 shadow-lg transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        style={{ backgroundColor: currentCard.previewBg }}
      >
        <svg
          viewBox="0 0 64 64"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <path d="M8 8 L34 6 L36 32 L26 56 L10 50 Z" fill={currentCard.previewLand} />
          <path d="M46 18 L64 14 L64 56 L48 52 Z" fill={currentCard.previewLand} />
          <path
            d="M22 12 L24 46"
            stroke={currentCard.previewAccent}
            strokeWidth="3"
            fill="none"
          />
        </svg>
        <div className="relative z-10 flex w-full items-center justify-center gap-1 bg-slate-950/70 py-1 text-[11px] font-semibold text-white backdrop-blur-[2px]">
          <Layers className="h-3 w-3" />
          <span>Layers</span>
        </div>
      </button>
    </div>
  );
};
