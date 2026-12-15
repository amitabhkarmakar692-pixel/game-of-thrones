import React from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Feather,
  Flame,
  Footprints,
  Navigation,
  Ship,
  Wind,
  X,
} from 'lucide-react';
import { LOCATIONS } from '../data/locations';
import { RouteResult, TravelMode } from '../data/types';
import { formatTravelDuration, TRAVEL_MODE_LABELS } from '../utils/routing';

interface DirectionsPanelProps {
  originId: string;
  destinationId: string;
  travelMode: TravelMode;
  route: RouteResult | null;
  onOriginChange: (id: string) => void;
  onDestinationChange: (id: string) => void;
  onSwap: () => void;
  onModeChange: (mode: TravelMode) => void;
  onFocusLocationId: (id: string) => void;
  onClose: () => void;
}

const MODE_BUTTONS: {
  mode: TravelMode;
  label: string;
  Icon: React.FC<{ className?: string }>;
}[] = [
  { mode: 'horse', label: 'Horse', Icon: Wind },
  { mode: 'ship', label: 'Ship', Icon: Ship },
  { mode: 'foot', label: 'March', Icon: Footprints },
  { mode: 'raven', label: 'Raven', Icon: Feather },
  { mode: 'dragon', label: 'Dragon', Icon: Flame },
];

const SORTED_LOCATIONS = [...LOCATIONS].sort((a, b) => a.name.localeCompare(b.name));

export const DirectionsPanel: React.FC<DirectionsPanelProps> = ({
  originId,
  destinationId,
  travelMode,
  route,
  onOriginChange,
  onDestinationChange,
  onSwap,
  onModeChange,
  onFocusLocationId,
  onClose,
}) => {
  return (
    <aside
      aria-label="Route directions planner"
      className="fixed bottom-0 left-0 top-[68px] z-20 flex w-full flex-col border-r border-slate-200 bg-white shadow-2xl sm:bottom-3 sm:left-3 sm:top-[68px] sm:w-[376px] sm:rounded-xl sm:border"
    >
      {/* Header & Travel Mode Switcher */}
      <div className="border-b border-slate-200 bg-slate-50/70 px-4 pb-4 pt-3.5 sm:rounded-t-xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Navigation className="h-4 w-4 text-[#1a73e8]" aria-hidden="true" />
            <h1 className="font-display text-sm font-bold text-slate-900">Directions</h1>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close directions"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 5 Travel Modes */}
        <div
          role="group"
          aria-label="Travel mode"
          className="mt-3 grid grid-cols-5 gap-1 rounded-lg bg-slate-200/70 p-1"
        >
          {MODE_BUTTONS.map(({ mode, label, Icon }) => {
            const active = travelMode === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => onModeChange(mode)}
                aria-pressed={active}
                title={TRAVEL_MODE_LABELS[mode].subtitle}
                className={`flex flex-col items-center gap-0.5 rounded-md py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? 'bg-white text-[#1a73e8] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Origin & Destination Selectors */}
        <div className="mt-3.5 flex items-center gap-2">
          <div className="flex flex-col items-center gap-1.5 py-2" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full border-2 border-[#188038] bg-white" />
            <span className="h-6 w-px border-l border-dashed border-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#d93025]" />
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div>
              <label htmlFor="route-origin" className="sr-only">
                Starting location
              </label>
              <select
                id="route-origin"
                value={originId}
                onChange={(e) => onOriginChange(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-[#1a73e8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="">Choose starting point...</option>
                {SORTED_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.regionName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="route-destination" className="sr-only">
                Destination location
              </label>
              <select
                id="route-destination"
                value={destinationId}
                onChange={(e) => onDestinationChange(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-[#1a73e8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="">Choose destination...</option>
                {SORTED_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.regionName})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={onSwap}
            aria-label="Swap starting point and destination"
            title="Swap origin and destination"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <ArrowUpDown className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Route Results & Turn-by-Turn Legs */}
      <div className="flex-1 overflow-y-auto px-4 py-4 map-scroll">
        {!route || route.error ? (
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-600">
            {route?.error ??
              'Choose both a starting point and a destination to plot a journey across Westeros and Essos.'}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Prominent Summary Metric Strip */}
            <div className="border-b border-slate-100 pb-3.5">
              <div className="flex items-baseline justify-between gap-2">
                <div className="font-display text-2xl font-bold text-[#1a73e8] tabular-nums">
                  {formatTravelDuration(route.totalDays)}
                </div>
                <div className="font-mono text-xs font-medium text-slate-600 tabular-nums">
                  {route.totalMiles.toLocaleString()} mi · {route.totalLeagues} leagues
                </div>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {TRAVEL_MODE_LABELS[route.mode].subtitle} · {route.legs.length}{' '}
                {route.legs.length === 1 ? 'segment' : 'segments'}
              </p>
            </div>

            {/* Route Hazard Advisories (dual-coded icon + text) */}
            {route.hazards.length > 0 && (
              <div className="rounded-lg border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900">
                <div className="flex items-center gap-1.5 font-semibold">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                  <span>Route Advisories</span>
                </div>
                <ul className="mt-1 space-y-0.5 pl-5 list-disc text-amber-800">
                  {route.hazards.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Turn-by-Turn Legs */}
            <div>
              <h2 className="text-xs font-semibold text-slate-900">Turn-by-Turn Itinerary</h2>
              <ol className="mt-2.5 space-y-2.5">
                {route.legs.map((leg, idx) => (
                  <li
                    key={`${leg.fromId}-${leg.toId}-${idx}`}
                    className="rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900">
                          {idx + 1}. {leg.roadName}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-slate-600">
                          <button
                            type="button"
                            onClick={() => onFocusLocationId(leg.fromId)}
                            className="font-medium text-slate-800 underline-offset-2 hover:text-[#1a73e8] hover:underline"
                          >
                            {leg.fromName}
                          </button>
                          <span aria-hidden="true">→</span>
                          <button
                            type="button"
                            onClick={() => onFocusLocationId(leg.toId)}
                            className="font-medium text-slate-800 underline-offset-2 hover:text-[#1a73e8] hover:underline"
                          >
                            {leg.toName}
                          </button>
                        </div>
                      </div>
                      <div className="shrink-0 text-right font-mono text-[11px] text-slate-500 tabular-nums">
                        <div>{leg.distanceMiles} mi</div>
                        <div>{formatTravelDuration(leg.durationDays)}</div>
                      </div>
                    </div>
                    {leg.type === 'sea' && (
                      <div className="mt-1 text-[11px] font-medium text-sky-700">
                        Sea crossing via port vessels
                      </div>
                    )}
                    {leg.type === 'air' && (
                      <div className="mt-1 text-[11px] font-medium text-indigo-700">
                        Direct flight over land and sea
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
