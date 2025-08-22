// Utility script to clear service worker registrations
// Run this in the browser console if you're having service worker issues

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.getRegistrations().then(function (registrations) {
    for (let registration of registrations) {
      registration.unregister();
      console.log("Service worker unregistered");
    }
  });

  // Clear all caches
  caches.keys().then(function (names) {
    for (let name of names) {
      caches.delete(name);
      console.log("Cache deleted:", name);
    }
  });
}
