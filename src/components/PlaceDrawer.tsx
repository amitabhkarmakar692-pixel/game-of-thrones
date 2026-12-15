import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Box,
  Compass,
  Map as MapIcon,
  Navigation,
  Ruler,
  X,
} from 'lucide-react';
import { MapLocation } from '../data/types';
import { worldToLatLng } from '../utils/mapMath';
import {
  calculateRoute,
  formatTravelDuration,
  getNearbyLocations,
} from '../utils/routing';
import { RegionBannerSvg } from './RegionBannerSvg';

interface PlaceDrawerProps {
  location: MapLocation;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
  onStartDirections: (locationId: string) => void;
  onRouteToHub: (originId: string, destinationId: string) => void;
  onSelectLocation: (loc: MapLocation) => void;
  onMeasureFromHere: (loc: MapLocation) => void;
  onViewCityLayout: (loc: MapLocation) => void;
  onExplore3D: (loc: MapLocation) => void;
}

type PlaceTab = 'overview' | 'timeline' | 'travel';

const MAJOR_HUB_IDS = ['kings-landing', 'winterfell', 'oldtown', 'braavos', 'meereen'];

export const PlaceDrawer: React.FC<PlaceDrawerProps> = ({
  location,
  isSaved,
  onToggleSave,
  onClose,
  onStartDirections,
  onRouteToHub,
  onSelectLocation,
  onMeasureFromHere,
  onViewCityLayout,
  onExplore3D,
}) => {
  const [activeTab, setActiveTab] = useState<PlaceTab>('overview');
  const [imgFailed, setImgFailed] = useState(false);

  const coords = useMemo(() => worldToLatLng(location), [location]);
  const nearby = useMemo(() => getNearbyLocations(location.id, 5), [location.id]);

  const travelEstimates = useMemo(() => {
    return MAJOR_HUB_IDS.filter((id) => id !== location.id).map((hubId) => {
      const horse = calculateRoute(location.id, hubId, 'horse');
      const ship = calculateRoute(location.id, hubId, 'ship');
      const dragon = calculateRoute(location.id, hubId, 'dragon');
      const fastestStandard =
        !ship.error && (horse.error || ship.totalDays < horse.totalDays) ? ship : horse;
      return {
        hubId,
        hubName: fastestStandard.legs[fastestStandard.legs.length - 1]?.toName ?? hubId,
        standard: fastestStandard,
        dragon,
      };
    });
  }, [location.id]);

  return (
    <aside
      aria-label={`Details for ${location.name}`}
      className="fixed bottom-0 left-0 top-[68px] z-20 flex w-full flex-col border-r border-slate-200 bg-white shadow-2xl sm:bottom-3 sm:left-3 sm:top-[68px] sm:w-[376px] sm:rounded-xl sm:border"
    >
      {/* Header Hero Visual */}
      <div className="relative shrink-0 overflow-hidden sm:rounded-t-xl">
        {location.imageUrl && !imgFailed ? (
          <div className="relative h-48 w-full bg-slate-900">
            <img
              src={location.imageUrl}
              alt={`${location.name} in ${location.regionName}`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
            <div className="absolute bottom-3 left-4 right-12 text-white">
              <p className="text-xs font-medium text-white/85">{location.regionName}</p>
            </div>
          </div>
        ) : (
          <RegionBannerSvg location={location} />
        )}

        <button
          type="button"
          onClick={onClose}
          aria-label="Close place details"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/65 text-white backdrop-blur-sm transition-colors hover:bg-slate-950/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Title & Clean Unboxed Metadata */}
      <div className="border-b border-slate-100 px-5 pb-3.5 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-xl font-bold leading-snug text-slate-900">
              {location.name}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              <span className="capitalize">{location.category}</span>
              <span aria-hidden="true"> · </span>
              <span>{location.house}</span>
              <span aria-hidden="true"> · </span>
              <span>Founded {location.founded}</span>
            </p>
          </div>
        </div>

        {/* Google Maps Action Bar */}
        <div className="mt-4 grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => onStartDirections(location.id)}
            className="flex flex-col items-center gap-1 rounded-lg bg-[#1a73e8] px-2 py-2 text-white transition-colors hover:bg-[#1557b0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
          >
            <Navigation className="h-4 w-4" />
            <span className="text-[11px] font-medium whitespace-nowrap">Directions</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(location.id)}
            aria-pressed={isSaved}
            className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isSaved
                ? 'border-blue-200 bg-blue-50 text-[#1a73e8]'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            <span className="text-[11px] font-medium whitespace-nowrap">
              {isSaved ? 'Saved' : 'Save'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onMeasureFromHere(location)}
            className="flex flex-col items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-2 text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Ruler className="h-4 w-4" />
            <span className="text-[11px] font-medium whitespace-nowrap">Measure</span>
          </button>

          <button
            type="button"
            onClick={() => onViewCityLayout(location)}
            className="flex flex-col items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-2 text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <MapIcon className="h-4 w-4" />
            <span className="text-[11px] font-medium whitespace-nowrap">
              {location.hasBlueprint ? 'City Plan' : 'Zoom In'}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onExplore3D(location)}
          className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1a73e8] transition-colors hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <Box className="h-4 w-4" />
          <span>Explore 3D Castle, Houses &amp; Gardens</span>
        </button>
      </div>

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="Place information sections"
        className="flex border-b border-slate-200 px-3"
      >
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'timeline', label: 'Timeline' },
            { id: 'travel', label: 'Travel Times' },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex-1 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                active ? 'text-[#1a73e8]' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
              {active && (
                <span className="absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-[#1a73e8]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Scrollable Tab Body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 map-scroll">
        {activeTab === 'overview' && (
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-slate-700">{location.summary}</p>

            {/* Quick Facts Grid */}
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-y border-slate-100 py-3.5 text-xs">
              <div>
                <dt className="text-slate-400">Population</dt>
                <dd className="mt-0.5 font-medium text-slate-900 tabular-nums">
                  {location.population}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Climate</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{location.climate}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Ruling House</dt>
                <dd className="mt-0.5 font-medium text-slate-900">{location.house}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Coordinates</dt>
                <dd className="mt-0.5 font-mono text-[11px] font-medium text-slate-700 tabular-nums">
                  {coords.lat}, {coords.lng}
                </dd>
              </div>
            </dl>

            {/* Historical Context */}
            <div>
              <h2 className="text-xs font-semibold text-slate-900">About & Lore</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{location.lore}</p>
            </div>

            {/* Notable Landmarks (clean unboxed typographic list) */}
            <div>
              <h2 className="text-xs font-semibold text-slate-900">Notable Landmarks</h2>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                {location.notableFeatures.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <Compass className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Nearby Locations */}
            <div className="border-t border-slate-100 pt-4">
              <h2 className="text-xs font-semibold text-slate-900">Nearby Places</h2>
              <ul className="mt-2 divide-y divide-slate-100">
                {nearby.map(({ location: nearLoc, distanceMiles }) => (
                  <li key={nearLoc.id}>
                    <button
                      type="button"
                      onClick={() => onSelectLocation(nearLoc)}
                      className="flex w-full items-center justify-between gap-2 py-2 text-left transition-colors hover:text-[#1a73e8] focus-visible:outline-none focus-visible:text-[#1a73e8]"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-slate-800">
                          {nearLoc.name}
                        </div>
                        <div className="truncate text-xs text-slate-500">
                          {nearLoc.regionName}
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-slate-500 tabular-nums">
                        {distanceMiles} mi
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-500">
              Recorded Maester annals and decisive events centered on {location.name}.
            </p>
            <ol className="space-y-4 border-l border-slate-200 pl-4">
              {location.timeline.map((evt, idx) => (
                <li key={`${evt.year}-${idx}`} className="relative">
                  <span
                    className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#1a73e8]"
                    aria-hidden="true"
                  />
                  <div className="font-mono text-xs font-medium text-[#1a73e8] tabular-nums">
                    {evt.year}
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900">{evt.title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{evt.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        )}

        {activeTab === 'travel' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500">
              Estimated journey times departing from {location.name} via roads, sea lanes, or dragonflight.
            </p>
            <ul className="divide-y divide-slate-100">
              {travelEstimates.map(({ hubId, hubName, standard, dragon }) => (
                <li key={hubId} className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{hubName}</div>
                      <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                        {standard.error
                          ? 'No road/sea link'
                          : `${standard.mode === 'ship' ? 'By ship' : 'By horse'}: ${formatTravelDuration(
                              standard.totalDays
                            )} (${standard.totalMiles.toLocaleString()} mi)`}
                        <span aria-hidden="true"> · </span>
                        <span>Dragon: {formatTravelDuration(dragon.totalDays)}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRouteToHub(location.id, hubId)}
                      className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-[#1a73e8] transition-colors hover:bg-blue-50 whitespace-nowrap"
                    >
                      Route
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </aside>
  );
};
