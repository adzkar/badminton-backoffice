import { ScreenSize } from "@/types/screenSize";
import { useState, useEffect } from "react";

const breakpoints = {
  smallPhone: 425,
  phone: 768, // md breakpoint in Tailwind
  tablet: 1024, // lg breakpoint in Tailwind
};

export function useScreenSize(): ScreenSize {
  const [screenSize, setScreenSize] = useState<ScreenSize>(() => {
    if (typeof window === "undefined") return "desktop";

    const width = window.innerWidth;
    if (width < breakpoints.smallPhone) return "smallPhone";
    if (width < breakpoints.phone) return "phone";
    if (width < breakpoints.tablet) return "tablet";
    return "desktop";
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleResize = () => {
      const width = window.innerWidth;
      if (width < breakpoints.smallPhone) {
        setScreenSize("smallPhone");
      } else if (width < breakpoints.phone) {
        setScreenSize("phone");
      } else if (width < breakpoints.tablet) {
        setScreenSize("tablet");
      } else {
        setScreenSize("desktop");
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return screenSize;
}

// Helper hooks for specific screen sizes
export function useIsSmallPhone(): boolean {
  return useScreenSize() === "smallPhone";
}

export function useIsPhone(): boolean {
  return useScreenSize() === "phone";
}

export function useIsTablet(): boolean {
  return useScreenSize() === "tablet";
}

export function useIsDesktop(): boolean {
  return useScreenSize() === "desktop";
}

export function useIsSmallerThanDesktop(): boolean {
  const size = useScreenSize();
  return size === "phone" || size === "tablet" || size === "smallPhone";
}

export function useIsSmallerThanTablet(): boolean {
  const size = useScreenSize();
  return size === "smallPhone" || size === "phone";
}

export function useIsTabletOrPhone(): boolean {
  const size = useScreenSize();
  return size === "phone" || size === "tablet" || size === "smallPhone";
}
