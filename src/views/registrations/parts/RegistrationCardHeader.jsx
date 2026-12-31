import { Pencil, Trash2, Save, X } from "lucide-react";
import { formatDate } from "../../../utils/formatting/FormatUtility";
import { actionClass } from "../../../utils/ui/ActionClassUtility";
import Skeleton from "../../../components/ui/Skeleton";

const StatusPill = ({ paid, loading }) =>
  loading ? (
    <Skeleton className="h-[30px] w-[92px]" />
  ) : (
    <span
      className={`label-caps inline-flex items-center gap-2 rounded-ds-sm border-rule border-ds-border-strong px-3 py-1.5 ${
        paid ? "bg-ds-positive text-ds-on-accent" : "bg-ds-gold text-ds-on-gold"
      }`}
    >
      {paid ? "Paid" : "Pending"}
    </span>
  );

const RegistrationCardHeader = ({
  reg,
  loading,
  isEditing,
  editForm,
  canEdit,
  saving,
  onSave,
  onCancel,
  onEdit,
  onDelete,
}) => (
  <div className="relative flex flex-col gap-5 rounded-t-[20px] border-b-rule border-ds-border-strong bg-ds-bg-recessed p-6 sm:flex-row sm:items-end sm:justify-between">
    <div className="pb-1">
      <span className="label-caps text-ds-text-muted">Camper</span>
      <h3 className="display mt-2 text-2xl text-ds-text sm:text-3xl">
        {loading ? (
          <Skeleton as="span" className="inline-block h-[0.7em] w-48 align-middle" />
        ) : isEditing ? (
          editForm.kid_name
        ) : (
          reg.kid_name
        )}
      </h3>
      <span className="body-copy mt-2 inline-block text-sm text-ds-text-faint">
        Signed up{" "}
        {loading ? (
          <Skeleton as="span" className="inline-block h-[0.7em] w-28 align-middle" />
        ) : (
          formatDate(reg.created_at)
        )}
      </span>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <StatusPill paid={reg.payment_status === "paid"} loading={loading} />
      {loading ? (
        <>
          <Skeleton className="h-control w-[86px]" />
          <Skeleton className="h-control w-[104px]" />
        </>
      ) : isEditing ? (
        <>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            aria-busy={saving}
            className={actionClass({ size: "sm" })}
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            {saving ? "Saving…" : "Save"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className={actionClass({ tone: "outline", size: "sm" })}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" /> Cancel
          </button>
        </>
      ) : (
        <>
          {canEdit && (
            <button
              type="button"
              onClick={onEdit}
              disabled={saving}
              className={actionClass({ tone: "outline", size: "sm" })}
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
            </button>
          )}
          <button
            type="button"
            onClick={onDelete}
            disabled={saving}
            className={actionClass({ tone: "danger", size: "sm" })}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
          </button>
        </>
      )}
    </div>
  </div>
);

export default RegistrationCardHeader;
