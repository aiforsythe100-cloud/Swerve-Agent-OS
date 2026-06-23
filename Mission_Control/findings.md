# Findings Log

- **XR Session Persistence**: Session teardown in R3F/WebXR requires manual `scene.clear()` and `setTimeout` delays to prevent residual anchor references.
- **Chrome 147 Crash**: Natively caused by `XRWebGLBinding` constructor rejecting mocked `XRSession`. Bypass requires `Object.defineProperty` polyfill.
- **Memory Leaks**: `useGLTF` and primitives require explicit `.dispose()` calls, especially for `ImageBitmap` textures.
