// delay and duration are in seconds.
import { motion } from "framer-motion";

const FadeContent = ({
  children,
  delay = 0,
  duration = 0.9,
  blur = false,
  as = "div",
  className,
  ...rest
}) => {
  const MotionTag = motion(as);
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, ...(blur ? { filter: "blur(8px)" } : null) }}
      whileInView={{ opacity: 1, ...(blur ? { filter: "blur(0px)" } : null) }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration, delay, ease: [0.16, 1, 0.3, 1] }}
      {...rest}
    >
      {children}
    </MotionTag>
  );
};

export default FadeContent;
