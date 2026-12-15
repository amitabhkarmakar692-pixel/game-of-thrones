import React, { useMemo, useRef, useState } from 'react';
import {
  Anchor,
  Castle,
  Crown,
  Landmark,
  Menu,
  Mountain,
  Navigation,
  Search,
  Skull,
  X,
} from 'lucide-react';
import { LocationCategory, MapLocation } from '../data/types';
import { searchLocations } from '../utils/routing';

interface SearchBarProps {
  query: string;
  onQueryChange: (q: string) => void;
  categoryFilter: LocationCategory | 'all';
  onCategoryChange: (cat: LocationCategory | 'all') => void;
  onSelectLocation: (loc: MapLocation) => void;
  onOpenDirections: () => void;
  onOpenExplore: () => void;
  drawerOpen: boolean;
}

const FILTER_OPTIONS: {
  id: LocationCategory | 'all';
  label: string;
  Icon?: React.FC<{ className?: string }>;
}[] = [
  { id: 'all', label: 'All' },
  { id: 'capital', label: 'Capitals', Icon: Crown },
  { id: 'castle', label: 'Castles', Icon: Castle },
  { id: 'city', label: 'Cities', Icon: Landmark },
  { id: 'port', label: 'Ports', Icon: Anchor },
  { id: 'landmark', label: 'Landmarks', Icon: Mountain },
  { id: 'ruin', label: 'Ruins', Icon: Skull },
];

export const SearchBar: React.FC<SearchBarProps> = ({
  query,
  onQueryChange,
  categoryFilter,
  onCategoryChange,
  onSelectLocation,
  onOpenDirections,
  onOpenExplore,
  drawerOpen,
}) => {
  const [focused, setFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchLocations(query, 'all').slice(0, 8);
  }, [query]);

  const showDropdown = focused && query.trim().length > 0;

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed left-3 right-3 top-3 z-30 flex flex-col gap-2.5 sm:flex-row sm:items-start sm:gap-3"
    >
      {/* Floating Google Maps Search Box */}
      <div className="pointer-events-auto relative w-full sm:w-[376px] shrink-0">
        <div className="flex h-12 items-center gap-1 rounded-xl border border-slate-200/90 bg-white px-2 shadow-lg focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
          <button
            type="button"
            onClick={onOpenExplore}
            aria-label="Open atlas menu and saved places"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Menu className="h-5 w-5" />
          </button>

          <label htmlFor="westeros-search" className="sr-only">
            Search Westeros and Essos
          </label>
          <input
            id="westeros-search"
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              window.setTimeout(() => setFocused(false), 160);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && results.length > 0) {
                e.preventDefault();
                onSelectLocation(results[0]);
                setFocused(false);
              } else if (e.key === 'Escape') {
                setFocused(false);
              }
            }}
            placeholder="Search Westeros & Essos"
            className="h-full min-w-0 flex-1 bg-transparent px-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            autoComplete="off"
          />

          {query ? (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Clear search"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center text-slate-400"
              aria-hidden="true"
            >
              <Search className="h-4 w-4" />
            </span>
          )}

          <div className="mx-1 h-5 w-px bg-slate-200" aria-hidden="true" />

          <button
            type="button"
            onClick={onOpenDirections}
            aria-label="Directions"
            title="Directions"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#1a73e8] transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Navigation className="h-4 w-4 fill-current" />
          </button>
        </div>

        {/* Autocomplete Dropdown */}
        {showDropdown && (
          <div
            role="listbox"
            aria-label="Search suggestions"
            className="mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
          >
            {results.length === 0 ? (
              <div className="px-4 py-4 text-sm text-slate-500">
                No locations matched &ldquo;{query}&rdquo;. Try searching Winterfell, Braavos, House Stark, or Oldtown.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 max-h-80 overflow-y-auto map-scroll">
                {results.map((loc) => (
                  <li key={loc.id}>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onSelectLocation(loc);
                        setFocused(false);
                      }}
                      className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-slate-50 focus-visible:bg-blue-50 focus-visible:outline-none"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-slate-900">
                          {loc.name}
                        </div>
                        <div className="truncate text-xs text-slate-500">
                          {loc.regionName} · {loc.house}
                        </div>
                      </div>
                      <span className="shrink-0 text-xs capitalize text-slate-400">
                        {loc.category}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Category Filter Strip (shifts gently right of search bar on desktop; compact horizontal scroll on mobile) */}
      <div
        className={`pointer-events-auto flex items-center gap-1.5 overflow-x-auto pb-1 sm:pt-1 transition-opacity ${
          drawerOpen ? 'hidden md:flex' : 'flex'
        }`}
        role="group"
        aria-label="Filter locations by category"
      >
        {FILTER_OPTIONS.map(({ id, label, Icon }) => {
          const active = categoryFilter === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onCategoryChange(id)}
              aria-pressed={active}
              className={`flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-medium shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                active
                  ? 'border-[#1a73e8] bg-[#1a73e8] text-white'
                  : 'border-slate-200/90 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
