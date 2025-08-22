"use client";

import React, { Suspense } from "react";
import { Text, useTexture } from "@react-three/drei";
import { ErrorBoundary } from "react-error-boundary";

interface Image3DProps {
  src: string;
  position?: [number, number, number];
  width?: number;
  height?: number;
  frameColor?: string;
  frameWidth?: number;
  fallbackText?: string;
  showFrame?: boolean;
}

function ImageTexture({
  src,
  width,
  height,
}: {
  src: string;
  width: number;
  height: number;
}) {
  const texture = useTexture(src);

  return (
    <mesh position={[0, 0, 0.01]}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial map={texture} />
    </mesh>
  );
}

function ImageFallback({
  width,
  height,
  text,
}: {
  width: number;
  height: number;
  text: string;
}) {
  return (
    <>
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial color="#f0f0f0" />
      </mesh>
      <Text
        position={[0, 0, 0.02]}
        fontSize={Math.min(width, height) * 0.1}
        color="#666"
        anchorX="center"
        anchorY="middle"
        maxWidth={width * 0.8}
        textAlign="center"
      >
        {text}
      </Text>
    </>
  );
}

export default function Image3D({
  src,
  position = [0, 0, 0],
  width = 4,
  height = 3,
  frameColor = "#333",
  frameWidth = 0.1,
  fallbackText = "Image Loading...",
  showFrame = true,
}: Image3DProps) {
  const hasValidSrc = src && src.trim().length > 0;

  return (
    <group position={position}>
      {/* Background */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>

      {hasValidSrc ? (
        <ErrorBoundary
          fallback={
            <ImageFallback
              width={width}
              height={height}
              text={fallbackText || "Failed to load image"}
            />
          }
        >
          <Suspense
            fallback={
              <ImageFallback width={width} height={height} text="Loading..." />
            }
          >
            <ImageTexture src={src} width={width} height={height} />
          </Suspense>
        </ErrorBoundary>
      ) : (
        <ImageFallback
          width={width}
          height={height}
          text={fallbackText || "No image source"}
        />
      )}

      {showFrame && (
        <mesh position={[0, 0, -0.01]}>
          <planeGeometry args={[width + frameWidth, height + frameWidth]} />
          <meshStandardMaterial color={frameColor} />
        </mesh>
      )}
    </group>
  );
}
