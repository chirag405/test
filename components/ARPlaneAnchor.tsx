import React, { useRef, useState, useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

interface ARPlaneAnchorProps {
  children: React.ReactNode;
  position?: [number, number, number];
  isInXR?: boolean;
}

export default function ARPlaneAnchor({
  children,
  position = [0, 0, -5],
  isInXR = false,
}: ARPlaneAnchorProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const [anchorPosition, setAnchorPosition] =
    useState<[number, number, number]>(position);
  const [isPlaced, setIsPlaced] = useState(false);

  // Handle click/tap to place object anywhere user clicks
  useEffect(() => {
    if (!isInXR) {
      setAnchorPosition(position);
      setIsPlaced(true);
      return;
    }

    const handleClick = (event: MouseEvent | TouchEvent) => {
      event.preventDefault();

      // Get normalized device coordinates
      let clientX: number, clientY: number;
      if (event instanceof TouchEvent) {
        clientX = event.touches[0].clientX;
        clientY = event.touches[0].clientY;
      } else {
        clientX = event.clientX;
        clientY = event.clientY;
      }

      // Calculate position relative to camera
      const direction = new THREE.Vector3();
      camera.getWorldDirection(direction);

      // Place 1.5 meters in front of camera
      const newPosition = camera.position.clone();
      newPosition.add(direction.multiplyScalar(1.5));

      // Add some horizontal offset based on click position
      const offsetX = (clientX / window.innerWidth - 0.5) * 2; // -1 to 1
      const offsetY = (clientY / window.innerHeight - 0.5) * -1; // Invert Y

      newPosition.x += offsetX * 0.5;
      newPosition.y += offsetY * 0.3;

      setAnchorPosition([newPosition.x, newPosition.y, newPosition.z]);
      setIsPlaced(true);
    };

    // Add event listeners
    window.addEventListener("click", handleClick);
    window.addEventListener("touchend", handleClick);

    return () => {
      window.removeEventListener("click", handleClick);
      window.removeEventListener("touchend", handleClick);
    };
  }, [isInXR, camera, position]);

  // Auto-place when entering AR mode
  useEffect(() => {
    if (isInXR && !isPlaced) {
      setTimeout(() => {
        const direction = new THREE.Vector3();
        camera.getWorldDirection(direction);
        const newPosition = camera.position.clone();
        newPosition.add(direction.multiplyScalar(1.5));
        newPosition.y -= 0.2; // Slightly below eye level

        setAnchorPosition([newPosition.x, newPosition.y, newPosition.z]);
        setIsPlaced(true);
      }, 500);
    } else if (!isInXR) {
      setIsPlaced(false);
    }
  }, [isInXR, camera, isPlaced]);

  return (
    <group ref={groupRef} position={anchorPosition}>
      {children}
    </group>
  );
}
