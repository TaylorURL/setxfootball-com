import { useRef, useState } from "react";
import clsx from "clsx";

const SpotlightCard = ({
  children,
  spotlightColor = "var(--ds-accent-soft)",
  size = 320,
  as: Tag = "div",
  className,
  ...rest
}) => {
  const ref = useRef(null);
  const glowRef = useRef(null);
  const [opacity, setOpacity] = useState(0);

  // Written to CSS properties, not state, so mousemove doesn't re-render every frame.
  const handleMove = (event) => {
    const rect = ref.current?.getBoundingClientRect();
    const glow = glowRef.current;
    if (!rect || !glow) return;
    glow.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    glow.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  };

  return (
    <Tag
      ref={ref}
      onMouseMove={handleMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={clsx("relative overflow-hidden", className)}
      {...rest}
    >
      <span
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity,
          background: `radial-gradient(${size}px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${spotlightColor}, transparent 70%)`,
        }}
      />
      {children}
    </Tag>
  );
};

export default SpotlightCard;
