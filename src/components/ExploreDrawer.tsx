import React, { useMemo, useState } from 'react';
import { Bookmark, Compass, Route, Trash2, X } from 'lucide-react';
import { CHARACTER_JOURNEYS } from '../data/geography';
import { LOCATION_BY_ID, LOCATIONS } from '../data/locations';
import { MapLocation } from '../data/types';

interface ExploreDrawerProps {
  savedIds: string[];
  activeJourneyIds: string[];
  journeysOverlayEnabled: boolean;
  onToggleJourney: (journeyId: string) => void;
  onToggleSave: (id: string) => void;
  onSelectLocation: (loc: MapLocation) => void;
  onClose: () => void;
}

type ExploreTab = 'atlas' | 'saved' | 'journeys';

export const ExploreDrawer: React.FC<ExploreDrawerProps> = ({
  savedIds,
  activeJourneyIds,
  journeysOverlayEnabled,
  onToggleJourney,
  onToggleSave,
  onSelectLocation,
  onClose,
}) => {
  const [tab, setTab] = useState<ExploreTab>('atlas');

  const groupedByRegion = useMemo(() => {
    const groups = new Map<string, MapLocation[]>();
    for (const loc of LOCATIONS) {
      const list = groups.get(loc.regionName) ?? [];
      list.push(loc);
      groups.set(loc.regionName, list);
    }
    return Array.from(groups.entries());
  }, []);

  const savedLocations = useMemo(
    () => savedIds.map((id) => LOCATION_BY_ID[id]).filter(Boolean),
    [savedIds]
  );

  return (
    <aside
      aria-label="Atlas directory and saved places"
      className="fixed bottom-0 left-0 top-[68px] z-20 flex w-full flex-col border-r border-slate-200 bg-white shadow-2xl sm:bottom-3 sm:left-3 sm:top-[68px] sm:w-[376px] sm:rounded-xl sm:border"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
        <div>
          <h1 className="font-display text-base font-bold text-slate-900">Westeros Maps</h1>
          <p className="text-xs text-slate-500">
            {LOCATIONS.length} mapped locations across the Known World
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close atlas menu"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Tabs */}
      <div role="tablist" className="flex border-b border-slate-200 px-3">
        {(
          [
            { id: 'atlas', label: 'Regions', Icon: Compass },
            { id: 'saved', label: `Saved (${savedLocations.length})`, Icon: Bookmark },
            { id: 'journeys', label: 'Journeys', Icon: Route },
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(id)}
              className={`relative flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                active ? 'text-[#1a73e8]' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
              {active && (
                <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-[#1a73e8]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4 map-scroll">
        {tab === 'atlas' && (
          <div className="space-y-5">
            {groupedByRegion.map(([regionName, places]) => (
              <div key={regionName}>
                <h2 className="px-1 text-xs font-semibold text-slate-500">
                  {regionName} · {places.length}
                </h2>
                <ul className="mt-1.5 divide-y divide-slate-100">
                  {places.map((loc) => (
                    <li key={loc.id}>
                      <button
                        type="button"
                        onClick={() => onSelectLocation(loc)}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left transition-colors hover:bg-slate-50"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-slate-900">
                            {loc.name}
                          </div>
                          <div className="truncate text-xs text-slate-500">{loc.house}</div>
                        </div>
                        <span className="shrink-0 text-[11px] capitalize text-slate-400">
                          {loc.category}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {tab === 'saved' && (
          <div>
            {savedLocations.length === 0 ? (
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-6 text-center">
                <Bookmark className="mx-auto h-6 w-6 text-slate-400" />
                <p className="mt-2 text-sm font-medium text-slate-800">No saved places yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Click any castle, capital, or city on the map and choose Save to bookmark it here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {savedLocations.map((loc) => (
                  <li key={loc.id} className="flex items-center justify-between gap-2 py-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectLocation(loc)}
                      className="min-w-0 flex-1 text-left hover:text-[#1a73e8]"
                    >
                      <div className="truncate text-sm font-medium text-slate-900">
                        {loc.name}
                      </div>
                      <div className="truncate text-xs text-slate-500">
                        {loc.regionName} · {loc.house}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSave(loc.id)}
                      aria-label={`Remove ${loc.name} from saved places`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === 'journeys' && (
          <div className="space-y-3">
            <p className="text-xs leading-relaxed text-slate-500">
              Toggle canon character journeys directly onto the map canvas to trace their paths across Westeros and Essos.
            </p>
            {CHARACTER_JOURNEYS.map((j) => {
              const active = journeysOverlayEnabled && activeJourneyIds.includes(j.id);
              return (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => onToggleJourney(j.id)}
                  aria-pressed={active}
                  className={`block w-full rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-[#1a73e8] bg-blue-50/60'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: j.color }}
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-slate-900">{j.character}</span>
                    </div>
                    <span className="text-xs font-medium text-[#1a73e8]">
                      {active ? 'Shown' : 'Show'}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-medium text-slate-700">{j.title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{j.description}</p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};
