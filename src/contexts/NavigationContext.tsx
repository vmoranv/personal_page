import { createContext, useState, useEffect, useCallback, useRef, type ReactNode } from 'react';
import { useGesture } from '../hooks/useGesture';
import type { PageConfig, GestureType, NavigationContextValue } from '../types';

// eslint-disable-next-line react-refresh/only-export-components
export const NavigationContext = createContext<NavigationContextValue | null>(null);

interface NavigationProviderProps {
  children: ReactNode;
  pages: PageConfig[];
  initialPage?: string;
}

export function NavigationProvider({ children, pages, initialPage }: NavigationProviderProps) {
  const [currentPage, setCurrentPage] = useState(initialPage || pages[0]?.id || 'home');
  const [gestureNavEnabled, setGestureNavEnabled] = useState(true);
  const [lastGesture, setLastGesture] = useState<GestureType>('none');
  const gestureStartTimeRef = useRef<number>(0);

  const { currentGesture, confidence } = useGesture();

  const navigateTo = useCallback((pageId: string) => {
    if (pages.some((p) => p.id === pageId)) {
      setCurrentPage(pageId);
    }
  }, [pages]);

  // Gesture-based navigation with hold detection and swipe support
  useEffect(() => {
    if (!gestureNavEnabled) return;

    // Handle swipe gestures for page cycling (immediate, no hold required)
    if (currentGesture === 'swipe_left' || currentGesture === 'swipe_right') {
      const currentIndex = pages.findIndex((p) => p.id === currentPage);
      if (currentIndex === -1) return;

      let targetIndex: number;
      if (currentGesture === 'swipe_left') {
        // Swipe left = go to previous page (cycle)
        targetIndex = currentIndex === 0 ? pages.length - 1 : currentIndex - 1;
      } else {
        // Swipe right = go to next page (cycle)
        targetIndex = currentIndex === pages.length - 1 ? 0 : currentIndex + 1;
      }

      const targetPage = pages[targetIndex];
      if (targetPage) {
        requestAnimationFrame(() => {
          navigateTo(targetPage.id);
        });
      }
      return;
    }

    // Only trigger on specific gestures (not pinch/spread which control particles)
    const navGestures: GestureType[] = ['peace', 'thumbs_up', 'ok_sign', 'pointing_up'];

    if (navGestures.includes(currentGesture) && confidence > 0.7) {
      if (currentGesture === lastGesture) {
        // Check hold time
        if (gestureStartTimeRef.current === 0) {
            gestureStartTimeRef.current = Date.now();
        }
        
        const holdDuration = Date.now() - gestureStartTimeRef.current;

        // Navigate after holding gesture for 1000ms
        if (holdDuration >= 1000) {
          const targetPage = pages.find((p) => p.gesture === currentGesture);
          if (targetPage && targetPage.id !== currentPage) {
            // Defer navigation to avoid synchronous state update during render/effect
            requestAnimationFrame(() => {
              navigateTo(targetPage.id);
            });
            // Reset start time to prevent multiple navigations
            gestureStartTimeRef.current = 0;
            // Also reset last gesture to require a "fresh" gesture for next action
            requestAnimationFrame(() => setLastGesture('none'));
          }
        }
      } else {
        if (currentGesture !== lastGesture) {
            requestAnimationFrame(() => setLastGesture(currentGesture));
        }
        gestureStartTimeRef.current = Date.now();
      }
    } else {
      gestureStartTimeRef.current = 0;
      if (currentGesture !== lastGesture) {
        requestAnimationFrame(() => setLastGesture(currentGesture));
      }
    }
  }, [currentGesture, confidence, gestureNavEnabled, lastGesture, pages, currentPage, navigateTo]);

  const value: NavigationContextValue = {
    currentPage,
    pages,
    navigateTo,
    gestureNavEnabled,
    setGestureNavEnabled,
  };

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
}

