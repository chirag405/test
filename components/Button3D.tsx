"use client";

import React from "react";
import { Text } from "@react-three/drei";
import { Vector3 } from "three";

interface Button3DProps {
  position: [number, number, number] | Vector3;
  size?: [number, number, number];
  color?: string;
  textColor?: string;
  fontSize?: number;
  text?: string;
  onClick?: () => void;
  disabled?: boolean;
}

export default function Button3D({
  position,
  size = [0.8, 0.6, 0.2],
  color = "#666",
  textColor = "#ffffff",
  fontSize = 0.3,
  text,
  onClick,
  disabled = false,
}: Button3DProps) {
  const handleClick = () => {
    if (!disabled && onClick) {
      onClick();
    }
  };

  const getGeometry = () => {
    return <boxGeometry args={size} />;
  };

  const getMaterialColor = () => {
    if (disabled) return "#444";
    return color;
  };

  const getTextPosition = (): [number, number, number] => {
    if (Array.isArray(position)) {
      return [position[0], position[1], position[2] + 0.11];
    }
    return [position.x, position.y, position.z + 0.11];
  };

  return (
    <group>
      {/* Button Mesh */}
      <mesh
        position={position}
        onClick={handleClick}
        userData={{ clickable: !disabled }}
      >
        {getGeometry()}
        <meshStandardMaterial
          color={getMaterialColor()}
          opacity={disabled ? 0.5 : 1}
          transparent={disabled}
        />
      </mesh>

      {/* Button Text */}
      {text && (
        <Text
          position={getTextPosition()}
          fontSize={fontSize}
          color={disabled ? "#888" : textColor}
          anchorX="center"
          anchorY="middle"
        >
          {text}
        </Text>
      )}
    </group>
  );
}

// Preset button configurations for common use cases
export const ButtonPresets = {
  navigation: {
    size: [0.8, 0.6, 0.2] as [number, number, number],
    color: "#666",
    textColor: "#ffffff",
    fontSize: 0.3,
  },
  toggle: {
    size: [1, 0.5, 0.2] as [number, number, number],
    color: "#666",
    textColor: "#ffffff",
    fontSize: 0.25,
  },
  dot: {
    size: [0.1, 0.1, 0.1] as [number, number, number],
    color: "#666",
  },
  primary: {
    size: [1.2, 0.6, 0.2] as [number, number, number],
    color: "#4a90e2",
    textColor: "#ffffff",
    fontSize: 0.3,
  },
  success: {
    size: [1.2, 0.6, 0.2] as [number, number, number],
    color: "#28a745",
    textColor: "#ffffff",
    fontSize: 0.3,
  },
  danger: {
    size: [1.2, 0.6, 0.2] as [number, number, number],
    color: "#dc3545",
    textColor: "#ffffff",
    fontSize: 0.3,
  },
};
