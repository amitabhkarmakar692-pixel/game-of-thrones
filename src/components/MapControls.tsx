import React from 'react';
import { Compass, Minus, Plus, Ruler, Undo2, X } from 'lucide-react';
import { Point } from '../data/types';
import { computeScaleBar, worldToLatLng } from '../utils/mapMath';
import { measurePolylineDistance } from '../utils/routing';

interface MapControlsProps {
  zoom: number;
  pointerWorld: Point;
  measureMode: boolean;
  measurePoints: Point[];
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onToggleMeasure: () => void;
  onUndoMeasure: () => void;
  onClearMeasure: () => void;
  onOpen3D: () => void;
}

export const MapControls: React.FC<MapControlsProps> = ({
  zoom,
  pointerWorld,
  measureMode,
  measurePoints,
  onZoomIn,
  onZoomOut,
  onResetView,
  onToggleMeasure,
  onUndoMeasure,
  onClearMeasure,
  onOpen3D,
}) => {
  const scale = computeScaleBar(zoom);
  const coords = worldToLatLng(pointerWorld);
  const measured = measurePolylineDistance(measurePoints);

  return (
    <>
      {/* Active Distance Measurement Readout Banner (bottom center, Google Maps style) */}
      {measureMode && (
        <div
          role="region"
          aria-label="Distance measurement"
          className="fixed bottom-16 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-xl sm:bottom-5"
        >
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-900">Measure distance</div>
            <div className="text-xs text-slate-500 tabular-nums">
              {measurePoints.length < 2
                ? 'Click points on the map to measure'
                : `${measured.miles.toLocaleString()} mi (${measured.leagues} leagues)`}
            </div>
          </div>
          {measurePoints.length > 0 && (
            <button
              type="button"
              onClick={onUndoMeasure}
              aria-label="Undo last measurement point"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClearMeasure}
            aria-label="Close distance measurement"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Right-Bottom 3D, Measure, Compass & Zoom Controls */}
      <div className="fixed bottom-11 right-4 z-20 flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={onOpen3D}
          aria-label="Open 3D view"
          title="Explore in 3D (Castles, Terrain, Roads & Gardens)"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-xs font-extrabold tracking-tight text-slate-800 shadow-md transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-[#1a73e8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          3D
        </button>

        <button
          type="button"
          onClick={onToggleMeasure}
          aria-pressed={measureMode}
          aria-label="Measure distance"
          title="Measure distance"
          className={`flex h-10 w-10 items-center justify-center rounded-lg border shadow-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
            measureMode
              ? 'border-[#1a73e8] bg-[#1a73e8] text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Ruler className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onResetView}
          aria-label="Reset map view"
          title="Reset to Known World overview"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-md transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <Compass className="h-4 w-4" />
        </button>

        <div className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-md">
          <button
            type="button"
            onClick={onZoomIn}
            aria-label="Zoom in"
            title="Zoom in"
            className="flex h-10 w-10 items-center justify-center border-b border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onZoomOut}
            aria-label="Zoom out"
            title="Zoom out"
            className="flex h-10 w-10 items-center justify-center text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
          >
            <Minus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Bottom-Right Google Maps Scale Bar & Live Coordinates */}
      <div className="pointer-events-none fixed bottom-2 right-4 z-20 flex items-center gap-3 rounded-md bg-white/85 px-2.5 py-1 text-[11px] text-slate-700 shadow-sm backdrop-blur-sm">
        <span className="hidden font-mono tabular-nums sm:inline">
          {coords.lat}, {coords.lng}
        </span>
        <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
          |
        </span>
        <div className="flex items-center gap-1.5">
          <span className="font-mono font-medium tabular-nums">{scale.labelMiles}</span>
          <span
            className="block h-1.5 border-b-2 border-l-2 border-r-2 border-slate-700"
            style={{ width: `${scale.widthPx}px` }}
            aria-hidden="true"
          />
        </div>
      </div>
    </>
  );
};
