import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { buildOpticalRig, type RigFinish } from '../three/buildOpticalRig';
import { EditorialImage } from './EditorialImage';

type CameraPreset = 'iso' | 'top' | 'side' | 'reset';

interface OpticalRigViewerProps {
  title?: string;
  subtitle?: string;
  heightClass?: string;
  sourceType?: 'optical-rig' | 'glb-url' | 'image-only';
  modelUrl?: string;
  thumbnailSrc?: string;
  defaultFinish?: RigFinish;
}

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  iso: { pos: [4.6, 3.3, 4.9], target: [0, 0.95, 0] },
  top: { pos: [0.01, 6.2, 0.9], target: [0, 0.9, 0] },
  side: { pos: [5.8, 1.45, 0.01], target: [0, 0.95, 0] },
  reset: { pos: [4.6, 3.3, 4.9], target: [0, 0.95, 0] },
};

const FINISH_OPTIONS: Array<{ id: RigFinish; label: string }> = [
  { id: 'matte', label: 'Lab Matte' },
  { id: 'titanium', label: 'Titanium' },
  { id: 'wireframe', label: 'Wireframe' },
];

// Reusable math helpers outside render loop
const _goalPos = new THREE.Vector3();
const _goalTarget = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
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

export function OpticalRigViewer({
  title = 'Lumina Optical Rig · Interactive 3D Model',
  subtitle = 'Procedural multi-part prototype · Drag to orbit, scroll to zoom',
  heightClass = 'h-[480px] md:h-[560px]',
  sourceType = 'optical-rig',
  modelUrl = '',
  thumbnailSrc = '',
  defaultFinish = 'matte',
}: OpticalRigViewerProps) {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [explode, setExplode] = useState(0);
  const [finish, setFinish] = useState<RigFinish>(defaultFinish);
  const [activePreset, setActivePreset] = useState<CameraPreset>('iso');
  const [controlsOpen, setControlsOpen] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [loadStatus, setLoadStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [loadError, setLoadError] = useState('');

  // Mutable refs so React UI changes never tear down WebGLRenderer
  const targetExplodeRef = useRef(0);
  const finishRef = useRef<RigFinish>(defaultFinish);
  const requestRenderRef = useRef<() => void>(() => {});
  const startPresetTransitionRef = useRef<(preset: CameraPreset) => void>(() => {});

  useEffect(() => {
    setFinish(defaultFinish);
    setExplode(0);
    setActivePreset('iso');
  }, [defaultFinish, sourceType, modelUrl]);

  useEffect(() => {
    targetExplodeRef.current = explode;
    requestRenderRef.current();
  }, [explode]);

  useEffect(() => {
    finishRef.current = finish;
    requestRenderRef.current();
  }, [finish]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setControlsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (sourceType === 'image-only') return;
    const mount = canvasMountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareGl();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mount.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const width = Math.max(1, mount.clientWidth);
    const height = Math.max(1, mount.clientHeight);
    renderer.setSize(width, height, false);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#eceee9');
    scene.fog = new THREE.Fog('#eceee9', 14, 30);

    // Studio environment reflection via RoomEnvironment on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.iso.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.iso.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.6;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.update();

    // 3-point warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight('#dce7f5', '#8c8a84', 1.1);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff5e6', 2.4);
    keyLight.position.set(5.5, 8.2, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#c4daf8', 1.15);
    rimLight.position.set(-5.0, 4.5, -4.5);
    scene.add(rimLight);

    // Subtle matte gallery ground ring plane below contact shadow
    const floorGeo = new THREE.CircleGeometry(14, 48);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#e5e7e2',
      roughness: 0.94,
      metalness: 0,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.01;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    const isProceduralRig = sourceType === 'optical-rig' || !modelUrl.trim();
    let rig: ReturnType<typeof buildOpticalRig> | null = null;
    let gltfRoot: THREE.Object3D | null = null;
    let gltfWireframeApplied = false;

    const applyGltfFinish = (nextFinish: RigFinish) => {
      if (!gltfRoot) return;
      const useWireframe = nextFinish === 'wireframe';
      gltfRoot.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((mat) => {
            if ('wireframe' in mat) {
              (mat as THREE.MeshStandardMaterial).wireframe = useWireframe;
            }
          });
        }
      });
      gltfWireframeApplied = useWireframe;
    };

    if (isProceduralRig) {
      setLoadStatus('idle');
      setLoadError('');
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      rig = buildOpticalRig(isSoftwareGl, maxAniso);
      scene.add(rig.root);
      rig.applyFinish(finishRef.current);
      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
    } else {
      setLoadStatus('loading');
      setLoadError('');
      const loader = new GLTFLoader();
      loader.load(
        modelUrl.trim(),
        (gltf) => {
          if (disposed) return;
          const root = gltf.scene;
          const box = new THREE.Box3().setFromObject(root);
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z, 0.001);
          const scale = 2.8 / maxDim;
          root.scale.setScalar(scale);

          const scaledBox = new THREE.Box3().setFromObject(root);
          const center = scaledBox.getCenter(new THREE.Vector3());
          root.position.x -= center.x;
          root.position.z -= center.z;
          root.position.y -= scaledBox.min.y;

          root.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mesh = child as THREE.Mesh;
              mesh.castShadow = !isSoftwareGl;
              mesh.receiveShadow = !isSoftwareGl;
            }
          });

          gltfRoot = root;
          scene.add(root);
          applyGltfFinish(finishRef.current);
          setLoadStatus('idle');
          requestRender();
        },
        undefined,
        () => {
          if (disposed) return;
          setLoadStatus('error');
          setLoadError('Could not load this 3D model URL. Ensure it is a direct CORS-enabled .glb or .gltf file.');
        }
      );
    }

    // Coalesced on-demand rendering + software WebGL afterDraw pacing
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let currentExplode = 0;
    let appliedFinish: RigFinish = finishRef.current;
    let transitioningCamera = false;
    let lastTickMs = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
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
        const delta = Math.min(0.05, Math.max(0.001, (now - lastTickMs) / 1000));
        lastTickMs = now;

        // Sync finish changes without recreating scene
        if (rig && appliedFinish !== finishRef.current) {
          appliedFinish = finishRef.current;
          rig.applyFinish(appliedFinish);
        } else if (gltfRoot && gltfWireframeApplied !== (finishRef.current === 'wireframe')) {
          applyGltfFinish(finishRef.current);
        }

        // Smoothly damp exploded view separation (procedural rig only)
        const targetExplode = targetExplodeRef.current;
        let needsAnotherFrame = false;
        if (rig) {
          if (Math.abs(currentExplode - targetExplode) > 0.002) {
            currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 9, delta);
            rig.setExplode(currentExplode);
            needsAnotherFrame = true;
          } else if (currentExplode !== targetExplode) {
            currentExplode = targetExplode;
            rig.setExplode(currentExplode);
          }
        }

        // Smoothly damp camera preset transitions
        if (transitioningCamera) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _goalPos.x, 7, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _goalPos.y, 7, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _goalPos.z, 7, delta);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _goalTarget.x, 7, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _goalTarget.y, 7, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _goalTarget.z, 7, delta);

          const distPos = camera.position.distanceTo(_goalPos);
          const distTgt = controls.target.distanceTo(_goalTarget);
          if (distPos < 0.015 && distTgt < 0.015) {
            camera.position.copy(_goalPos);
            controls.target.copy(_goalTarget);
            transitioningCamera = false;
          } else {
            needsAnotherFrame = true;
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (disposed) return;
          if (renderDirty || needsAnotherFrame) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;
    startPresetTransitionRef.current = (preset: CameraPreset) => {
      const target = CAMERA_PRESETS[preset];
      _goalPos.set(...target.pos);
      _goalTarget.set(...target.target);
      transitioningCamera = true;
      lastTickMs = performance.now();
      requestRender();
    };

    const handleControlStart = () => {
      transitioningCamera = false;
    };
    const handleControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('change', handleControlChange);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(1, Math.floor(entry.contentRect.width));
      const h = Math.max(1, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    });
    resizeObserver.observe(mount);

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', handleControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      rig?.dispose();
      if (gltfRoot) {
        gltfRoot.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.geometry?.dispose();
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((m) => m.dispose());
          }
        });
      }
      floorGeo.dispose();
      floorMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [sourceType, modelUrl]);

  const handlePresetClick = (preset: CameraPreset) => {
    setActivePreset(preset);
    if (preset === 'reset') {
      setExplode(0);
      setFinish(defaultFinish);
      setActivePreset('iso');
    }
    startPresetTransitionRef.current(preset);
  };

  if (sourceType === 'image-only') {
    return (
      <div
        className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-hairline bg-surface-muted`}
      >
        <EditorialImage
          src={thumbnailSrc}
          alt={title}
          fallbackTitle={title}
          fallbackMeta="3D Render Preview"
          priority
          className="w-full h-full object-cover"
        />
        <div className="pointer-events-none absolute top-4 left-4 z-10 px-3.5 py-2 rounded-lg bg-[#f7f7f5]/92 border border-hairline">
          <p className="font-display text-sm font-semibold text-ink leading-tight">{title}</p>
          {subtitle && (
            <p className="text-[12px] text-ink-subtle leading-tight mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
    );
  }

  const isProceduralView = sourceType === 'optical-rig' || !modelUrl.trim();

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-hairline bg-[#eceee9]`}
    >
      {/* Isolated WebGL mount container */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Context lost fallback */}
      {contextLost && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#eceee9] p-8 text-center">
          <div className="space-y-2 max-w-sm">
            <p className="font-display text-lg font-semibold text-ink">
              3D preview paused
            </p>
            <p className="text-sm text-ink-muted">
              Graphics context was lost. Refresh or switch views to restore the interactive optical rig.
            </p>
          </div>
        </div>
      )}

      {/* GLTF loading / error overlay */}
      {!contextLost && loadStatus === 'loading' && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#eceee9]/75">
          <p className="text-sm font-medium text-ink-muted">Loading 3D model...</p>
        </div>
      )}
      {!contextLost && loadStatus === 'error' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#eceee9] p-8 text-center">
          <div className="space-y-2 max-w-sm">
            <p className="font-display text-lg font-semibold text-ink">Unable to load 3D file</p>
            <p className="text-sm text-ink-muted">{loadError}</p>
          </div>
        </div>
      )}

      {/* Minimal top-left semantic label (no backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-4 left-4 z-10 px-3.5 py-2 rounded-lg bg-[#f7f7f5]/92 border border-hairline">
        <p className="font-display text-sm font-semibold text-ink leading-tight">{title}</p>
        {subtitle && (
          <p className="text-[12px] text-ink-subtle leading-tight mt-0.5">{subtitle}</p>
        )}
      </div>

      {/* Collapsible unified bottom control dock (zero side panels, no backdrop-blur) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center max-w-[94%]">
        <button
          type="button"
          onClick={() => setControlsOpen((prev) => !prev)}
          aria-expanded={controlsOpen}
          className="inline-flex items-center gap-1.5 px-3 py-1 mb-1.5 text-[11px] font-medium text-ink bg-[#f7f7f5]/95 border border-hairline rounded-md hover:border-hairline-strong transition-colors cursor-pointer whitespace-nowrap"
        >
          {controlsOpen ? (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hide Controls</span>
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Show Controls</span>
            </>
          )}
        </button>

        {controlsOpen && (
          <div className="flex flex-wrap md:flex-nowrap items-center justify-center gap-x-5 gap-y-2.5 px-4 py-2.5 rounded-xl bg-[#f7f7f5]/95 border border-hairline shadow-sm">
            {/* Exploded slider (procedural rig only) */}
            {isProceduralView && (
              <>
                <label className="flex items-center gap-2.5 text-[12px] font-medium text-ink whitespace-nowrap">
                  <span className="text-ink-subtle">Explode</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={explode}
                    onChange={(e) => setExplode(parseFloat(e.target.value))}
                    aria-label="Exploded view separation"
                    className="w-24 accent-[#1d4ed8] cursor-pointer"
                  />
                </label>

                <span className="hidden md:block h-4 w-px bg-hairline" aria-hidden="true" />
              </>
            )}

            {/* Finish swatches */}
            <div className="flex items-center gap-1" role="group" aria-label="Material finish">
              {(isProceduralView
                ? FINISH_OPTIONS
                : [
                    { id: 'matte' as RigFinish, label: 'Shaded' },
                    { id: 'wireframe' as RigFinish, label: 'Wireframe' },
                  ]
              ).map((opt) => {
                const isSelected =
                  opt.id === 'wireframe' ? finish === 'wireframe' : finish !== 'wireframe';
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFinish(opt.id)}
                    className={`px-2.5 py-1 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      (isProceduralView ? finish === opt.id : isSelected)
                        ? 'bg-ink text-white'
                        : 'text-ink-muted hover:text-ink hover:bg-surface-muted'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <span className="hidden md:block h-4 w-px bg-hairline" aria-hidden="true" />

            {/* Camera view presets */}
            <div className="flex items-center gap-1" role="group" aria-label="Camera views">
              {(['iso', 'top', 'side'] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handlePresetClick(preset)}
                  className={`px-2.5 py-1 text-[12px] font-medium capitalize rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activePreset === preset
                      ? 'bg-cobalt text-white'
                      : 'text-ink-muted hover:text-ink hover:bg-surface-muted'
                  }`}
                >
                  {preset}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handlePresetClick('reset')}
                aria-label="Reset camera and model"
                title="Reset"
                className="w-7 h-7 inline-flex items-center justify-center rounded-md text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
