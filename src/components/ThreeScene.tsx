import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Stars, MeshDistortMaterial, PerspectiveCamera } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

function FloatingShape({ position, color, speed = 1, distort = 0.4 }: { position: [number, number, number], color: string, speed?: number, distort?: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    meshRef.current.rotation.x = Math.cos(time / 4) / 2;
    meshRef.current.rotation.y = Math.sin(time / 4) / 2;
    
    // Subtle parallax based on mouse
    const mouseX = state.mouse.x * 2;
    const mouseY = state.mouse.y * 2;
    meshRef.current.position.x = position[0] + mouseX;
    meshRef.current.position.y = position[1] + mouseY;
  });

  return (
    <Float speed={speed} rotationIntensity={1} floatIntensity={2}>
      <mesh ref={meshRef} position={position}>
        <sphereGeometry args={[1, 64, 64]} />
        <MeshDistortMaterial color={color} speed={speed} distort={distort} />
      </mesh>
    </Float>
  );
}

export default function ThreeScene() {
  const shapes = useMemo(() => [
    { position: [-6, 3, -5] as [number, number, number], color: '#f472b6', speed: 2, distort: 0.3 },
    { position: [6, -3, -8] as [number, number, number], color: '#60a5fa', speed: 1.5, distort: 0.5 },
    { position: [-4, -4, -4] as [number, number, number], color: '#fbbf24', speed: 2.5, distort: 0.4 },
    { position: [7, 4, -6] as [number, number, number], color: '#34d399', speed: 1.8, distort: 0.2 },
    { position: [0, -6, -10] as [number, number, number], color: '#8b5cf6', speed: 1.2, distort: 0.6 },
  ], []);

  return (
    <div className="fixed inset-0 -z-10 bg-slate-950">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 15]} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        {shapes.map((shape, i) => (
          <FloatingShape key={i} {...shape} />
        ))}
      </Canvas>
    </div>
  );
}
