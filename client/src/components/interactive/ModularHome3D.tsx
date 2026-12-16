import React, { Component, ErrorInfo, ReactNode, Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  PerspectiveCamera,
} from '@react-three/drei';
import * as THREE from 'three';
import { Eye, Maximize2, Minimize2, Moon, RotateCcw, Sun, ZoomIn, ZoomOut } from 'lucide-react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

export interface ModularHome3DProps {
  homeName: string;
  dimensions: {
    width: number;
    depth: number;
    height: number;
    modules: number;
    lShaped?: boolean;
  };
  exteriorFinishCode: string;
  roofDesignCode: string;
  windowsCode: string;
  interiorPackageCode: string;
  additionalFeatures: string[];
  fallbackImage?: string;
}

const EXTERIOR_PALETTES: Record<string, { wall: string; accent: string }> = {
  ext_natural_timber: { wall: '#A6845E', accent: '#C1AD91' },
  ext_dark_timber: { wall: '#3B3028', accent: '#B89D7A' },
  ext_charcoal_cladding: { wall: '#232423', accent: '#C1AD91' },
  ext_light_timber: { wall: '#D6C4A9', accent: '#8B7355' },
  ext_neutral_mineral: { wall: '#B7B1A6', accent: '#C1AD91' },
};

const INTERIOR_PALETTES: Record<string, { floor: string; wall: string }> = {
  int_scandi_minimal: { floor: '#DED6C8', wall: '#F5F3EE' },
  int_natural_oak: { floor: '#BC9F79', wall: '#EFECE4' },
  int_contemp_luxury: { floor: '#5A4A3D', wall: '#DDD7CD' },
};

const WINDOW_FRAME_COLORS: Record<string, string> = {
  win_charcoal_alu: '#222422',
  win_panoramic_slider: '#182820',
  win_warm_bronze: '#6F5D47',
};

interface ArchitecturalMeshProps {
  dimensions: ModularHome3DProps['dimensions'];
  exteriorFinishCode: string;
  roofDesignCode: string;
  windowsCode: string;
  interiorPackageCode: string;
  additionalFeatures: string[];
  nightMode: boolean;
  autoRotate: boolean;
}

