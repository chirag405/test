import React from "react";

interface XRControlsProps {
  isVRSupported: boolean;
  isARSupported: boolean;
  isLoading: boolean;
  isInXR: boolean;
  xrInitializing: boolean;
  onEnterVR: () => void;
  onEnterAR: () => void;
  onSessionEnd: () => void;
}

export default function XRControls({
  isVRSupported,
  isARSupported,
  isLoading,
  isInXR,
  xrInitializing,
  onEnterVR,
  onEnterAR,
  onSessionEnd,
}: XRControlsProps) {
  return (
    <div className="absolute top-5 right-5 z-50 flex flex-col gap-2.5">
      {isVRSupported && !isInXR && (
        <button
          onClick={onEnterVR}
          disabled={xrInitializing}
          className={`xr-button xr-button-vr ${
            xrInitializing ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {xrInitializing ? (
            <span className="flex items-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              Initializing...
            </span>
          ) : (
            "🥽 Enter VR"
          )}
        </button>
      )}

      {isARSupported && !isInXR && (
        <button
          onClick={onEnterAR}
          disabled={xrInitializing}
          className={`xr-button xr-button-ar ${
            xrInitializing ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {xrInitializing ? (
            <span className="flex items-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              Initializing...
            </span>
          ) : (
            "📱 Enter AR"
          )}
        </button>
      )}

      {!isVRSupported && !isARSupported && !isLoading && (
        <div className="xr-status">❌ XR Not Supported</div>
      )}

      {/* Session End Button */}
      {isInXR && (
        <button onClick={onSessionEnd} className="xr-button xr-button-exit">
          🚪 Exit XR
        </button>
      )}

      {/* XR Status Display */}
      <div className="xr-status text-xs">
        VR: {isVRSupported ? "✅" : "❌"} | AR: {isARSupported ? "✅" : "❌"}
      </div>
    </div>
  );
}
