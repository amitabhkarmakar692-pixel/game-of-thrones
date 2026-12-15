import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowLeft,
  Building2,
  ChevronDown,
  ChevronUp,
  Compass,
  Globe,
  Moon,
  Sun,
  Sunrise,
  Trees,
} from 'lucide-react';
import { LOCATION_BY_ID, LOCATIONS } from '../data/locations';
import { MapLocation, RouteResult } from '../data/types';
import { buildCityDioramaScene, DioramaBuildResult } from '../three/dioramaBuilder';
import { createProceduralTextures } from '../three/proceduralTextures';
import { build3DWorldScene, World3DBuildResult } from '../three/worldBuilder';
import { mapToWorld3D } from '../utils/terrain3d';

export type ThreeDMode = 'world' | 'diorama';
export type TimeOfDay = 'day' | 'golden' | 'dusk';

interface World3DViewProps {
  initialMode: ThreeDMode;
  focusedLocationId: string;
  activeRoute: RouteResult | null;
  onSelectLocationId: (locationId: string) => void;
  onBackTo2D: () => void;
}

interface CameraPreset {
  id: string;
  label: string;
  pos: [number, number, number];
  target: [number, number, number];
}

const FEATURED_3D_IDS = [
  'kings-landing',
  'winterfell',
  'highgarden',
  'braavos',
  'oldtown',
  'castle-black',
  'dragonstone',
  'meereen',
  'the-eyrie',
  'sunspear',
  'casterly-rock',
];

const WORLD_CAMERA_PRESETS: CameraPreset[] = [
  { id: 'overview', label: 'Known World', pos: [-26, 98, 128], target: [-16, 2, 10] },
  { id: 'westeros', label: 'Westeros', pos: [-66, 56, 86], target: [-64, 2, 16] },
  { id: 'the-wall', label: 'The Wall', pos: [-70, 26, -12], target: [-68, 3, -48] },
  { id: 'crownlands', label: 'Crownlands', pos: [-40, 28, 56], target: [-56, 2, 20] },
  { id: 'essos', label: 'Essos & Valyria', pos: [34, 62, 108], target: [28, 2, 34] },
];

function getDioramaCameraPresets(loc: MapLocation): CameraPreset[] {
  const isAlpine = loc.id === 'the-eyrie';
  const castleY = isAlpine ? 18 : 11;
  return [
    { id: 'overview', label: 'Overview', pos: [48, 36, 58], target: [-2, 6, -4] },
    { id: 'castle', label: 'Castle Keep', pos: [22, castleY + 14, 6], target: [0, castleY, -24] },
    { id: 'gardens', label: 'Royal Gardens', pos: [-4, 17, 26], target: [-24, 4, 4] },
    { id: 'town', label: 'Town & Roads', pos: [44, 18, 42], target: [12, 4, 14] },
    {
      id: 'harbor',
      label: loc.isPort ? 'Harbor & Ships' : 'River Bridge',
      pos: [-28, 20, 84],
      target: [4, 4, 38],
    },
  ];
}

