import React, { useState, useEffect } from "react";
import * as THREE from "three";

interface PlaneInfo {
  key: string;
  type: "horizontal" | "vertical" | "unknown";
  area: number;
  position: THREE.Vector3;
}

interface AdvancedPlaneDetectorProps {
  showPlanes?: boolean;
  horizontalPlaneColor?: string;
  verticalPlaneColor?: string;
  planeOpacity?: number;
  onPlanesDetected?: (planes: PlaneInfo[]) => void;
  debugMode?: boolean;
  isInXR?: boolean;
}

export default function AdvancedPlaneDetector({
  showPlanes = true,
  horizontalPlaneColor = "#00ff00",
  verticalPlaneColor = "#ff0000",
  planeOpacity = 0.3,
  onPlanesDetected,
  debugMode = false,
  isInXR = false,
}: AdvancedPlaneDetectorProps) {
  const [planeInfo, setPlaneInfo] = useState<PlaneInfo[]>([]);

  // Simulate plane detection for demo purposes
  useEffect(() => {
    if (!isInXR) {
      setPlaneInfo([]);
      onPlanesDetected?.([]);
      return;
    }

    // Simulate detected planes
    const simulatedPlanes: PlaneInfo[] = [
      {
        key: "floor-plane",
        type: "horizontal",
        area: 100,
        position: new THREE.Vector3(0, -1.5, 0),
      },
      {
        key: "wall-plane-1",
        type: "vertical",
        area: 50,
        position: new THREE.Vector3(0, 0, -3),
      },
    ];

    setPlaneInfo(simulatedPlanes);
    onPlanesDetected?.(simulatedPlanes);

    if (debugMode) {
      console.log("Detected planes:", simulatedPlanes);
    }
  }, [isInXR, onPlanesDetected, debugMode]);

  // Only show planes when in XR session
  if (!isInXR || !showPlanes) {
    return null;
  }

  return (
    <>
      {planeInfo.map((plane) => {
        const color =
          plane.type === "horizontal"
            ? horizontalPlaneColor
            : verticalPlaneColor;
        const isHorizontal = plane.type === "horizontal";

        return (
          <mesh
            key={plane.key}
            position={plane.position}
            rotation={isHorizontal ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}
          >
            <planeGeometry args={isHorizontal ? [8, 8] : [6, 3]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={planeOpacity}
              side={2} // Double-sided
            />
          </mesh>
        );
      })}
    </>
  );
}
