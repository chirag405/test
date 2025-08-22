import React from "react";

interface WireframeRoomProps {
  isXRMode?: boolean;
}

export default function WireframeRoom({
  isXRMode = false,
}: WireframeRoomProps) {
  const roomSize = isXRMode ? 6 : 10; // Smaller room for AR
  const halfSize = roomSize / 2;
  const roomHeight = isXRMode ? 3 : 10; // Lower ceiling for AR
  const floorY = isXRMode ? -1.5 : 0; // Lower floor for AR

  return (
    <group>
      {/*floor */}
      <mesh position={[0, floorY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[roomSize, roomSize, 10, 10]} />
        <meshBasicMaterial
          color="#00ff88"
          wireframe={!isXRMode}
          transparent
          opacity={isXRMode ? 0.05 : 0.6}
          visible={!isXRMode}
        />
      </mesh>
      {/*  ceiling */}
      <mesh
        position={[0, floorY + roomHeight, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[roomSize, roomSize, 10, 10]} />
        <meshBasicMaterial
          color="#00ff88"
          wireframe={!isXRMode}
          transparent
          opacity={isXRMode ? 0.05 : 0.4}
          visible={!isXRMode}
        />
      </mesh>
      {/* Back wall  */}
      <mesh position={[0, floorY + roomHeight / 2, -halfSize]}>
        <planeGeometry args={[roomSize, roomHeight, 10, 10]} />
        <meshBasicMaterial
          color="#00ff88"
          wireframe={!isXRMode}
          transparent
          opacity={isXRMode ? 0.05 : 0.5}
          visible={!isXRMode}
        />
      </mesh>
      {/* Left wall  */}
      <mesh
        position={[-halfSize, floorY + roomHeight / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <planeGeometry args={[roomSize, roomHeight, 10, 10]} />
        <meshBasicMaterial
          color="#00ff88"
          wireframe={!isXRMode}
          transparent
          opacity={isXRMode ? 0.05 : 0.5}
          visible={!isXRMode}
        />
      </mesh>
      {/* Right wall */}
      <mesh
        position={[halfSize, floorY + roomHeight / 2, 0]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <planeGeometry args={[roomSize, roomHeight, 10, 10]} />
        <meshBasicMaterial
          color="#00ff88"
          wireframe={!isXRMode}
          transparent
          opacity={isXRMode ? 0.05 : 0.5}
          visible={!isXRMode}
        />
      </mesh>
    </group>
  );
}
