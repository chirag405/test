import { useState, useRef, useEffect } from "react";
import * as THREE from "three";
import { useXRSupport } from "./useXRSupport";

const CAMERA_POSITIONS = {
  NORMAL: [0, 15, 35] as const, // Much more zoomed out position
  XR: [0, 1.6, 0] as const, // Position camera at origin for AR
} as const;

const CAMERA_FOV = {
  NORMAL: 85, // Even wider field of view for more zoom out effect
  XR: 65, // Keep same FOV - XR system will handle the actual camera
} as const;

export const useWebXR = () => {
  const [isInXR, setIsInXR] = useState(false);
  const [xrInitializing, setXrInitializing] = useState(false);

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const xrSessionRef = useRef<XRSession | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const animationIdRef = useRef<number | null>(null);

  const { isVRSupported, isARSupported, isLoading } = useXRSupport();

  // Cleanup effect
  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (xrSessionRef.current) {
        try {
          xrSessionRef.current.end();
        } catch (error) {
          console.warn("Error ending XR session during cleanup:", error);
        }
      }
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, []);

  const adjustCameraForXR = () => {
    // In AR/VR mode, let the XR system handle camera positioning and FOV
    // Manual camera adjustments can interfere with XR tracking
    console.log("XR mode - camera controlled by XR system");
  };

  const resetCameraForNormal = () => {
    if (cameraRef.current) {
      const [x, y, z] = CAMERA_POSITIONS.NORMAL;
      cameraRef.current.position.set(x, y, z);
      cameraRef.current.fov = CAMERA_FOV.NORMAL;
      cameraRef.current.updateProjectionMatrix();
      console.log("Camera reset for normal mode");
    }
  };

  const makeWebGLXRCompatible = async (
    renderer: THREE.WebGLRenderer
  ): Promise<boolean> => {
    try {
      // Check if context is already lost
      const webglContext = renderer.getContext();
      if (!webglContext || webglContext.isContextLost()) {
        console.warn("WebGL context is lost, cannot make XR compatible");
        return false;
      }

      if (webglContext && "makeXRCompatible" in webglContext) {
        await webglContext.makeXRCompatible();
        console.log("WebGL context made XR compatible");
        return true;
      }
      return true;
    } catch (error) {
      console.warn("Failed to make WebGL context XR compatible:", error);
      return false;
    }
  };

  const requestCameraPermission = async (): Promise<boolean> => {
    try {
      // Check if we're in a secure context (required for camera access)
      if (!window.isSecureContext) {
        console.warn("AR requires HTTPS or localhost");
        alert(
          "AR requires a secure connection (HTTPS). Please use HTTPS or localhost."
        );
        return false;
      }

      // Request camera permission for AR
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      // Stop the stream immediately as we just needed permission
      stream.getTracks().forEach((track) => track.stop());
      console.log("Camera permission granted");
      return true;
    } catch (error) {
      console.warn("Camera permission denied or not available:", error);
      return false;
    }
  };

  const startRenderLoop = (
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera
  ) => {
    renderer.setAnimationLoop(() => {
      // Check if WebGL context is lost before rendering
      if (renderer.getContext().isContextLost()) {
        console.warn("Skipping render - WebGL context lost");
        return;
      }
      renderer.render(scene, camera);
    });
  };

  const stopRenderLoop = (renderer: THREE.WebGLRenderer) => {
    renderer.setAnimationLoop(null);
  };

  const initializeXROnRenderer = async (
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera
  ): Promise<boolean> => {
    try {
      rendererRef.current = renderer;
      sceneRef.current = scene;
      cameraRef.current = camera;

      // Handle WebGL context loss
      const canvas = renderer.domElement;
      canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
        console.warn("WebGL context lost");
        setIsInXR(false);
        if (xrSessionRef.current) {
          xrSessionRef.current.end();
          xrSessionRef.current = null;
        }
      });

      canvas.addEventListener("webglcontextrestored", () => {
        console.log("WebGL context restored");
        // Re-initialize XR if needed
      });

      const isCompatible = await makeWebGLXRCompatible(renderer);
      if (!isCompatible) {
        console.warn("Could not make WebGL context XR compatible");
        return false;
      }

      // Enable XR in renderer
      renderer.xr.enabled = true;

      // Set up XR session event handlers using Three.js WebXR
      renderer.xr.addEventListener("sessionstart", () => {
        console.log("XR session started");
        setIsInXR(true);
        adjustCameraForXR();

        // Start XR-specific render loop
        if (sceneRef.current && cameraRef.current) {
          renderer.setAnimationLoop(() => {
            if (renderer.getContext().isContextLost()) {
              return; // Skip rendering if context is lost
            }
            renderer.render(sceneRef.current!, cameraRef.current!);
          });
        }
      });

      renderer.xr.addEventListener("sessionend", () => {
        console.log("XR session ended");
        xrSessionRef.current = null;
        setIsInXR(false);
        resetCameraForNormal();

        // Reset to normal render loop
        if (sceneRef.current && cameraRef.current) {
          startRenderLoop(renderer, sceneRef.current, cameraRef.current);
        }
      });

      console.log("XR initialized successfully");
      return true;
    } catch (error) {
      console.error("Failed to initialize XR:", error);
      return false;
    }
  };

  // Handle session end
  const handleSessionEnd = () => {
    try {
      if (xrSessionRef.current) {
        xrSessionRef.current.end();
        xrSessionRef.current = null;
      }

      // Clean up renderer state
      if (rendererRef.current) {
        rendererRef.current.setAnimationLoop(null);
        if (sceneRef.current && cameraRef.current) {
          startRenderLoop(
            rendererRef.current,
            sceneRef.current,
            cameraRef.current
          );
        }
      }

      setIsInXR(false);
      setXrInitializing(false);
      console.log("XR session ended");
    } catch (error) {
      console.error("Error ending XR session:", error);
      setIsInXR(false);
      setXrInitializing(false);
    }
  };

  // Handle renderer creation
  const handleRendererCreated = async (
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera
  ) => {
    try {
      await initializeXROnRenderer(renderer, scene, camera);
      console.log("XR initialized on renderer");
    } catch (error) {
      console.error("Failed to initialize XR on renderer:", error);
    }
  };

  // Enter VR using pure Three.js WebXR
  const handleEnterVR = async () => {
    try {
      setXrInitializing(true);

      if (!isVRSupported) {
        console.log("VR not supported");
        alert("VR not supported on this device");
        setXrInitializing(false);
        return;
      }

      if (!rendererRef.current) {
        console.log("Renderer not ready");
        alert("Renderer not ready");
        setXrInitializing(false);
        return;
      }

      // Check if WebGL context is lost
      if (rendererRef.current.getContext().isContextLost()) {
        console.error("WebGL context is lost, cannot start VR session");
        alert("WebGL context is lost. Please refresh the page.");
        setXrInitializing(false);
        return;
      }

      console.log("Starting VR session creation...");

      const isCompatible = await makeWebGLXRCompatible(rendererRef.current);
      if (!isCompatible) {
        throw new Error("Failed to make WebGL context XR compatible");
      }

      // Use navigator.xr directly instead of Three.js session management
      const session = await navigator.xr!.requestSession("immersive-vr", {
        // requiredFeatures: ["local-floor"],
      });

      if (!session) {
        throw new Error("Failed to create VR session");
      }

      // Add session end event listener
      session.addEventListener("end", () => {
        console.log("VR session ended by system");
        setIsInXR(false);
        setXrInitializing(false);
        xrSessionRef.current = null;
      });

      // Set session on renderer
      await rendererRef.current.xr.setSession(session);
      xrSessionRef.current = session;
      setIsInXR(true);
      setXrInitializing(false);
      console.log("VR session started successfully");
    } catch (error) {
      setXrInitializing(false);
      console.error("Failed to start VR session:", error);
      alert(
        "Failed to enter VR. Make sure you have a VR headset connected and WebXR is supported."
      );
    }
  };

  // Enter AR using pure Three.js WebXR
  const handleEnterAR = async () => {
    try {
      setXrInitializing(true);

      if (!isARSupported) {
        console.log("AR not supported");
        alert("AR not supported on this device");
        setXrInitializing(false);
        return;
      }

      if (!rendererRef.current) {
        console.log("Renderer not ready");
        alert("Renderer not ready");
        setXrInitializing(false);
        return;
      }

      // Check if WebGL context is lost
      if (rendererRef.current.getContext().isContextLost()) {
        console.error("WebGL context is lost, cannot start AR session");
        alert("WebGL context is lost. Please refresh the page.");
        setXrInitializing(false);
        return;
      }

      console.log("Requesting camera permission for AR...");

      // Request camera permission first
      const cameraPermitted = await requestCameraPermission();
      if (!cameraPermitted) {
        alert(
          "Camera permission is required for AR mode. Please allow camera access and try again."
        );
        setXrInitializing(false);
        return;
      }

      console.log("Starting AR session creation...");

      const isCompatible = await makeWebGLXRCompatible(rendererRef.current);
      if (!isCompatible) {
        throw new Error("Failed to make WebGL context XR compatible");
      }

      // For browser AR, we need to request camera access and use proper session options
      const sessionOptions: XRSessionInit = {
        requiredFeatures: ["local"],
        optionalFeatures: [
          "hit-test",
          "anchors",
          "plane-detection",
          "camera-access",
        ],
      };

      // Use navigator.xr directly instead of Three.js session management
      const session = await navigator.xr!.requestSession(
        "immersive-ar",
        sessionOptions
      );

      if (!session) {
        throw new Error("Failed to create AR session");
      }

      // Add session end event listener
      session.addEventListener("end", () => {
        console.log("AR session ended by system");
        setIsInXR(false);
        setXrInitializing(false);
        xrSessionRef.current = null;
      });

      // Set session on renderer
      await rendererRef.current.xr.setSession(session);
      xrSessionRef.current = session;
      setIsInXR(true);
      setXrInitializing(false);
      console.log("AR session started successfully");
    } catch (error) {
      setXrInitializing(false);
      console.error("Failed to start AR session:", error);
      alert("Failed to enter AR. Make sure your device supports AR and WebXR.");
    }
  };

  // Handle camera adjustments when XR state changes - removed to prevent constant adjustments
  // Camera position will be handled by XR system in AR mode

  return {
    isInXR,
    isVRSupported,
    isARSupported,
    isLoading,
    xrInitializing,
    rendererRef,
    cameraRef,
    handleRendererCreated,
    handleEnterVR,
    handleEnterAR,
    handleSessionEnd,
  };
};

// Export the camera constants for use in Scene.tsx
export { CAMERA_POSITIONS, CAMERA_FOV };
