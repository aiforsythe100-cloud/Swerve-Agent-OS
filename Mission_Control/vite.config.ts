import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
function patchWebXRManager() {
  return {
    name: 'patch-three-webxr',
    transform(code: string, id: string) {
      if (id.includes('three/build/three.module.js') || id.includes('three/src/renderers/webxr/WebXRManager.js')) {
        return code.replace(/typeof XRWebGLBinding/g, '"undefined"');
      }
      return code;
    }
  };
}

export default defineConfig({
  plugins: [react(), patchWebXRManager()],
  server: {
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp",
    },
  },
})