// Pre-allocated scratch vectors to guarantee zero per-frame garbage collection
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();
const _moveForward = new THREE.Vector3();
const _moveRight = new THREE.Vector3();
const _worldUp = new THREE.Vector3(0, 1, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const World3DView: React.FC<World3DViewProps> = ({
  initialMode,
  focusedLocationId,
  activeRoute,
  onSelectLocationId,
  onBackTo2D,
}) => {
  const [mode, setMode] = useState<ThreeDMode>(initialMode);
  const [locationId, setLocationId] = useState<string>(
    LOCATION_BY_ID[focusedLocationId] ? focusedLocationId : 'kings-landing'
  );
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('day');
  const [activePresetId, setActivePresetId] = useState<string>('overview');
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [hoveredWorldName, setHoveredWorldName] = useState<string | null>(null);

  const currentLocation = useMemo(
    () => LOCATION_BY_ID[locationId] ?? LOCATION_BY_ID['kings-landing'],
    [locationId]
  );

  const cameraPresets = useMemo(
    () => (mode === 'world' ? WORLD_CAMERA_PRESETS : getDioramaCameraPresets(currentLocation)),
    [mode, currentLocation]
  );

  const mountRef = useRef<HTMLDivElement | null>(null);
  const onSelectLocationRef = useRef(onSelectLocationId);
  onSelectLocationRef.current = onSelectLocationId;

  // Imperative scene control handles so React state changes never tear down WebGLRenderer
  const controllerRef = useRef<{
    setModeAndLocation: (nextMode: ThreeDMode, loc: MapLocation, route: RouteResult | null) => void;
    applyLighting: (tod: TimeOfDay, currentMode: ThreeDMode, loc: MapLocation) => void;
    flyToPreset: (preset: CameraPreset) => void;
  } | null>(null);

  // Sync external focusedLocationId if changed while mounted
  useEffect(() => {
    if (focusedLocationId && LOCATION_BY_ID[focusedLocationId]) {
      setLocationId(focusedLocationId);
    }
  }, [focusedLocationId]);

  // Mount Three.js WebGLRenderer, Lights, RoomEnvironment, OrbitControls ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xbadbf2);
    scene.fog = new THREE.FogExp2(0xbadbf2, 0.0022);

    // Mandatory studio environment reflections via RoomEnvironment + PMREMGenerator on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.42;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      46,
      (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight),
      0.5,
      1400
    );

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.minPolarAngle = 0.14;
    controls.minDistance = 12;
    controls.maxDistance = 260;

    // Balanced 3-Point Warm/Cool Outdoor Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xcbe8ff, 0x6f5d49, 0.85);
    hemiLight.position.set(0, 120, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.15);
    keyLight.position.set(78, 118, 64);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 10;
    keyLight.shadow.camera.far = 320;
    keyLight.shadow.camera.left = -95;
    keyLight.shadow.camera.right = 95;
    keyLight.shadow.camera.top = 95;
    keyLight.shadow.camera.bottom = -95;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8ec5ff, 0.55);
    rimLight.position.set(-85, 60, -75);
    scene.add(rimLight);

    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
    const contentGroup = new THREE.Group();
    scene.add(contentGroup);

    let activeWorld: World3DBuildResult | null = null;
    let activeDiorama: DioramaBuildResult | null = null;
    let interactables: THREE.Object3D[] = [];
    let currentSceneMode: ThreeDMode = initialMode;

    // On-demand render scheduler with software-WebGL fenceSync afterDraw pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    // Smooth exponential camera transition state (cancelled immediately when user drags)
    let transitionActive = false;
    let lastTransitionTime = performance.now();

    // Active WASD/arrow flight keys
    const pressedKeys = new Set<string>();

    let suppressControlsChange = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 45);
        return;
      }
      let polls = 0;
      const poll = () => {
        if (disposed) return;
        polls++;
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED && polls < 18) {
          frameId = window.setTimeout(poll, 8);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 40);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.08, Math.max(0.001, (now - lastTransitionTime) / 1000));
        lastTransitionTime = now;

        // Keyboard WASD / Arrow smooth camera navigation
        if (pressedKeys.size > 0) {
          transitionActive = false;
          const speed = (currentSceneMode === 'world' ? 75 : 34) * dt;
          camera.getWorldDirection(_moveForward);
          _moveForward.y = 0;
          if (_moveForward.lengthSq() > 1e-6) _moveForward.normalize();
          _moveRight.crossVectors(_moveForward, _worldUp).normalize();

          if (pressedKeys.has('KeyW') || pressedKeys.has('ArrowUp')) {
            camera.position.addScaledVector(_moveForward, speed);
            controls.target.addScaledVector(_moveForward, speed);
          }
          if (pressedKeys.has('KeyS') || pressedKeys.has('ArrowDown')) {
            camera.position.addScaledVector(_moveForward, -speed);
            controls.target.addScaledVector(_moveForward, -speed);
          }
          if (pressedKeys.has('KeyD') || pressedKeys.has('ArrowRight')) {
            camera.position.addScaledVector(_moveRight, speed);
            controls.target.addScaledVector(_moveRight, speed);
          }
          if (pressedKeys.has('KeyA') || pressedKeys.has('ArrowLeft')) {
            camera.position.addScaledVector(_moveRight, -speed);
            controls.target.addScaledVector(_moveRight, -speed);
          }
          renderDirty = true;
        }

        // Exponentially damped scripted camera transitions
        if (transitionActive) {
          if (isSoftwareGl) {
            camera.position.copy(_camGoalPos);
            controls.target.copy(_camGoalTarget);
            transitionActive = false;
          } else {
            const alpha = 1 - Math.exp(-6.5 * dt);
            camera.position.lerp(_camGoalPos, alpha);
            controls.target.lerp(_camGoalTarget, alpha);
            if (
              camera.position.distanceToSquared(_camGoalPos) < 0.08 &&
              controls.target.distanceToSquared(_camGoalTarget) < 0.08
            ) {
              camera.position.copy(_camGoalPos);
              controls.target.copy(_camGoalTarget);
              transitionActive = false;
            } else {
              renderDirty = true;
            }
          }
        }

        suppressControlsChange = true;
        controls.update();
        suppressControlsChange = false;
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || transitionActive || pressedKeys.size > 0) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    const applyLighting = (tod: TimeOfDay, sceneMode: ThreeDMode, loc: MapLocation) => {
      const dioramaBiomeSky = activeDiorama ? activeDiorama.layout.biome.skyDay : 0xb8daf2;
      const dioramaBiomeFog = activeDiorama ? activeDiorama.layout.biome.fogDay : 0xc6e2f5;

      if (tod === 'day') {
        const bg = sceneMode === 'world' ? 0xadd4ee : dioramaBiomeSky;
        const fogCol = sceneMode === 'world' ? 0xbadcf2 : dioramaBiomeFog;
        scene.background = new THREE.Color(bg);
        scene.fog = new THREE.FogExp2(fogCol, sceneMode === 'world' ? 0.0016 : 0.0042);
        scene.environmentIntensity = 0.42;
        keyLight.color.setHex(0xfff1d6);
        keyLight.intensity = 2.05;
        keyLight.position.set(78, 118, 64);
        hemiLight.color.setHex(0xcbe8ff);
        hemiLight.groundColor.setHex(0x61503e);
        hemiLight.intensity = 0.72;
        rimLight.color.setHex(0x8ec5ff);
        rimLight.intensity = 0.48;
        renderer.toneMappingExposure = 1.0;
        if (activeDiorama) {
          for (const em of activeDiorama.emissiveMaterials) em.emissiveIntensity = 0.35;
          for (const pl of activeDiorama.pointLights) pl.intensity = 0;
        }
      } else if (tod === 'golden') {
        scene.background = new THREE.Color(0xe89b5a);
        scene.fog = new THREE.FogExp2(0xdf9559, sceneMode === 'world' ? 0.0019 : 0.0048);
        scene.environmentIntensity = 0.3;
        keyLight.color.setHex(0xff9842);
        keyLight.intensity = 2.35;
        keyLight.position.set(-105, 40, 72);
        hemiLight.color.setHex(0xffcb94);
        hemiLight.groundColor.setHex(0x3f2a2f);
        hemiLight.intensity = 0.58;
        rimLight.color.setHex(0x6d7ebd);
        rimLight.intensity = 0.55;
        renderer.toneMappingExposure = 0.98;
        if (activeDiorama) {
          for (const em of activeDiorama.emissiveMaterials) em.emissiveIntensity = 1.4;
          for (const pl of activeDiorama.pointLights) pl.intensity = 32;
        }
      } else {
        // Starlit Dusk with deep midnight indigo sky & warm glowing castle windows, lanterns & hearth lights
        scene.background = new THREE.Color(0x0d182d);
        scene.fog = new THREE.FogExp2(0x101e36, sceneMode === 'world' ? 0.0022 : 0.0056);
        scene.environmentIntensity = 0.1;
        keyLight.color.setHex(0x85b4ff);
        keyLight.intensity = 0.95;
        keyLight.position.set(-64, 96, -54);
        hemiLight.color.setHex(0x355382);
        hemiLight.groundColor.setHex(0x121926);
        hemiLight.intensity = 0.45;
        rimLight.color.setHex(0xf59e0b);
        rimLight.intensity = 0.4;
        renderer.toneMappingExposure = 1.05;
        if (activeDiorama) {
          for (const em of activeDiorama.emissiveMaterials) em.emissiveIntensity = 2.6;
          for (const pl of activeDiorama.pointLights) pl.intensity = 85;
        }
      }
      void loc;
      requestRender();
    };

    const clearContent = () => {
      if (activeWorld) {
        contentGroup.remove(activeWorld.root);
        activeWorld.dispose();
        activeWorld = null;
      }
      if (activeDiorama) {
        contentGroup.remove(activeDiorama.root);
        activeDiorama.dispose();
        activeDiorama = null;
      }
      interactables = [];
    };

    const setModeAndLocation = (
      nextMode: ThreeDMode,
      loc: MapLocation,
      route: RouteResult | null
    ) => {
      clearContent();
      currentSceneMode = nextMode;
      transitionActive = false;

      if (nextMode === 'world') {
        activeWorld = build3DWorldScene(textures, route, isSoftwareGl);
        contentGroup.add(activeWorld.root);
        interactables = activeWorld.interactables;
        controls.minDistance = 24;
        controls.maxDistance = 280;

        // Frame the selected location or full Westeros/Essos overview
        const preset = WORLD_CAMERA_PRESETS[0];
        suppressControlsChange = true;
        camera.position.set(...preset.pos);
        controls.target.set(...preset.target);
        controls.update();
        suppressControlsChange = false;
      } else {
        activeDiorama = buildCityDioramaScene(loc, textures, isSoftwareGl);
        contentGroup.add(activeDiorama.root);
        controls.minDistance = 14;
        controls.maxDistance = 135;

        const preset = getDioramaCameraPresets(loc)[0];
        suppressControlsChange = true;
        camera.position.set(...preset.pos);
        controls.target.set(...preset.target);
        controls.update();
        suppressControlsChange = false;
      }

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
    };

    const flyToPreset = (preset: CameraPreset) => {
      _camGoalPos.set(...preset.pos);
      _camGoalTarget.set(...preset.target);
      if (isSoftwareGl) {
        transitionActive = false;
        suppressControlsChange = true;
        camera.position.copy(_camGoalPos);
        controls.target.copy(_camGoalTarget);
        controls.update();
        suppressControlsChange = false;
        requestRender();
      } else {
        transitionActive = true;
        lastTransitionTime = performance.now();
        requestRender();
      }
    };

    controllerRef.current = {
      setModeAndLocation,
      applyLighting,
      flyToPreset,
    };

    // OrbitControls events
    const onControlsStart = () => {
      transitionActive = false;
    };
    const onControlsChange = () => {
      if (!suppressControlsChange) requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    // Raycast click & throttled hover on 3D World miniature castles
    const raycaster = new THREE.Raycaster();
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverTime = 0;

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (currentSceneMode !== 'world' || interactables.length === 0) return;
      const now = performance.now();
      if (now - lastHoverTime < 65) return;
      lastHoverTime = now;

      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      if (hits.length > 0) {
        const name = String(hits[0].object.userData?.locationName ?? '');
        renderer.domElement.style.cursor = 'pointer';
        setHoveredWorldName(name || null);
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredWorldName(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (currentSceneMode !== 'world' || interactables.length === 0) return;
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moved > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(interactables, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData?.locationId as string | undefined;
        const loc = hitId ? LOCATION_BY_ID[hitId] : undefined;
        if (loc) {
          setLocationId(loc.id);
          onSelectLocationRef.current(loc.id);
          const target3 = mapToWorld3D(loc, 2.2);
          flyToPreset({
            id: 'focus',
            label: loc.name,
            pos: [target3.x + 14, 24, target3.z + 28],
            target: [target3.x, target3.y, target3.z],
          });
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Resize listener
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    // Keyboard WASD/Arrow flight + 'H' to toggle dock collapse
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((v) => !v);
        return;
      }
      if (
        e.code === 'KeyW' ||
        e.code === 'KeyA' ||
        e.code === 'KeyS' ||
        e.code === 'KeyD' ||
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight'
      ) {
        pressedKeys.add(e.code);
        lastTransitionTime = performance.now();
        requestRender();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      pressedKeys.delete(e.code);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Initial scene build
    const startLoc = LOCATION_BY_ID[focusedLocationId] ?? LOCATION_BY_ID['kings-landing'];
    setModeAndLocation(initialMode, startLoc, activeRoute);
    applyLighting('day', initialMode, startLoc);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      controls.dispose();
      clearContent();
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      controllerRef.current = null;
    };
    // Mount WebGLRenderer exactly once so React HUD updates never tear down the canvas
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update 3D scene when mode, selected stronghold, or active route changes
  const firstRunRef = useRef(true);
  useEffect(() => {
    if (firstRunRef.current) {
      firstRunRef.current = false;
      return;
    }
    const ctrl = controllerRef.current;
    if (!ctrl) return;
    ctrl.setModeAndLocation(mode, currentLocation, activeRoute);
    setActivePresetId('overview');
  }, [mode, currentLocation, activeRoute]);

  // Apply lighting after mount, scene rebuild, or time-of-day toggle (triggers a single clean render)
  const lightingFirstRunRef = useRef(true);
  useEffect(() => {
    if (lightingFirstRunRef.current) {
      lightingFirstRunRef.current = false;
      return;
    }
    const ctrl = controllerRef.current;
    if (!ctrl) return;
    ctrl.applyLighting(timeOfDay, mode, currentLocation);
  }, [timeOfDay, mode, currentLocation, activeRoute]);

  const handleSelectPreset = useCallback((preset: CameraPreset) => {
    setActivePresetId(preset.id);
    controllerRef.current?.flyToPreset(preset);
  }, []);

  const handleLocationSwitch = useCallback(
    (id: string) => {
      setLocationId(id);
      onSelectLocationId(id);
    },
    [onSelectLocationId]
  );

  const isDarkHud = timeOfDay === 'dusk';

  return (
    <div
      data-testid="world-3d-viewport"
      data-3d-mode={mode}
      data-3d-location={currentLocation.id}
      data-3d-time={timeOfDay}
      className="relative h-full w-full overflow-hidden bg-[#b7dcf2]"
    >
      {/* Dedicated Empty WebGL Canvas Mount Container (never shares children with React HUD) */}
      <div
        ref={mountRef}
        className="h-full w-full"
        aria-label={
          mode === 'world'
            ? '3D Relief Map of Westeros and Essos'
            : `3D Castle, Houses, Roads, and Gardens of ${currentLocation.name}`
        }
      />

      {/* Minimal Top-Left Navigation & Title Badge (Unobstructed Center Viewport, Solid Surface — No Backdrop Blur!) */}
      <div className="pointer-events-none fixed left-4 top-4 z-30 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onBackTo2D}
          aria-label="Back to 2D Map"
          className={`pointer-events-auto flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold shadow-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
            isDarkHud
              ? 'border-slate-700 bg-slate-900 text-white hover:bg-slate-800'
              : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
          }`}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>2D Map</span>
        </button>

        <div
          className={`pointer-events-auto flex items-center gap-2.5 rounded-lg border px-3.5 py-2 shadow-md ${
            isDarkHud
              ? 'border-slate-700 bg-slate-900 text-white'
              : 'border-slate-200 bg-white text-slate-900'
          }`}
        >
          <div>
            <div className="font-display text-sm font-bold leading-tight">
              {mode === 'world' ? 'Westeros & Essos · 3D Atlas' : currentLocation.name}
            </div>
            <div className={`text-[11px] leading-tight ${isDarkHud ? 'text-slate-400' : 'text-slate-500'}`}>
              {mode === 'world'
                ? hoveredWorldName
                  ? `Click to focus: ${hoveredWorldName}`
                  : 'Drag to orbit · Scroll to zoom · Click any 3D castle'
                : `${currentLocation.regionName} · ${currentLocation.house}`}
            </div>
          </div>
          {mode === 'world' && (
            <button
              type="button"
              onClick={() => setMode('diorama')}
              className="ml-1 flex items-center gap-1 rounded-md bg-[#1a73e8] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#1557b0]"
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>Enter {currentLocation.name}</span>
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion, Solid Surface, No Pulsating Dots) */}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-30 flex w-[min(920px,94vw)] -translate-x-1/2 flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          aria-expanded={!dockCollapsed}
          aria-label={dockCollapsed ? 'Show 3D controls' : 'Hide 3D controls'}
          className={`pointer-events-auto mb-1.5 flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold shadow-sm transition-colors ${
            isDarkHud
              ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {dockCollapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          <span>{dockCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
        </button>

        {!dockCollapsed && (
          <div
            role="region"
            aria-label="3D exploration controls"
            className={`pointer-events-auto w-full rounded-xl border p-2.5 shadow-xl ${
              isDarkHud
                ? 'border-slate-700 bg-slate-900 text-slate-100'
                : 'border-slate-200 bg-white text-slate-800'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* 1. 3D Mode Toggle (World Relief vs Close-Up Castle, Town & Gardens) */}
              <div
                role="group"
                aria-label="3D view scale"
                className={`flex items-center rounded-lg p-0.5 ${
                  isDarkHud ? 'bg-slate-800' : 'bg-slate-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setMode('world')}
                  aria-pressed={mode === 'world'}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    mode === 'world'
                      ? 'bg-[#1a73e8] text-white shadow-sm'
                      : isDarkHud
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>3D World Map</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('diorama')}
                  aria-pressed={mode === 'diorama'}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    mode === 'diorama'
                      ? 'bg-[#1a73e8] text-white shadow-sm'
                      : isDarkHud
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Trees className="h-3.5 w-3.5" />
                  <span>3D Castle &amp; Gardens</span>
                </button>
              </div>

              {/* 2. Stronghold / City Selector (All 47 Locations Available in 3D!) */}
              <div className="flex items-center gap-1.5">
                <label htmlFor="select-3d-location" className="sr-only">
                  Choose stronghold to inspect in 3D
                </label>
                <select
                  id="select-3d-location"
                  value={locationId}
                  onChange={(e) => {
                    handleLocationSwitch(e.target.value);
                    if (mode === 'world') {
                      const loc = LOCATION_BY_ID[e.target.value];
                      if (loc) {
                        const target3 = mapToWorld3D(loc, 2.2);
                        controllerRef.current?.flyToPreset({
                          id: 'focus',
                          label: loc.name,
                          pos: [target3.x + 14, 24, target3.z + 28],
                          target: [target3.x, target3.y, target3.z],
                        });
                      }
                    }
                  }}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isDarkHud
                      ? 'border-slate-700 bg-slate-800 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                >
                  <optgroup label="Featured 3D Strongholds">
                    {FEATURED_3D_IDS.map((id) => {
                      const loc = LOCATION_BY_ID[id];
                      return loc ? (
                        <option key={loc.id} value={loc.id}>
                          {loc.name} ({loc.regionName})
                        </option>
                      ) : null;
                    })}
                  </optgroup>
                  <optgroup label="All 47 Canon Locations">
                    {LOCATIONS.filter((l) => !FEATURED_3D_IDS.includes(l.id)).map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name} ({loc.regionName})
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              {/* 3. Time-of-Day Lighting Switcher */}
              <div
                role="group"
                aria-label="Lighting preset"
                className={`flex items-center rounded-lg p-0.5 ${
                  isDarkHud ? 'bg-slate-800' : 'bg-slate-100'
                }`}
              >
                {(
                  [
                    { id: 'day', label: 'Day', Icon: Sun },
                    { id: 'golden', label: 'Golden', Icon: Sunrise },
                    { id: 'dusk', label: 'Dusk', Icon: Moon },
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const active = timeOfDay === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setTimeOfDay(id)}
                      aria-pressed={active}
                      className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#1a73e8] text-white'
                          : isDarkHud
                          ? 'text-slate-300 hover:text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Camera View Tour Buttons */}
            <div
              className={`mt-2 flex flex-wrap items-center justify-between gap-2 border-t pt-2 ${
                isDarkHud ? 'border-slate-800' : 'border-slate-100'
              }`}
            >
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Camera presets">
                <Compass
                  className={`h-3.5 w-3.5 shrink-0 ${isDarkHud ? 'text-slate-400' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                {cameraPresets.map((preset) => {
                  const active = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      aria-pressed={active}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? isDarkHud
                            ? 'bg-blue-600 text-white'
                            : 'bg-blue-50 text-[#1a73e8] ring-1 ring-blue-200'
                          : isDarkHud
                          ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <span className={`hidden text-[11px] lg:inline ${isDarkHud ? 'text-slate-400' : 'text-slate-400'}`}>
                Drag to orbit · Right-drag or WASD to move · Scroll to zoom
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
