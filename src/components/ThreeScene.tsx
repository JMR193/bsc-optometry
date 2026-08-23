import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Stars, MeshDistortMaterial, PerspectiveCamera, Sparkles } from '@react-three/drei';
import { useMemo, useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import { db, auth } from '../firebase';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, X, Save, RefreshCw } from 'lucide-react';

interface SceneConfig {
  starCount: number;
  starSpeed: number;
  ambientIntensity: number;
  primaryColor: string;
}

const DEFAULT_CONFIG: SceneConfig = {
  starCount: 5000,
  starSpeed: 1,
  ambientIntensity: 0.5,
  primaryColor: '#60a5fa'
};

function FloatingLens({ position, color, speed = 1, distort = 0.4 }: { position: [number, number, number], color: string, speed?: number, distort?: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);
  
  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    meshRef.current.rotation.x = Math.cos(time / 4) / 2;
    meshRef.current.rotation.y = Math.sin(time / 4) / 2;
    
    // Parallax based on mouse
    const mouseX = state.mouse.x * 2;
    const mouseY = state.mouse.y * 2;
    meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, position[0] + mouseX, 0.1);
    meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, position[1] + mouseY, 0.1);

    // Scale animation on hover/click
    const targetScale = clicked ? 1.5 : hovered ? 1.2 : 1;
    meshRef.current.scale.x = THREE.MathUtils.lerp(meshRef.current.scale.x, targetScale, 0.1);
    meshRef.current.scale.y = THREE.MathUtils.lerp(meshRef.current.scale.y, targetScale, 0.1);
    meshRef.current.scale.z = THREE.MathUtils.lerp(meshRef.current.scale.z, targetScale, 0.1);
  });

  return (
    <Float speed={speed} rotationIntensity={1} floatIntensity={2}>
      <mesh 
        ref={meshRef} 
        position={position}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={() => setClicked(!clicked)}
      >
        <sphereGeometry args={[1, 64, 64]} />
        <MeshDistortMaterial 
          color={clicked ? '#ffffff' : hovered ? '#ffffff' : color} 
          speed={clicked ? speed * 2 : speed} 
          distort={clicked ? distort * 2 : distort} 
          transparent
          opacity={0.6}
          roughness={0}
          metalness={1}
        />
      </mesh>
    </Float>
  );
}

function SceneContent({ config }: { config: SceneConfig }) {
  const shapes = useMemo(() => [
    { position: [-6, 3, -5] as [number, number, number], color: '#f472b6', speed: 2, distort: 0.3 },
    { position: [6, -3, -8] as [number, number, number], color: config.primaryColor, speed: 1.5, distort: 0.5 },
    { position: [-4, -4, -4] as [number, number, number], color: '#fbbf24', speed: 2.5, distort: 0.4 },
    { position: [7, 4, -6] as [number, number, number], color: '#34d399', speed: 1.8, distort: 0.2 },
    { position: [0, -6, -10] as [number, number, number], color: '#8b5cf6', speed: 1.2, distort: 0.6 },
    { position: [-8, -2, -12] as [number, number, number], color: '#60a5fa', speed: 1.5, distort: 0.3 },
    { position: [8, 2, -12] as [number, number, number], color: '#ffffff', speed: 2, distort: 0.2 },
  ], [config.primaryColor]);

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 15]} />
      <ambientLight intensity={config.ambientIntensity} />
      <pointLight position={[10, 10, 10]} />
      <Stars 
        radius={100} 
        depth={50} 
        count={config.starCount} 
        factor={4} 
        saturation={0} 
        fade 
        speed={config.starSpeed} 
      />
      <Sparkles count={100} scale={20} size={2} speed={0.5} opacity={0.5} color={config.primaryColor} />
      
      {shapes.map((shape, i) => (
        <FloatingLens key={i} {...shape} />
      ))}
    </>
  );
}

export default function ThreeScene() {
  const [config, setConfig] = useState<SceneConfig>(DEFAULT_CONFIG);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [tempConfig, setTempConfig] = useState<SceneConfig>(DEFAULT_CONFIG);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'sceneConfig', 'main'), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as SceneConfig;
        setConfig(data);
        setTempConfig(data);
      }
    });

    const authUnsubscribe = auth.onAuthStateChanged((user) => {
      setIsAdmin(user?.email === "jmrsai987@gmail.com");
    });

    return () => {
      unsubscribe();
      authUnsubscribe();
    };
  }, []);

  const saveConfig = async () => {
    try {
      await setDoc(doc(db, 'sceneConfig', 'main'), tempConfig);
      setShowAdmin(false);
    } catch (error) {
      console.error("Error saving scene config:", error);
    }
  };

  return (
    <div className="fixed inset-0 -z-10 bg-slate-950">
      <Canvas>
        <SceneContent config={config} />
      </Canvas>

      {isAdmin && (
        <button
          onClick={() => setShowAdmin(true)}
          className="fixed bottom-24 right-8 z-50 p-3 rounded-full bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-white backdrop-blur-xl transition-all"
          title="Scene Settings"
        >
          <Settings className="w-6 h-6" />
        </button>
      )}

      <AnimatePresence>
        {showAdmin && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAdmin(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-[3rem] p-8 shadow-2xl"
            >
              <button 
                onClick={() => setShowAdmin(false)}
                className="absolute top-8 right-8 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-2xl font-black text-white mb-8 flex items-center gap-2">
                <Settings className="w-6 h-6 text-blue-400" />
                Scene Settings
              </h3>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex justify-between">
                    Star Count <span className="text-blue-400">{tempConfig.starCount.toLocaleString()}</span>
                  </label>
                  <input
                    type="range"
                    min="1000"
                    max="10000"
                    step="500"
                    value={tempConfig.starCount}
                    onChange={(e) => setTempConfig({ ...tempConfig, starCount: parseInt(e.target.value) })}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex justify-between">
                    Star Speed <span className="text-blue-400">{tempConfig.starSpeed.toFixed(1)}x</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="0.1"
                    value={tempConfig.starSpeed}
                    onChange={(e) => setTempConfig({ ...tempConfig, starSpeed: parseFloat(e.target.value) })}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest flex justify-between">
                    Ambient Light <span className="text-blue-400">{(tempConfig.ambientIntensity * 100).toFixed(0)}%</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="2"
                    step="0.1"
                    value={tempConfig.ambientIntensity}
                    onChange={(e) => setTempConfig({ ...tempConfig, ambientIntensity: parseFloat(e.target.value) })}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Primary Accent Color</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={tempConfig.primaryColor}
                      onChange={(e) => setTempConfig({ ...tempConfig, primaryColor: e.target.value })}
                      className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={tempConfig.primaryColor}
                      onChange={(e) => setTempConfig({ ...tempConfig, primaryColor: e.target.value })}
                      className="flex-1 p-3 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-sm"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    onClick={() => setTempConfig(DEFAULT_CONFIG)}
                    className="flex-1 py-4 rounded-2xl bg-slate-800 text-white font-bold flex items-center justify-center gap-2 hover:bg-slate-700 transition-all"
                  >
                    <RefreshCw className="w-4 h-4" /> Reset
                  </button>
                  <button
                    onClick={saveConfig}
                    className="flex-1 py-4 rounded-2xl bg-blue-600 text-white font-bold flex items-center justify-center gap-2 hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20"
                  >
                    <Save className="w-4 h-4" /> Save
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
