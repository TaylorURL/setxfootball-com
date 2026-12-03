// Wrap placeholders in LoadingRegion so a screen reader hears the label once, not each empty box.
import clsx from "clsx";

const Skeleton = ({ as: Tag = "div", className, ...rest }) => (
  <Tag aria-hidden="true" className={clsx("skeleton", className)} {...rest} />
);

export const LoadingRegion = ({ label, className, children }) => (
  <div aria-busy="true" aria-live="polite" role="status" className={className}>
    <span className="sr-only">{label}</span>
    {children}
  </div>
);

export default Skeleton;
