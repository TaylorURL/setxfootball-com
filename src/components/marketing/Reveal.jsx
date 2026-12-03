// The .scroll-animate classes in index.css already handle reduced motion.
// delay is a step from 1 to 8, matching the .delay-N classes there.
import clsx from "clsx";
import { useScrollReveal } from "../../hooks/motion/useScrollReveal";

const VARIANT_CLASS = {
  up: "",
  left: "from-left",
  right: "from-right",
  scale: "scale-in",
};

const Reveal = ({ variant = "up", delay, as: Tag = "div", className, children, ...rest }) => {
  const { ref, visible } = useScrollReveal();

  return (
    <Tag
      ref={ref}
      className={clsx(
        "scroll-animate",
        VARIANT_CLASS[variant],
        delay && `delay-${delay}`,
        visible && "animate-visible",
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
