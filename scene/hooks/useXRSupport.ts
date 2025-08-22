import { useState, useEffect } from "react";

export const useXRSupport = () => {
  const [isVRSupported, setIsVRSupported] = useState(false);
  const [isARSupported, setIsARSupported] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check XR support on component mount
  useEffect(() => {
    const checkXRSupport = async () => {
      try {
        console.log("Checking XR support...");

        // Check if WebXR is available
        if ("xr" in navigator) {
          console.log("WebXR is available in navigator");

          // Check VR support
          const vrSupported = await navigator.xr?.isSessionSupported?.(
            "immersive-vr"
          );
          setIsVRSupported(!!vrSupported);
          console.log("VR supported:", vrSupported);

          // Check AR support
          const arSupported = await navigator.xr?.isSessionSupported?.(
            "immersive-ar"
          );
          setIsARSupported(!!arSupported);
          console.log("AR supported:", arSupported);

          console.log("XR Support Check:", {
            vr: vrSupported,
            ar: arSupported,
          });
        } else {
          console.log("WebXR not supported in this browser");
          console.log(
            "Available navigator properties:",
            Object.keys(navigator)
          );
        }
      } catch (error) {
        console.error("Error checking XR support:", error);
      } finally {
        setIsLoading(false);
      }
    };

    checkXRSupport();
  }, []);

  return {
    isVRSupported,
    isARSupported,
    isLoading,
  };
};
