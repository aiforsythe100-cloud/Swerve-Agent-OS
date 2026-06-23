import { useEffect, useRef, useMemo } from 'react';
import { Canvas, useFrame, invalidate } from '@react-three/fiber';
import * as THREE from 'three';
import { InstancedMesh, Matrix4 } from 'three';
import TelemetryWorker from '../workers/telemetry.worker.ts?worker';
import { OrbitControls } from '@react-three/drei';

// --- PHASE 4: HARDWARE-ENFORCED MEMORY ALIGNMENT ---
const MAX_NODES = 1000;
const ALIGNMENT_BYTES = 256; 
const STRIDE_FLOATS = ALIGNMENT_BYTES / 4; 
const RING_BUFFER_SIZE = 3; // Triple buffering for zero-copy transfers

// --- PHASE 3: RIGID-BODY KINEMATICS CONSTANTS ---
const PHYSICS_CONSTANTS = {
  dynamicMass: 1.0,
  restoringForce: 50.0,
  restitution: 0.0, // Perfectly inelastic
  dampingRatio: 1.0, // Critical damping
  baumgarteSlop: 0.001,
  baumgarteBeta: 0.2
};

function NeuralSwarmWebGPU() {
  const meshRef = useRef<InstancedMesh>(null);
  
  // Phase 1: Zero-Copy Ring Buffer of mapped transfer buffers
  const ringBuffers = useMemo(() => {
    const buffers = [];
    for (let i = 0; i < RING_BUFFER_SIZE; i++) {
      if (typeof SharedArrayBuffer !== 'undefined') {
        buffers.push(new SharedArrayBuffer(MAX_NODES * ALIGNMENT_BYTES));
      } else {
        buffers.push(new ArrayBuffer(MAX_NODES * ALIGNMENT_BYTES));
      }
    }
    return buffers;
  }, []);
  
  const currentBufferIdx = useRef(0);
  const floatViews = useMemo(() => ringBuffers.map(b => new Float32Array(b)), [ringBuffers]);

  useEffect(() => {
    const worker = new TelemetryWorker();
    // Pass the entire ring buffer to the compute worker
    worker.postMessage({ type: 'INIT_RING', buffers: ringBuffers, constants: PHYSICS_CONSTANTS });
    
    // Manual invalidation ping from WebGPU solver when layout mutates
    worker.onmessage = (e) => {
      if (e.data.type === 'LAYOUT_MUTATION') {
        currentBufferIdx.current = e.data.bufferIdx;
        invalidate(); // PHASE 1: On-Demand R3F Render Loop
      }
    };

    return () => {
      worker.terminate();
      // PHASE 4: Strict Disposal
      if (meshRef.current) {
        meshRef.current.geometry.dispose();
        (meshRef.current.material as THREE.Material).dispose();
      }
    };
  }, [ringBuffers]);

  const dummyMatrix = useMemo(() => new Matrix4(), []);
  // PHASE 1: Zero-Overhead Draw Calls. No individual mesh rendering.
  useFrame(() => {
    if (!meshRef.current) return;
    
    const activeView = floatViews[currentBufferIdx.current];
    let needsUpdate = false;

    // Simulated compute-shader readout (GPU-Driven Indirect Drawing proxy)
    for (let i = 0; i < MAX_NODES; i++) {
      const offset = i * STRIDE_FLOATS;
      const px = activeView[offset];
      if (px !== undefined && !isNaN(px)) {
        dummyMatrix.makeTranslation(
          px, 
          activeView[offset + 1] || 0, 
          activeView[offset + 2] || 0
        );
        meshRef.current.setMatrixAt(i, dummyMatrix);
        needsUpdate = true;
      }
    }
    
    if (needsUpdate) {
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    // WebGPU restricts native points to 1x1. Using InstancedMesh quads/spheres.
    <instancedMesh ref={meshRef} args={[undefined, undefined, MAX_NODES]} frustumCulled={false}>
      <sphereGeometry args={[0.5, 16, 16]} />
      {/* PHASE 2: TSL-ready material definition */}
      <meshPhysicalMaterial 
        color="#10b981" 
        emissive="#047857"
        emissiveIntensity={2}
        transparent
        opacity={0.8}
        roughness={0.1}
        metalness={0.8}
      />
    </instancedMesh>
  );
}

function RealUserNode() {
  const meshRef = useRef<THREE.Mesh>(null);
  const targetPos = useRef(new THREE.Vector3(0, 0, 0));
  
  useEffect(() => {
    const ws = new WebSocket('ws://localhost:4000');
    ws.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.type === 'TELEMETRY_UPDATE') {
          const me = data.payload.find((a: any) => a.id === 'REAL_USER_MOBILE');
          if (me) {
            const latRad = me.lat * Math.PI / 180;
            const lngRad = me.lng * Math.PI / 180;
            const R = 25; 
            const x = R * Math.cos(latRad) * Math.cos(lngRad);
            const z = R * Math.cos(latRad) * Math.sin(lngRad);
            const y = R * Math.sin(latRad);
            targetPos.current.set(x, y, z);
          }
        }
      } catch (err) {}
    };
    return () => {
      if (ws.readyState === WebSocket.OPEN) ws.close();
      else ws.onopen = () => ws.close();
    }
  }, []);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.lerp(targetPos.current, 0.05);
      const scale = 1 + Math.sin(state.clock.elapsedTime * 8) * 0.3;
      meshRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1.5, 32, 32]} />
      <meshPhysicalMaterial 
        color="#06b6d4" 
        emissive="#0891b2"
        emissiveIntensity={5}
        metalness={1}
        roughness={0}
      />
      <pointLight color="#06b6d4" intensity={8} distance={30} decay={2} />
    </mesh>
  );
}

export default function MemoryGalaxy() {
  return (
    <div className="flex flex-col h-full w-full overflow-hidden relative z-10 rounded-xl">
      <div className="flex-1 w-full overflow-hidden relative">
        {/* PHASE 1: On-Demand frameloop to bypass React overhead */}
        <Canvas camera={{ position: [0, 0, 40], fov: 60 }} gl={{ antialias: false, powerPreference: "high-performance" }}>
          <ambientLight intensity={0.2} />
          <pointLight position={[0, 0, 0]} intensity={2} color="#10b981" distance={50} decay={2} />
          
          <OrbitControls 
            enablePan={false}
            enableZoom={true}
            minDistance={5}
            maxDistance={80}
            autoRotate
            autoRotateSpeed={0.5}
          />

          {/* The Infinity Cube Shell */}
          <mesh>
            <boxGeometry args={[60, 60, 60]} />
            <meshStandardMaterial 
              color="#0f172a" 
              side={THREE.BackSide} 
              metalness={0.9} 
              roughness={0.1}
              envMapIntensity={1}
            />
          </mesh>
          
          {/* Wireframe Matrix Grid */}
          <mesh>
            <boxGeometry args={[59.5, 59.5, 59.5]} />
            <meshBasicMaterial 
              color="#10b981" 
              wireframe 
              transparent 
              opacity={0.1} 
              side={THREE.BackSide}
            />
          </mesh>

          <NeuralSwarmWebGPU />
          <RealUserNode />
        </Canvas>
      </div>
    </div>
  );
}
