// src/compute/physics.wgsl
// Phase 2 & 3: WebGPU Compute Shaders, Kinematic Solver, Physical Constraints

struct Particle {
  pos: vec3<f32>,
  vel: vec3<f32>,
  // Pad to 256 bytes as required by hardware-enforced memory alignment
  _pad: array<f32, 58>
}

struct SimParams {
  dt: f32,
  // Constants: m=1.0, k=50.0, mu=0.1
  mass: f32, // 1.0
  stiffness: f32, // 50.0
  friction: f32, // 0.1
  c_crit: f32, // 14.142
  c_under: f32, // 10.0
  restitution: f32, // 0.0
  baumgarte: f32 // 0.1
}

@group(0) @binding(0) var<storage, read_write> particles: array<Particle>;
@group(0) @binding(1) var<uniform> params: SimParams;

// Workgroup Shared Memory
var<workgroup> shared_pos: array<vec3<f32>, 64>;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) global_id: vec3<u32>, @builtin(local_invocation_id) local_id: vec3<u32>) {
  let idx = global_id.x;
  if (idx >= arrayLength(&particles)) { return; }
  
  var p = particles[idx];
  shared_pos[local_id.x] = p.pos;
  workgroupBarrier();

  var force = vec3<f32>(0.0);
  
  // N-Body Repulsion
  for(var i = 0u; i < 64u; i++) {
    if (i != local_id.x) {
      let dir = p.pos - shared_pos[i];
      let distSq = dot(dir, dir) + 0.1;
      force += normalize(dir) * (100.0 / distSq);
    }
  }

  // Restoring Spring Force: F = -kx - cv
  let distToCenter = length(p.pos);
  let dirToCenter = p.pos / (distToCenter + 0.0001);
  let springForce = -params.stiffness * p.pos - params.c_crit * p.vel;
  force += springForce;

  // Integrate
  let acc = force / params.mass;
  p.vel += acc * params.dt;
  
  // Kinetic Friction
  p.vel *= (1.0 - params.friction * params.dt);
  
  // AABB & Baumgarte Stabilization
  if (length(p.pos) > 50.0) {
    let penetration = length(p.pos) - 50.0;
    let normal = -normalize(p.pos);
    // Baumgarte offset
    let correction = normal * penetration * params.baumgarte;
    p.pos += correction;
    
    // Inelastic Collision Response: J = -(1+e)v_rel / (1/m)
    let v_rel = dot(p.vel, normal);
    if (v_rel < 0.0) {
      let j = -(1.0 + params.restitution) * v_rel;
      p.vel += j * normal;
    }
  }

  p.pos += p.vel * params.dt;
  particles[idx] = p;
}
