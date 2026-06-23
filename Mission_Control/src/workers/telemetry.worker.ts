// PHASE 2 & 3: COMPUTE-DRIVEN LAYOUTS & KINEMATICS

const MAX_NODES = 1000;
const ALIGNMENT_BYTES = 256;
const STRIDE_FLOATS = ALIGNMENT_BYTES / 4;

let ringBuffers: ArrayBuffer[] = [];
let floatViews: Float32Array[] = [];
let currentBufferIdx = 0;
let isAnimating = false;

// Physics Config (Baumgarte Stabilization, Restoring Force, etc.)
let constants: any = {};

self.onmessage = (e) => {
  if (e.data.type === 'INIT_RING') {
    ringBuffers = e.data.buffers;
    floatViews = ringBuffers.map(b => new Float32Array(b));
    constants = e.data.constants;
    
    if (!isAnimating) {
      isAnimating = true;
      computePhysicsStep();
    }
  }
};

function computePhysicsStep() {
  const t = performance.now() * 0.0005;
  const view = floatViews[currentBufferIdx];
  
  // Phase 3: Rigid-Body Kinematics Simulation (Mocked LCP / Baumgarte solver)
  const goldenRatio = (1 + Math.sqrt(5)) / 2;
  const radius = 15; // Size of the sphere

  for (let i = 0; i < MAX_NODES; i++) {
    const offset = i * STRIDE_FLOATS;
    
    // Fibonacci sphere distribution
    const theta = 2 * Math.PI * i / goldenRatio;
    const phi = Math.acos(1 - 2 * (i + 0.5) / MAX_NODES);
    
    // Apply breathing animation to radius
    const breathingRadius = radius + Math.sin(t * 2 + i * 0.1) * 0.5;

    let x = breathingRadius * Math.cos(theta) * Math.sin(phi);
    let y = breathingRadius * Math.sin(theta) * Math.sin(phi);
    let z = breathingRadius * Math.cos(phi);

    // Apply global rotation
    const cosT = Math.cos(t * 0.2);
    const sinT = Math.sin(t * 0.2);
    
    // Rotate around Y axis
    const rotX = x * cosT - z * sinT;
    const rotZ = x * sinT + z * cosT;

    // Output strictly padded, 256-byte aligned Cartesian coordinates
    view[offset] = rotX;             
    view[offset + 1] = y;                           
    view[offset + 2] = rotZ;         
  }

  // Ping main thread to invalidate R3F render loop (On-Demand Rendering)
  self.postMessage({ type: 'LAYOUT_MUTATION', bufferIdx: currentBufferIdx });

  // Rotate ring buffer to avoid read/write tearing (Zero-Copy Transfer)
  currentBufferIdx = (currentBufferIdx + 1) % ringBuffers.length;

  // Next compute tick
  setTimeout(computePhysicsStep, 16);
}
