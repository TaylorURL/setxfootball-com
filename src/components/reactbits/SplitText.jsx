// Uses BlurText's keyframe, held paused until in view; the wrapper carries the
// accessible name so a screen reader hears one line, not each span. delay is ms per unit.
import { useMemo } from "react";
import clsx from "clsx";
import { useScrollReveal } from "../../hooks/motion/useScrollReveal";

// No early margin: the shared reveal's margin would fire a short heading a screen too soon.
const REVEAL_OPTIONS = { threshold: 0.3, rootMargin: "0px" };

const SplitText = ({
  text = "",
  splitType = "chars",
  delay = 40,
  as: Tag = "span",
  className,
  ...rest
}) => {
  const { ref, visible } = useScrollReveal(REVEAL_OPTIONS);

  // Whitespace stays as its own unit so the line can wrap; it takes no turn in the stagger.
  const units = useMemo(() => {
    const parts = splitType === "words" ? text.split(/(\s+)/) : Array.from(text);
    let turn = 0;
    return parts.map((part) => {
      const blank = part.trim() === "";
      return { part, blank, at: blank ? 0 : turn++ * delay };
    });
  }, [text, splitType, delay]);

  return (
    <Tag
      ref={ref}
      className={clsx("inline-block", className)}
      style={{ "--rb-blur-from": "0.5em", "--rb-blur-amount": "4px" }}
      role="img"
      aria-label={text}
      {...rest}
    >
      {units.map(({ part, blank, at }, index) =>
        blank ? (
          <span key={index} aria-hidden="true">
            {part}
          </span>
        ) : (
          <span
            key={index}
            aria-hidden="true"
            className={clsx("inline-block rb-blur-word", !visible && "rb-blur-word-held")}
            style={{ "--rb-blur-delay": `${at}ms` }}
          >
            {part}
          </span>
        ),
      )}
    </Tag>
  );
};

export default SplitText;
