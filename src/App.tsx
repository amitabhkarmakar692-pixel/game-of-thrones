import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DirectionsPanel } from './components/DirectionsPanel';
import { ExploreDrawer } from './components/ExploreDrawer';
import { LayerSwitcher } from './components/LayerSwitcher';
import { MapCanvas } from './components/MapCanvas';
import { MapControls } from './components/MapControls';
import { PlaceDrawer } from './components/PlaceDrawer';
import { SearchBar } from './components/SearchBar';
import { ThreeDMode, World3DView } from './components/World3DView';
import { LOCATION_BY_ID } from './data/locations';
import {
  CameraState,
  LocationCategory,
  MapLocation,
  MapOverlays,
  MapStyle,
  Point,
  TravelMode,
  ViewportSize,
} from './data/types';
import { clampCamera, fitBoundsToPoints } from './utils/mapMath';
import { calculateRoute } from './utils/routing';

type DrawerMode = 'none' | 'place' | 'directions' | 'explore';

const SAVED_STORAGE_KEY = 'westeros-maps-saved-v1';

function loadSavedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return ['kings-landing', 'winterfell'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return ['kings-landing', 'winterfell'];
  }
}

function getDefaultCamera(viewport: ViewportSize): CameraState {
  const isCompact = viewport.width < 640;
  return isCompact
    ? { x: 560, y: 780, zoom: 0.56 }
    : { x: 960, y: 775, zoom: 0.72 };
}

