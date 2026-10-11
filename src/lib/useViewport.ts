import { useSyncExternalStore } from "react";

let snapshot = { width: 0, height: 0 };

const read = () => {
  const { innerWidth: width, innerHeight: height } = window;
  if (width !== snapshot.width || height !== snapshot.height) {
    snapshot = { width, height };
  }
  return snapshot;
};

const subscribe = (onChange: () => void) => {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
};

export const useViewport = () => useSyncExternalStore(subscribe, read);
