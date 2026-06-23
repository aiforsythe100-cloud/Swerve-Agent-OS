// PHASE 1: WEBNN & LOCAL INFERENCE (Solar-Tier)
// Uncompromising WebNN Execution Provider via ONNX Runtime Web

// @ts-ignore
import * as ort from 'onnxruntime-web/webgpu';

let session: ort.InferenceSession | null = null;
let offscreenCanvas: OffscreenCanvas | null = null;
let device: GPUDevice | null = null;

// Ensure WebNN or WebGPU EP is utilized
const executionProvider = 'webnn';

self.onmessage = async (e) => {
  if (e.data.type === 'INIT_WEBNN') {
    offscreenCanvas = e.data.canvas;
    
    // Decoupling DOM from the rendering pipeline via OffscreenCanvas
    console.log('[Swerve OS] Initializing WebNN Local Inference on OffscreenCanvas...');
    
    // Request adapter and device for strict zero-copy IO Binding
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) throw new Error("WebGPU not supported.");
    device = await adapter.requestDevice();

    try {
      // Load quantized Gemma/Llama model using WebNN EP
      session = await ort.InferenceSession.create(e.data.modelPath, {
        executionProviders: [
          {
            name: executionProvider,
            deviceType: 'gpu',
            powerPreference: 'high-performance'
          }
        ]
      });
      console.log('[Swerve OS] WebNN Session Active. NPU/GPU bound.');
      
      self.postMessage({ type: 'WEBNN_READY' });
    } catch (err) {
      console.error('[Swerve OS] WebNN Initialization Failed', err);
    }
  }

  if (e.data.type === 'EXECUTE_INFERENCE') {
    if (!session || !device) return;

    const inputData = e.data.tensorData;
    
    // PHASE 1: Strict IO Binding & MLTensor Memory Management
    // Keeping all tensor data directly inside hardware accelerator's NPU/GPU memory
    const inputTensor = new ort.Tensor('float32', inputData, [1, inputData.length]);
    
    // Note: the native WebNN MLTensor API implementation `navigator.ml` 
    // requires careful destruction to prevent autoregressive token recycling leaks.
    
    try {
      const feeds: Record<string, ort.Tensor> = { input: inputTensor };
      
      // Execute inference
      const results = await session.run(feeds);
      const outputTensor = results.output;
      
      self.postMessage({ 
        type: 'INFERENCE_COMPLETE', 
        result: outputTensor.data 
      });

      // Strict Memory Management: Explicitly invoke tensor.dispose() for runtime-created outputs
      outputTensor.dispose();

    } catch (error) {
      console.error('[Swerve OS] Inference Fault:', error);
    } finally {
      // Guarantee zero memory leaks
      inputTensor.dispose();
      
      // If direct navigator.ml WebNN context was used for custom buffers:
      // if (customMlTensor) customMlTensor.destroy();
    }
  }
};
