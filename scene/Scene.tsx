"use client";

import React, { useState, useEffect, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import {
  Carousel,
  WireframeRoom,
  ARPlaneAnchor,
  XRControls,
  PlaneDetector,
} from "../components";
import * as THREE from "three";

import { useWebXR, CAMERA_POSITIONS, CAMERA_FOV } from "./hooks/useWebXR";

interface SceneProps {
  backgroundColor?: string;
}

// Simple fallback component for testing
function SimpleScene() {
  return (
    <div className="w-screen h-screen flex items-center justify-center bg-gray-900 text-white">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">3D Scene Loading...</h1>
        <p>If you see this, there might be an issue with Three.js components</p>
      </div>
    </div>
  );
}

// Component that uses XR hooks (must be inside Canvas context)
function XRSceneContent({
  images,
  isInXR,
}: {
  images: string[];
  isInXR: boolean;
}) {
  return (
    <>
      {!isInXR && (
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={15}
          maxDistance={80}
          target={[0, 5, 0]}
          dampingFactor={0.05}
          enableDamping={true}
        />
      )}

      {/* Conditional background effect - only in non-XR mode */}
      {!isInXR && <GreyBackgroundEffect />}

      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={0.6} />

      {/* Wireframe Room - only show in non-XR mode */}
      {!isInXR && <WireframeRoom isXRMode={isInXR} />}

      {/* Plane Detection - only show in AR mode */}
      {isInXR && (
        <PlaneDetector
          showPlanes={true}
          planeColor="#00ff00"
          planeOpacity={0.3}
          isInXR={isInXR}
        />
      )}

      {images.length > 0 &&
        (isInXR ? (
          <ARPlaneAnchor position={[0, 0, -5]} isInXR={isInXR}>
            <group scale={[0.3, 0.3, 0.3]}>
              <Carousel
                images={images}
                autoRotate={true}
                rotationInterval={3000}
              />
            </group>
          </ARPlaneAnchor>
        ) : (
          <group position={[0, 3, 0]}>
            <Carousel
              images={images}
              autoRotate={true}
              rotationInterval={3000}
            />
          </group>
        ))}
      {images.length === 0 &&
        (isInXR ? (
          <ARPlaneAnchor position={[0, 0, -5]} isInXR={isInXR}>
            <Text
              fontSize={0.5}
              color="#ffffff"
              anchorX="center"
              anchorY="middle"
            >
              No images loaded
            </Text>
          </ARPlaneAnchor>
        ) : (
          <Text
            position={[0, 3, 0]}
            fontSize={0.5}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
          >
            No images loaded
          </Text>
        ))}
    </>
  );
}

const GreyBackgroundEffect: React.FC = () => {
  const { scene } = useThree();

  useEffect(() => {
    scene.background = new THREE.Color("#808080");
  }, [scene]);

  return null;
};

// Component to handle Three.js renderer setup for WebXR
function ThreeXRSetup({
  handleRendererCreated,
}: {
  handleRendererCreated: (
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera
  ) => void;
}) {
  const { gl, scene, camera } = useThree();

  useEffect(() => {
    if (gl && scene && camera) {
      handleRendererCreated(
        gl as THREE.WebGLRenderer,
        scene,
        camera as THREE.PerspectiveCamera
      );
    }
  }, [gl, scene, camera, handleRendererCreated]);

  return null;
}

export default function Scene({ backgroundColor = "#0a0a0a" }: SceneProps) {
  const [images, setImages] = useState<string[]>([]);
  const [hasError, setHasError] = useState(false);
  const [isClient, setIsClient] = useState(false);

  const {
    isInXR,
    isVRSupported,
    isARSupported,
    isLoading,
    xrInitializing,
    handleEnterVR,
    handleEnterAR,
    handleSessionEnd,
    handleRendererCreated,
  } = useWebXR();

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    const imageFiles = [
      "/images/first.png",
      "/images/second.png",
      "/images/third.png",
      "/images/fourth.png",
      "/images/fifth.png",
    ];
    console.log("Setting images:", imageFiles);
    setImages(imageFiles);
  }, []);

  // Error boundary for the 3D scene
  if (hasError) {
    return <SimpleScene />;
  }

  // Don't render XR components on server
  if (!isClient) {
    return (
      <div className="w-screen h-screen flex items-center justify-center bg-gray-900 text-white">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Loading...</h1>
          <p>Initializing XR components...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen relative">
      <XRControls
        isVRSupported={isVRSupported}
        isARSupported={isARSupported}
        isLoading={isLoading}
        isInXR={isInXR}
        xrInitializing={xrInitializing}
        onEnterVR={handleEnterVR}
        onEnterAR={handleEnterAR}
        onSessionEnd={handleSessionEnd}
      />

      <Canvas
        style={{ background: backgroundColor }}
        camera={{
          position: CAMERA_POSITIONS.NORMAL,
          fov: CAMERA_FOV.NORMAL,
          near: 0.1,
          far: 1000,
        }}
        gl={{
          antialias: true,
          alpha: isInXR, // Enable alpha for AR transparency
          preserveDrawingBuffer: true,
        }}
        onError={(error) => {
          console.error("Canvas error:", error);
          setHasError(true);
        }}
      >
        <ThreeXRSetup handleRendererCreated={handleRendererCreated} />
        <XRSceneContent images={images} isInXR={isInXR} />
      </Canvas>
    </div>
  );
}
