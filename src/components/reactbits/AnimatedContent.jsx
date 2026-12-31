// delay and duration are in seconds; distance is in px.
import { motion } from "framer-motion";

const AXIS = {
  up: { key: "y", sign: 1 },
  down: { key: "y", sign: -1 },
  left: { key: "x", sign: 1 },
  right: { key: "x", sign: -1 },
};

const AnimatedContent = ({
  children,
  direction = "up",
  distance = 48,
  delay = 0,
  duration = 0.8,
  scale = false,
  as = "div",
  className,
  ...rest
}) => {
  // Looked up, not made with motion(as): a new component each render remounts the children, and
  // an input inside loses focus at every key.
  const MotionTag = motion[as];
  const { key, sign } = AXIS[direction] ?? AXIS.up;
  const hidden = { opacity: 0, [key]: sign * distance, ...(scale ? { scale: 0.94 } : null) };
  const visible = { opacity: 1, x: 0, y: 0, ...(scale ? { scale: 1 } : null) };

  return (
    <MotionTag
      className={className}
      initial={hidden}
      whileInView={visible}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration, delay, ease: [0.16, 1, 0.3, 1] }}
      {...rest}
    >
      {children}
    </MotionTag>
  );
};

export default AnimatedContent;
