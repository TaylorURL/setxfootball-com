// Returns { ref, visible }. visible stays true after the first time in view, so
// nothing animates again on scroll-up.
import { useEffect, useRef, useState } from "react";

const DEFAULT_OPTIONS = { threshold: 0.12, rootMargin: "0px 0px -60px 0px" };

export const useScrollReveal = (options = DEFAULT_OPTIONS) => {
  const { threshold, rootMargin } = { ...DEFAULT_OPTIONS, ...options };
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold, rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  return { ref, visible };
};
