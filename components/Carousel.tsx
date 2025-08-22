"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Text, useTexture } from "@react-three/drei";
import { Button3D, ButtonPresets, Image3D } from ".";

interface CarouselProps {
  images: string[];
  autoRotate?: boolean;
  rotationInterval?: number;
}

export default function Carousel({
  images,
  autoRotate = true,
  rotationInterval = 3000,
}: CarouselProps) {
  const allImages = useMemo(
    () => [...images, "https://picsum.photos/800/600"],
    [images]
  );
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isAutoRotating, setIsAutoRotating] = useState(autoRotate);
  const [isLoaded, setIsLoaded] = useState(false);

  // ✅ Preload images before displaying
  useEffect(() => {
    Promise.all(allImages.map((src: string) => useTexture.preload(src))).then(
      () => setIsLoaded(true)
    );
  }, [allImages]);

  // Auto-rotation
  useEffect(() => {
    if (isAutoRotating) {
      const interval = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
      }, rotationInterval);
      return () => clearInterval(interval);
    }
  }, [isAutoRotating, allImages.length, rotationInterval]);

  const goToPrevious = () => {
    setCurrentImageIndex((prev) =>
      prev > 0 ? prev - 1 : allImages.length - 1
    );
    setIsAutoRotating(false);
    setTimeout(() => setIsAutoRotating(autoRotate), 2000);
  };

  const goToNext = () => {
    setCurrentImageIndex((prev) =>
      prev < allImages.length - 1 ? prev + 1 : 0
    );
    setIsAutoRotating(false);
    setTimeout(() => setIsAutoRotating(autoRotate), 2000);
  };

  const goToImage = (index: number) => {
    setCurrentImageIndex(index);
    setIsAutoRotating(false);
    setTimeout(() => setIsAutoRotating(autoRotate), 2000);
  };

  const toggleAutoRotate = () => {
    setIsAutoRotating(!isAutoRotating);
  };

  const currentImageSrc = allImages[currentImageIndex];

  if (!isLoaded) {
    return (
      <Text
        position={[0, 0, 0]}
        fontSize={0.5}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        Loading images...
      </Text>
    );
  }

  return (
    <group>
      <Image3D
        src={currentImageSrc}
        position={[0, 0, 0]}
        width={4}
        height={3}
        fallbackText={`Image ${currentImageIndex + 1}`}
        frameColor="#333"
        frameWidth={0.2}
      />

      <group position={[0, 0, 2]}>
        <Button3D
          position={[-2.5, 0, 0]}
          {...ButtonPresets.navigation}
          text="←"
          onClick={goToPrevious}
        />
        <Button3D
          position={[2.5, 0, 0]}
          {...ButtonPresets.navigation}
          text="→"
          onClick={goToNext}
        />
        <Button3D
          position={[0, -1.2, 0]}
          {...ButtonPresets.toggle}
          color={isAutoRotating ? "#28a745" : "#666"}
          text={isAutoRotating ? "PAUSE" : "PLAY"}
          onClick={toggleAutoRotate}
        />
        <group position={[0, -2, 0]}>
          {allImages.map((_: string, index: number) => (
            <Button3D
              key={index}
              position={[(index - allImages.length / 2 + 0.5) * 0.6, 0, 0]}
              {...ButtonPresets.dot}
              color={index === currentImageIndex ? "#4a90e2" : "#666"}
              onClick={() => goToImage(index)}
            />
          ))}
        </group>
      </group>

      <Text
        position={[0, 2.5, 0]}
        fontSize={0.3}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        {`${currentImageIndex + 1} / ${allImages.length}`}
      </Text>
    </group>
  );
}