export default function App() {
  const [viewport, setViewport] = useState<ViewportSize>(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  const [camera, setCamera] = useState<CameraState>(() =>
    getDefaultCamera({
      width: typeof window !== 'undefined' ? window.innerWidth : 1440,
      height: typeof window !== 'undefined' ? window.innerHeight : 900,
    })
  );

  const [mapStyle, setMapStyle] = useState<MapStyle>('default');
  const [overlays, setOverlays] = useState<MapOverlays>({
    roads: true,
    seaLanes: true,
    borders: false,
    terrain: true,
    journeys: false,
    labels: true,
  });
  const [activeJourneyIds, setActiveJourneyIds] = useState<string[]>(['arya', 'daenerys']);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<LocationCategory | 'all'>('all');
  const [drawerMode, setDrawerMode] = useState<DrawerMode>('none');
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>(loadSavedIds);

  // Directions state
  const [originId, setOriginId] = useState<string>('winterfell');
  const [destinationId, setDestinationId] = useState<string>('kings-landing');
  const [travelMode, setTravelMode] = useState<TravelMode>('horse');

  // Distance measurement state
  const [measureMode, setMeasureMode] = useState(false);
  const [measurePoints, setMeasurePoints] = useState<Point[]>([]);
  const [pointerWorld, setPointerWorld] = useState<Point>({ x: 648, y: 962 });

  // 2D vs 3D World / 3D Citadel Diorama view mode
  const [threeDMode, setThreeDMode] = useState<ThreeDMode | null>(null);

  // Smooth bounded camera animation ref (stops cleanly when settled)
  const animRef = useRef<number | null>(null);
  const cameraRef = useRef<CameraState>(camera);
  cameraRef.current = camera;

  const cancelAnimation = useCallback(() => {
    if (animRef.current !== null) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
  }, []);

  const animateCameraTo = useCallback(
    (target: CameraState, durationMs = 340) => {
      cancelAnimation();
      const clampedTarget = clampCamera(target);
      const start = { ...cameraRef.current };
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced || durationMs <= 0) {
        setCamera(clampedTarget);
        return;
      }

      const startTime = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        const ease = 1 - Math.pow(1 - t, 3);
        setCamera({
          x: start.x + (clampedTarget.x - start.x) * ease,
          y: start.y + (clampedTarget.y - start.y) * ease,
          zoom: start.zoom + (clampedTarget.zoom - start.zoom) * ease,
        });
        if (t < 1) {
          animRef.current = requestAnimationFrame(step);
        } else {
          animRef.current = null;
        }
      };
      animRef.current = requestAnimationFrame(step);
    },
    [cancelAnimation]
  );

  // Resize listener
  useEffect(() => {
    const onResize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimation();
    };
  }, [cancelAnimation]);

  // Persist saved places
  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  const handleUserCameraChange = useCallback(
    (next: CameraState) => {
      cancelAnimation();
      setCamera(next);
    },
    [cancelAnimation]
  );

  const selectedLocation = selectedLocationId ? LOCATION_BY_ID[selectedLocationId] ?? null : null;

  const activeRoute = useMemo(() => {
    if (drawerMode !== 'directions') return null;
    return calculateRoute(originId, destinationId, travelMode);
  }, [drawerMode, originId, destinationId, travelMode]);

  const focusLocation = useCallback(
    (loc: MapLocation, targetZoom?: number) => {
      const leftInset = viewport.width >= 640 ? 390 : 0;
      const zoom = targetZoom ?? Math.max(cameraRef.current.zoom, 2.35);
      const offsetWorldX = leftInset / (2 * zoom);
      animateCameraTo({
        x: loc.x - offsetWorldX,
        y: loc.y,
        zoom,
      });
    },
    [animateCameraTo, viewport.width]
  );

  const handleSelectLocation = useCallback(
    (loc: MapLocation) => {
      setSelectedLocationId(loc.id);
      setSearchQuery(loc.name);
      setDrawerMode('place');
      focusLocation(loc);
    },
    [focusLocation]
  );

  const handleOpenDirections = useCallback(
    (presetOriginId?: string) => {
      if (presetOriginId) {
        setOriginId(presetOriginId);
        if (presetOriginId === destinationId) {
          setDestinationId(presetOriginId === 'kings-landing' ? 'winterfell' : 'kings-landing');
        }
      }
      setDrawerMode('directions');
    },
    [destinationId]
  );

  const handleRouteToHub = useCallback((fromId: string, toId: string) => {
    setOriginId(fromId);
    setDestinationId(toId);
    setDrawerMode('directions');
  }, []);

  // Auto-fit map bounds whenever active route endpoints or mode change in Directions view
  useEffect(() => {
    if (drawerMode !== 'directions' || !activeRoute || activeRoute.pathPoints.length < 2) return;
    const leftInset = viewport.width >= 640 ? 390 : 0;
    const fitted = fitBoundsToPoints(activeRoute.pathPoints, viewport, leftInset, 96);
    animateCameraTo(fitted, 380);
  }, [drawerMode, originId, destinationId, travelMode, activeRoute, viewport, animateCameraTo]);

  const handleToggleSave = useCallback((id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }, []);

  const handleToggleOverlay = useCallback((key: keyof MapOverlays) => {
    setOverlays((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleToggleJourney = useCallback((journeyId: string) => {
    setOverlays((prev) => ({ ...prev, journeys: true }));
    setActiveJourneyIds((prev) =>
      prev.includes(journeyId) ? prev.filter((id) => id !== journeyId) : [...prev, journeyId]
    );
  }, []);

  const handleZoomIn = useCallback(() => {
    animateCameraTo({ ...cameraRef.current, zoom: cameraRef.current.zoom * 1.45 }, 200);
  }, [animateCameraTo]);

  const handleZoomOut = useCallback(() => {
    animateCameraTo({ ...cameraRef.current, zoom: cameraRef.current.zoom / 1.45 }, 200);
  }, [animateCameraTo]);

  const handleResetView = useCallback(() => {
    animateCameraTo(getDefaultCamera(viewport), 340);
  }, [animateCameraTo, viewport]);

  const handleMeasureFromLocation = useCallback((loc: MapLocation) => {
    setMeasureMode(true);
    setMeasurePoints([{ x: loc.x, y: loc.y }]);
  }, []);

  const handleViewCityLayout = useCallback(
    (loc: MapLocation) => {
      focusLocation(loc, loc.hasBlueprint ? 5.6 : 4.2);
    },
    [focusLocation]
  );

  // Global keyboard shortcuts (+, -, Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        handleZoomIn();
      } else if (e.key === '-') {
        e.preventDefault();
        handleZoomOut();
      } else if (e.key === 'Escape') {
        if (measureMode) {
          setMeasureMode(false);
          setMeasurePoints([]);
        } else if (drawerMode !== 'none') {
          setDrawerMode('none');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleZoomIn, handleZoomOut, measureMode, drawerMode]);

  const drawerOpen = drawerMode !== 'none';

  if (threeDMode !== null) {
    return (
      <main
        data-view-mode={threeDMode === 'world' ? '3d-world' : '3d-diorama'}
        className="relative h-screen w-screen overflow-hidden"
      >
        <World3DView
          initialMode={threeDMode}
          focusedLocationId={selectedLocationId ?? 'kings-landing'}
          activeRoute={activeRoute}
          onSelectLocationId={(id) => {
            setSelectedLocationId(id);
            const loc = LOCATION_BY_ID[id];
            if (loc) setSearchQuery(loc.name);
          }}
          onBackTo2D={() => setThreeDMode(null)}
        />
      </main>
    );
  }

  return (
    <main
      data-view-mode="2d"
      data-map-style={mapStyle}
      data-zoom={camera.zoom.toFixed(2)}
      className="relative h-screen w-screen overflow-hidden"
    >
      {/* Full-Viewport Interactive Cartographic Map */}
      <MapCanvas
        camera={camera}
        onCameraChange={handleUserCameraChange}
        viewport={viewport}
        mapStyle={mapStyle}
        overlays={overlays}
        activeJourneyIds={activeJourneyIds}
        selectedLocationId={selectedLocationId}
        categoryFilter={categoryFilter}
        activeRoute={activeRoute}
        measureMode={measureMode}
        measurePoints={measurePoints}
        onAddMeasurePoint={(pt) => setMeasurePoints((prev) => [...prev, pt])}
        onSelectLocation={handleSelectLocation}
        onPointerWorldMove={setPointerWorld}
      />

      {/* Top-Left Floating Google Maps Search & Category Filters */}
      <SearchBar
        query={searchQuery}
        onQueryChange={(q) => {
          setSearchQuery(q);
          if (!q && drawerMode === 'place') {
            setSelectedLocationId(null);
            setDrawerMode('none');
          }
        }}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        onSelectLocation={handleSelectLocation}
        onOpenDirections={() => handleOpenDirections(selectedLocationId ?? undefined)}
        onOpenExplore={() => setDrawerMode((prev) => (prev === 'explore' ? 'none' : 'explore'))}
        drawerOpen={drawerOpen}
      />

      {/* Left Sliding Drawer: Place Details | Directions | Atlas Explore */}
      {drawerMode === 'place' && selectedLocation && (
        <PlaceDrawer
          location={selectedLocation}
          isSaved={savedIds.includes(selectedLocation.id)}
          onToggleSave={handleToggleSave}
          onClose={() => {
            setDrawerMode('none');
            setSelectedLocationId(null);
          }}
          onStartDirections={(locId) => handleOpenDirections(locId)}
          onRouteToHub={handleRouteToHub}
          onSelectLocation={handleSelectLocation}
          onMeasureFromHere={handleMeasureFromLocation}
          onViewCityLayout={handleViewCityLayout}
          onExplore3D={(loc) => {
            setSelectedLocationId(loc.id);
            setThreeDMode('diorama');
          }}
        />
      )}

      {drawerMode === 'directions' && (
        <DirectionsPanel
          originId={originId}
          destinationId={destinationId}
          travelMode={travelMode}
          route={activeRoute}
          onOriginChange={setOriginId}
          onDestinationChange={setDestinationId}
          onSwap={() => {
            setOriginId(destinationId);
            setDestinationId(originId);
          }}
          onModeChange={setTravelMode}
          onFocusLocationId={(id) => {
            const loc = LOCATION_BY_ID[id];
            if (loc) focusLocation(loc, Math.max(cameraRef.current.zoom, 2.2));
          }}
          onClose={() => setDrawerMode('none')}
        />
      )}

      {drawerMode === 'explore' && (
        <ExploreDrawer
          savedIds={savedIds}
          activeJourneyIds={activeJourneyIds}
          journeysOverlayEnabled={overlays.journeys}
          onToggleJourney={handleToggleJourney}
          onToggleSave={handleToggleSave}
          onSelectLocation={handleSelectLocation}
          onClose={() => setDrawerMode('none')}
        />
      )}

      {/* Bottom-Left Google Maps Layers Thumbnail & Popover */}
      <LayerSwitcher
        mapStyle={mapStyle}
        onStyleChange={setMapStyle}
        overlays={overlays}
        onToggleOverlay={handleToggleOverlay}
        activeJourneyIds={activeJourneyIds}
        onToggleJourney={handleToggleJourney}
        drawerOpen={drawerOpen}
      />

      {/* Bottom-Right Zoom, Compass, Measure & Scale Bar */}
      <MapControls
        zoom={camera.zoom}
        pointerWorld={pointerWorld}
        measureMode={measureMode}
        measurePoints={measurePoints}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetView={handleResetView}
        onToggleMeasure={() => {
          setMeasureMode((v) => {
            if (v) setMeasurePoints([]);
            return !v;
          });
        }}
        onUndoMeasure={() => setMeasurePoints((prev) => prev.slice(0, -1))}
        onClearMeasure={() => {
          setMeasureMode(false);
          setMeasurePoints([]);
        }}
        onOpen3D={() => setThreeDMode('world')}
      />
    </main>
  );
}
