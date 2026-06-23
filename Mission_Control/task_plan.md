# Mission Control WebXR Stabilization Plan

## Files Slated for Modification
1. **`package.json`**: Ensure `three` is explicitly pinned to `0.169.0`.
2. **`index.html`**: Verify the global `XRWebGLBinding` freeze script is intact.
3. **`src/components/MemoryGalaxy.tsx`**: Add XR Session teardown logic (`session.end()`, camera resets, scene clear) and any relevant memory management.
4. **`src/components/NeuralSwarmInstanced.tsx`** (or relevant 3D components): Inject memory cleanup (`dispose={null}`, manual geometry/material disposal traversals).

## Phase 1: Initialization & Planning (@pm)
- [x] Initialize planning files (`task_plan.md`, `findings.md`, `progress.md`).
- [x] Map exact files requiring modification.
- [ ] Gain user approval to proceed.

## Phase 2: The Clean Slate Protocol (@devops)
- [ ] Purge `.vite` cache.
- [ ] Validate `three` version lock.

## Phase 3: Patching Chrome 147 XRWebGLBinding (@engineer)
- [ ] Audit/Update `index.html` polyfill.

## Phase 4: Fixing WebXR Session Teardown (@engineer)
- [ ] Refactor WebXR unmount/cleanup in `MemoryGalaxy.tsx`.

## Phase 5: Enforcing R3F Memory Management (@engineer)
- [ ] Audit `useGLTF` and `useLoader` assets.
- [ ] Implement explicit disposal protocols for meshes, textures, and primitives.

## Phase 6: Auditing & Verification (@qa)
- [ ] Run full QA audit.
- [ ] Generate Walkthrough artifact.