const ArchitecturalVolume: React.FC<ArchitecturalMeshProps> = ({
  dimensions,
  exteriorFinishCode,
  roofDesignCode,
  windowsCode,
  interiorPackageCode,
  additionalFeatures,
  nightMode,
  autoRotate,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((_state, delta) => {
    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += delta * 0.16;
    }
  });

  const extColors =
    EXTERIOR_PALETTES[exteriorFinishCode] || EXTERIOR_PALETTES.ext_charcoal_cladding;
  const intColors =
    INTERIOR_PALETTES[interiorPackageCode] || INTERIOR_PALETTES.int_natural_oak;
  const frameColor = WINDOW_FRAME_COLORS[windowsCode] || '#222422';

  const w = Math.max(5.5, dimensions.width || 9);
  const d = Math.max(3.6, dimensions.depth || 5);
  const h = Math.max(3.0, dimensions.height || 3.4);
  const isTwoStorey = h > 4.4;
  const hasDeck = additionalFeatures.includes('feat_decking');
  const hasSolar = additionalFeatures.includes('feat_solar');
  const hasHeatPump = additionalFeatures.includes('feat_heat_pump');
  const isGabled = roofDesignCode === 'roof_gabled';
  const isSedum = roofDesignCode === 'roof_sedum';
  const isPanoramic = windowsCode === 'win_panoramic_slider';

  const solarPositions = useMemo(() => {
    const cols = Math.max(2, Math.floor(w / 2.2));
    return Array.from({ length: cols }, (_, i) => -w / 2 + 1.2 + i * 2.0);
  }, [w]);

  return (
    <group ref={groupRef}>
      {/* Helical Screw Pile Plinth / Foundation Base */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.4, 0.28, d + 0.4]} />
        <meshStandardMaterial color="#3A3C3A" roughness={0.9} />
      </mesh>

      {/* Main Timber Floor Slab */}
      <mesh position={[0, 0.34, 0]} receiveShadow>
        <boxGeometry args={[w - 0.1, 0.14, d - 0.1]} />
        <meshStandardMaterial color={intColors.floor} roughness={0.65} />
      </mesh>

      {/* Back Structural Timber Cladding Wall */}
      <mesh position={[0, 0.34 + h / 2, -d / 2 + 0.14]} castShadow receiveShadow>
        <boxGeometry args={[w, h, 0.28]} />
        <meshStandardMaterial color={extColors.wall} roughness={0.82} />
      </mesh>

      {/* Side Walls */}
      <mesh position={[-w / 2 + 0.14, 0.34 + h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.28, h, d]} />
        <meshStandardMaterial color={extColors.wall} roughness={0.82} />
      </mesh>
      <mesh position={[w / 2 - 0.14, 0.34 + h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.28, h, d]} />
        <meshStandardMaterial color={extColors.wall} roughness={0.82} />
      </mesh>

      {/* Interior Partition & Warm Oak Backing */}
      <mesh position={[w * 0.14, 0.34 + h / 2, -0.2]} castShadow>
        <boxGeometry args={[0.18, h - 0.2, d * 0.65]} />
        <meshStandardMaterial color={intColors.wall} roughness={0.75} />
      </mesh>

      {/* Front Glazed Facade + Framing */}
      <mesh position={[0, 0.34 + h / 2, d / 2 - 0.08]}>
        <boxGeometry
          args={[isPanoramic ? w - 0.55 : w * 0.72, h - 0.45, 0.06]}
        />
        <meshPhysicalMaterial
          color={nightMode ? '#FFE0B0' : '#A9C2C6'}
          transparent
          opacity={nightMode ? 0.58 : 0.38}
          roughness={0.08}
          metalness={0.12}
          transmission={0.35}
        />
      </mesh>

      {/* Mullions */}
      {[-w * 0.28, 0, w * 0.28].map((mx, idx) => (
        <mesh key={idx} position={[mx, 0.34 + h / 2, d / 2 - 0.05]} castShadow>
          <boxGeometry args={[0.09, h - 0.3, 0.12]} />
          <meshStandardMaterial color={frameColor} roughness={0.4} metalness={0.4} />
        </mesh>
      ))}

      {/* Optional L-Shaped Wing */}
      {dimensions.lShaped && (
        <group position={[w / 2 - 1.8, 0, d / 2 + 1.6]}>
          <mesh position={[0, 0.14, 0]} castShadow>
            <boxGeometry args={[3.8, 0.28, 3.6]} />
            <meshStandardMaterial color="#3A3C3A" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.34 + h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.6, h, 3.4]} />
            <meshStandardMaterial color={extColors.wall} roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.34 + h + 0.12, 0]} castShadow>
            <boxGeometry args={[4.1, 0.24, 3.9]} />
            <meshStandardMaterial color={extColors.accent} roughness={0.7} />
          </mesh>
        </group>
      )}

      {/* Second Floor Slab Accent if two-storey */}
      {isTwoStorey && (
        <mesh position={[0, 0.34 + h * 0.48, d / 2 - 0.02]} castShadow>
          <boxGeometry args={[w + 0.1, 0.22, 0.22]} />
          <meshStandardMaterial color={extColors.accent} roughness={0.7} />
        </mesh>
      )}

      {/* Roof Geometry */}
      {isGabled ? (
        <group position={[0, 0.34 + h, 0]}>
          <mesh position={[0, 0.65, -d * 0.26]} rotation={[0.42, 0, 0]} castShadow>
            <boxGeometry args={[w + 0.7, 0.18, d * 0.64]} />
            <meshStandardMaterial color="#182820" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.65, d * 0.26]} rotation={[-0.42, 0, 0]} castShadow>
            <boxGeometry args={[w + 0.7, 0.18, d * 0.64]} />
            <meshStandardMaterial color="#182820" roughness={0.65} />
          </mesh>
        </group>
      ) : (
        <group position={[0, 0.34 + h + 0.14, 0]}>
          {/* Natural Oak Under-Soffit */}
          <mesh position={[0, -0.09, 0.2]} castShadow>
            <boxGeometry args={[w + 0.75, 0.08, d + 0.95]} />
            <meshStandardMaterial color={extColors.accent} roughness={0.72} />
          </mesh>
          {/* Main Architectural Roof Fascia */}
          <mesh position={[0, 0.06, 0.1]} castShadow>
            <boxGeometry args={[w + 0.8, 0.22, d + 0.8]} />
            <meshStandardMaterial color={isSedum ? '#4B6043' : '#182820'} roughness={0.8} />
          </mesh>
        </group>
      )}

      {/* Optional Solar Panels */}
      {hasSolar && !isGabled && (
        <group position={[0, 0.34 + h + 0.36, -0.2]}>
          {solarPositions.map((px, i) => (
            <mesh key={i} position={[px, 0.08, 0]} rotation={[0.18, 0, 0]} castShadow>
              <boxGeometry args={[1.65, 0.05, d * 0.45]} />
              <meshStandardMaterial color="#101820" roughness={0.25} metalness={0.6} />
            </mesh>
          ))}
        </group>
      )}

      {/* Optional Cantilevered Outdoor Timber Deck */}
      {hasDeck && (
        <mesh position={[-0.4, 0.24, d / 2 + 1.35]} receiveShadow castShadow>
          <boxGeometry args={[w * 0.85, 0.14, 2.5]} />
          <meshStandardMaterial color="#B99E7B" roughness={0.78} />
        </mesh>
      )}

      {/* Optional Heat Pump Unit */}
      {hasHeatPump && (
        <mesh position={[-w / 2 - 0.55, 0.55, -d / 2 + 0.8]} castShadow>
          <boxGeometry args={[0.45, 0.82, 0.95]} />
          <meshStandardMaterial color="#2C302E" roughness={0.5} metalness={0.3} />
        </mesh>
      )}

      {/* Warm Interior Illumination */}
      <pointLight
        position={[0, 0.34 + h * 0.65, 0]}
        intensity={nightMode ? 12 : 3.2}
        distance={14}
        color="#FFCF94"
      />
    </group>
  );
};

