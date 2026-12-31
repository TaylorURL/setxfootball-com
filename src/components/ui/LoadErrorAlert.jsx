// For a list that is still on screen but could not be refreshed.
import { Alert } from "@bradley-t-t/sunday-design-system";
import { actionClass } from "../../utils/ui/ActionClassUtility";

const LoadErrorAlert = ({ children, onRetry }) => (
  <Alert tone="danger" className="mt-6">
    <span className="flex flex-wrap items-center justify-between gap-3">
      {children}
      <button
        type="button"
        onClick={onRetry}
        className={actionClass({ tone: "outline", size: "sm" })}
      >
        Try Again
      </button>
    </span>
  </Alert>
);

export default LoadErrorAlert;
