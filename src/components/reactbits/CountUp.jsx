// duration is in seconds.
import { useEffect, useState } from "react";
import clsx from "clsx";
import { useScrollReveal } from "../../hooks/motion/useScrollReveal";

// No early margin, or the count finishes before the reader reaches it.
const REVEAL_OPTIONS = { threshold: 0.4, rootMargin: "0px" };

const CountUp = ({
  to,
  from = 0,
  duration = 1.6,
  prefix = "",
  suffix = "",
  as: Tag = "span",
  className,
  ...rest
}) => {
  const { ref, visible } = useScrollReveal(REVEAL_OPTIONS);
  const [value, setValue] = useState(from);

  useEffect(() => {
    if (!visible) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(to);
      return undefined;
    }
    let raf;
    let startTs;
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const tick = (ts) => {
      if (startTs === undefined) startTs = ts;
      const progress = Math.min((ts - startTs) / (duration * 1000), 1);
      setValue(Math.round(from + (to - from) * ease(progress)));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, from, to, duration]);

  return (
    <Tag ref={ref} className={clsx("tabular-nums", className)} {...rest}>
      {prefix}
      {value.toLocaleString()}
      {suffix}
    </Tag>
  );
};

export default CountUp;