interface CanvasErrorBoundaryProps {
  onError: () => void;
  children: ReactNode;
}

class CanvasErrorBoundary extends Component<CanvasErrorBoundaryProps, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(_err: Error, _info: ErrorInfo) {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export const ModularHome3D: React.FC<ModularHome3DProps> = ({
  homeName,
  dimensions,
  exteriorFinishCode,
  roofDesignCode,
  windowsCode,
  interiorPackageCode,
  additionalFeatures,
  fallbackImage,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const [nightMode, setNightMode] = useState(false);
  const [interiorView, setInteriorView] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [useImageFallback, setUseImageFallback] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen().catch(() => undefined);
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen().catch(() => undefined);
      setIsFullscreen(false);
    }
  };

  const resetCamera = () => {
    setInteriorView(false);
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  const zoomBy = (factor: number) => {
    if (!controlsRef.current) return;
    const cam = controlsRef.current.object;
    const target = controlsRef.current.target;
    const dir = cam.position.clone().sub(target).multiplyScalar(factor);
    cam.position.copy(target.clone().add(dir));
    controlsRef.current.update();
  };

  return (
    <div
      ref={containerRef}
      className={`relative bg-[#E8E3D9] overflow-hidden select-none ${
        isFullscreen ? 'w-screen h-screen' : 'w-full h-[460px] lg:h-[620px] border border-charcoal/15'
      }`}
    >
      {/* Top Left Architectural Label */}
      <div className="absolute top-4 left-4 z-20 flex flex-wrap items-center gap-2 pointer-events-none">
        <span className="bg-forest/90 text-ivory text-[10px] uppercase tracking-[0.2em] px-3 py-1.5 backdrop-blur-sm">
          {homeName} · Conceptual 3D Massing
        </span>
        <span className="bg-ivory/90 text-charcoal text-[10px] tracking-wider px-2.5 py-1.5 border border-charcoal/15">
          Illustrative Only — Not Structural Engineering
        </span>
      </div>

      {/* Top Right Toolbar */}
      <div className="absolute top-4 right-4 z-20 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setNightMode(!nightMode)}
          className="px-3 py-2 bg-ivory/95 border border-charcoal/15 text-forest text-xs inline-flex items-center gap-1.5 hover:bg-forest hover:text-ivory transition-colors"
          title="Toggle Day / Twilight Lighting"
        >
          {nightMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{nightMode ? 'Daylight' : 'Twilight'}</span>
        </button>

        <button
          type="button"
          onClick={() => setInteriorView(!interiorView)}
          className={`px-3 py-2 border text-xs inline-flex items-center gap-1.5 transition-colors ${
            interiorView
              ? 'bg-forest text-ivory border-forest'
              : 'bg-ivory/95 border-charcoal/15 text-forest hover:bg-forest hover:text-ivory'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{interiorView ? 'Exterior' : 'Interior View'}</span>
        </button>

        {fallbackImage && (
          <button
            type="button"
            onClick={() => setUseImageFallback(!useImageFallback)}
            className="px-3 py-2 bg-ivory/95 border border-charcoal/15 text-forest text-xs hover:bg-forest hover:text-ivory transition-colors"
          >
            {useImageFallback ? '3D View' : 'Photo Preview'}
          </button>
        )}

        <button
          type="button"
          onClick={toggleFullscreen}
          className="p-2 bg-ivory/95 border border-charcoal/15 text-forest hover:bg-forest hover:text-ivory transition-colors"
          title="Fullscreen Preview"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Bottom Camera Controls */}
      {!useImageFallback && (
        <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoRotate(!autoRotate)}
            className={`px-3 py-2 border text-[11px] uppercase tracking-wider transition-colors ${
              autoRotate
                ? 'bg-forest text-ivory border-forest'
                : 'bg-ivory/95 border-charcoal/15 text-forest'
            }`}
          >
            360° Orbit {autoRotate ? 'On' : 'Off'}
          </button>
          <button
            type="button"
            onClick={() => zoomBy(0.84)}
            className="p-2 bg-ivory/95 border border-charcoal/15 text-forest hover:bg-forest hover:text-ivory"
            aria-label="Zoom in 3D model"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => zoomBy(1.18)}
            className="p-2 bg-ivory/95 border border-charcoal/15 text-forest hover:bg-forest hover:text-ivory"
            aria-label="Zoom out 3D model"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={resetCamera}
            className="p-2 bg-ivory/95 border border-charcoal/15 text-forest hover:bg-forest hover:text-ivory"
            aria-label="Reset camera"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      )}

      {useImageFallback && fallbackImage ? (
        <div className="w-full h-full relative">
          <img
            src={fallbackImage}
            alt={homeName}
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-4 left-4 bg-forest/90 text-ivory text-xs px-3 py-2">
            Illustrative architectural photography view
          </div>
        </div>
      ) : (
        <CanvasErrorBoundary onError={() => setUseImageFallback(true)}>
          <Canvas shadows dpr={[1, 2]} className="w-full h-full">
            <color attach="background" args={[nightMode ? '#141D18' : '#ECE8DF']} />
            <fog attach="fog" args={[nightMode ? '#141D18' : '#ECE8DF', 22, 58]} />

            <PerspectiveCamera
              makeDefault
              position={interiorView ? [0, 1.9, 1.4] : [13.5, 7.2, 14.5]}
              fov={interiorView ? 58 : 38}
            />

            <ambientLight intensity={nightMode ? 0.45 : 0.78} />
            <hemisphereLight
              args={[
                nightMode ? '#52688A' : '#F8F5EE',
                nightMode ? '#1B2820' : '#C8C1B4',
                nightMode ? 0.45 : 0.65,
              ]}
            />
            <directionalLight
              position={[12, 18, 10]}
              intensity={nightMode ? 0.65 : 1.55}
              castShadow
              shadow-mapSize={[1024, 1024]}
              color={nightMode ? '#9BB3D4' : '#FFF7E9'}
            />

            <Suspense fallback={null}>
              <ArchitecturalVolume
                dimensions={dimensions}
                exteriorFinishCode={exteriorFinishCode}
                roofDesignCode={roofDesignCode}
                windowsCode={windowsCode}
                interiorPackageCode={interiorPackageCode}
                additionalFeatures={additionalFeatures}
                nightMode={nightMode}
                autoRotate={autoRotate && !interiorView}
              />
              <ContactShadows
                position={[0, 0.01, 0]}
                opacity={0.42}
                scale={34}
                blur={2.1}
                far={8}
              />
              {/* Procedural IBL avoids external HDRI CDN requests in restricted/offline builds */}
              <Environment resolution={256} frames={1}>
                <Lightformer
                  form="rect"
                  intensity={nightMode ? 0.8 : 2.2}
                  color={nightMode ? '#7B95BD' : '#FFF9F0'}
                  position={[0, 10, 0]}
                  rotation={[Math.PI / 2, 0, 0]}
                  scale={[24, 24, 1]}
                />
                <Lightformer
                  form="rect"
                  intensity={nightMode ? 0.45 : 1.4}
                  color={nightMode ? '#33485E' : '#DCE4E7'}
                  position={[-12, 4, 8]}
                  rotation={[0, Math.PI / 2, 0]}
                  scale={[18, 8, 1]}
                />
                <Lightformer
                  form="rect"
                  intensity={nightMode ? 0.4 : 1.1}
                  color="#EFE7D8"
                  position={[12, 3, -6]}
                  rotation={[0, -Math.PI / 2, 0]}
                  scale={[18, 8, 1]}
                />
              </Environment>
            </Suspense>

            {/* Architectural Nordic Ground Meadow */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
              <planeGeometry args={[120, 120]} />
              <meshStandardMaterial color={nightMode ? '#18241C' : '#D5D1C5'} roughness={1} />
            </mesh>

            <OrbitControls
              ref={controlsRef}
              target={interiorView ? [0, 1.6, -2.5] : [0, 1.6, 0]}
              enableDamping
              dampingFactor={0.08}
              minDistance={interiorView ? 0.5 : 6}
              maxDistance={32}
              maxPolarAngle={Math.PI / 2 - 0.04}
            />
          </Canvas>
        </CanvasErrorBoundary>
      )}
    </div>
  );
};
