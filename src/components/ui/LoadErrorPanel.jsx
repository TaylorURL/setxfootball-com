// Stands where a list would be when it could not be read, so a failed read never looks empty.
import { TriangleAlert } from "lucide-react";
import { actionClass } from "../../utils/ui/ActionClassUtility";

const LoadErrorPanel = ({ title, children, onRetry }) => (
  <div
    role="alert"
    className="mt-8 rounded-ds-lg border-rule border-dashed border-ds-border-strong bg-ds-bg-elevated p-12 text-center"
  >
    <TriangleAlert className="mx-auto h-7 w-7 text-ds-accent-bright" aria-hidden="true" />
    <h2 className="display mt-5 text-2xl text-ds-text">{title}</h2>
    <p className="body-copy mx-auto mt-3 max-w-md text-ds-text-muted">{children}</p>
    <button type="button" onClick={onRetry} className={actionClass({ className: "mt-7" })}>
      Try Again
    </button>
  </div>
);

export default LoadErrorPanel;
