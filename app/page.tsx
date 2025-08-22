"use client";

import Scene from "@/scene/Scene";
import ServiceWorkerRegistration from "../components/ServiceWorkerRegistration";

export default function Home() {
  return (
    <div className="w-screen h-screen">
      <ServiceWorkerRegistration />
      <div className="absolute top-0 left-0 z-50 p-4 text-white text-sm">
        <p>XR Debug: Check console for XR support info</p>
      </div>
      <Scene backgroundColor="#0a0a0a" />
    </div>
  );
}
