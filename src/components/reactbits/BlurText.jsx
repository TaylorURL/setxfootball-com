// role="img" lets the wrapper carry the whole line as its name, so a screen reader
// hears one sentence, not each word. delay is ms per word.
import { Fragment } from "react";
import clsx from "clsx";

const BlurText = ({
  text = "",
  delay = 120,
  direction = "bottom",
  as: Tag = "p",
  className,
  ...rest
}) => {
  const words = text.split(" ");

  return (
    <Tag
      className={clsx("inline-block", className)}
      style={{ "--rb-blur-from": direction === "top" ? "-16px" : "16px" }}
      role="img"
      aria-label={text}
      {...rest}
    >
      {/* The space sits outside the inline-block span: inside it, the browser
          drops it and the words run together. */}
      {words.map((word, index) => (
        <Fragment key={index}>
          <span
            aria-hidden="true"
            className="inline-block rb-blur-word"
            style={{ "--rb-blur-delay": `${index * delay}ms` }}
          >
            {word}
          </span>
          {index < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </Tag>
  );
};

export default BlurText;
