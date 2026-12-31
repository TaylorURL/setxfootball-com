import { Trophy, Shirt, Users, ShieldCheck, DollarSign, Clock, CheckCircle2 } from "lucide-react";
import { Field, Input, Select, Alert } from "@bradley-t-t/sunday-design-system";
import RegistrationService from "../../../services/registrations/RegistrationService";
import { formatDate, formatCurrency } from "../../../utils/formatting/FormatUtility";
import { SHIRT_SIZES, EMERGENCY_RELATIONS } from "../../../constants/camps/CampConstants";
import Skeleton from "../../../components/ui/Skeleton";
import { SpotlightCard } from "../../../components/reactbits";
import RegistrationCardHeader from "./RegistrationCardHeader";

const QUANTITY_OPTIONS = [1, 2, 3, 4, 5].map((num) => ({
  value: String(num),
  label: `${num} shirt(s)`,
}));
const SIZE_OPTIONS = SHIRT_SIZES.map((size) => ({ value: size, label: size }));
const RELATION_OPTIONS = EMERGENCY_RELATIONS.map((relation) => ({
  value: relation,
  label: relation,
}));

const InfoGroup = ({ icon: Icon, title, children }) => (
  <div className="rounded-ds-md border-rule border-ds-border-strong bg-ds-bg p-4">
    <div className="flex items-center gap-2">
      <Icon className="h-3.5 w-3.5 text-ds-accent-bright" aria-hidden="true" />
      <span className="label-caps text-ds-accent-bright">{title}</span>
    </div>
    <div className="mt-3 space-y-2">{children}</div>
  </div>
);

// Only the value waits, in the same line, so nothing moves when it arrives.
const ReadRow = ({ label, value, loading, width = "w-24" }) => (
  <p className="text-sm text-ds-text-muted">
    <span className="text-ds-text-faint">{label}: </span>
    {loading ? (
      <Skeleton as="span" className={`inline-block h-[0.7em] align-middle ${width}`} />
    ) : (
      <span className="text-ds-text">{value}</span>
    )}
  </p>
);

// One card for loading, reading and editing; pass an empty reg with loading while it loads.
const RegistrationCard = ({
  reg,
  loading = false,
  isEditing,
  editForm,
  saving,
  onSave,
  onCancel,
  onEdit,
  onDelete,
  onEditChange,
  onEditField,
}) => {
  const canEdit = !loading && RegistrationService.canEdit(reg);
  const daysRemaining = loading ? 0 : RegistrationService.getDaysRemaining(reg);

  return (
    <SpotlightCard as="article" className="card overflow-hidden" size={420}>
      <RegistrationCardHeader
        reg={reg}
        loading={loading}
        isEditing={isEditing}
        editForm={editForm}
        canEdit={canEdit}
        saving={saving}
        onSave={onSave}
        onCancel={onCancel}
        onEdit={onEdit}
        onDelete={onDelete}
      />

      {/* Same alert in every state so the content below doesn't move. */}
      <div className="px-6 pt-5">
        <Alert
          tone={loading || canEdit ? "warning" : "neutral"}
          icon={<Clock className="h-4 w-4" aria-hidden="true" />}
        >
          {loading ? (
            <Skeleton as="span" className="inline-block h-[0.7em] w-56 align-middle" />
          ) : canEdit ? (
            `Edit window: ${daysRemaining} more day${daysRemaining !== 1 ? "s" : ""}`
          ) : (
            "Edit window expired. Contact us for changes."
          )}
        </Alert>
      </div>

      {/* Off while saving: the form closes when the save ends, and anything typed would go. */}
      <fieldset
        disabled={saving}
        className="grid min-w-0 grid-cols-1 gap-x-10 gap-y-8 p-6 md:grid-cols-2 lg:grid-cols-3"
      >
        <InfoGroup icon={Trophy} title="Camper">
          {isEditing ? (
            <div className="space-y-3">
              <Field label="Name">
                <Input
                  name="kid_name"
                  autoComplete="off"
                  value={editForm.kid_name}
                  onChange={onEditChange}
                />
              </Field>
              <Field label="Age">
                <Input
                  name="age"
                  type="number"
                  autoComplete="off"
                  min="5"
                  max="12"
                  value={editForm.age}
                  onChange={onEditChange}
                />
              </Field>
              <Field label="Nickname">
                <Input
                  name="nickname"
                  autoComplete="off"
                  value={editForm.nickname}
                  onChange={onEditChange}
                  placeholder="Optional"
                />
              </Field>
            </div>
          ) : (
            <>
              <ReadRow label="Age" value={reg.age} loading={loading} width="w-8" />
              <ReadRow
                label="Nickname"
                value={reg.nickname || "None"}
                loading={loading}
                width="w-20"
              />
            </>
          )}
        </InfoGroup>

        <InfoGroup icon={Shirt} title="Shirt Order">
          {isEditing ? (
            <div className="space-y-3">
              <Field label="Size">
                <Select
                  value={editForm.shirt_size}
                  onValueChange={(value) => onEditField("shirt_size", value)}
                  options={SIZE_OPTIONS}
                />
              </Field>
              <Field label="Quantity">
                <Select
                  value={String(editForm.shirt_quantity)}
                  onValueChange={(value) => onEditField("shirt_quantity", value)}
                  options={QUANTITY_OPTIONS}
                />
              </Field>
            </div>
          ) : (
            <>
              <ReadRow label="Size" value={reg.shirt_size} loading={loading} width="w-20" />
              <ReadRow label="Quantity" value={reg.shirt_quantity} loading={loading} width="w-6" />
              <ReadRow
                label="Total"
                value={formatCurrency(reg.total_cost || 0)}
                loading={loading}
                width="w-12"
              />
            </>
          )}
        </InfoGroup>

        <InfoGroup icon={Users} title="Parent / Guardian">
          {isEditing ? (
            <div className="space-y-3">
              <Field label="Name">
                <Input
                  name="parent_name"
                  autoComplete="name"
                  value={editForm.parent_name}
                  onChange={onEditChange}
                />
              </Field>
              <Field label="Phone">
                <Input
                  name="parent_phone"
                  type="tel"
                  autoComplete="tel"
                  value={editForm.parent_phone}
                  onChange={onEditChange}
                />
              </Field>
            </div>
          ) : (
            <>
              <ReadRow label="Name" value={reg.parent_name} loading={loading} width="w-28" />
              <ReadRow label="Phone" value={reg.parent_phone} loading={loading} width="w-24" />
              <ReadRow label="Email" value={reg.parent_email} loading={loading} width="w-32" />
            </>
          )}
        </InfoGroup>

        <InfoGroup icon={ShieldCheck} title="Emergency Contact">
          {isEditing ? (
            <div className="space-y-3">
              <Field label="Name">
                <Input
                  name="emergency_name"
                  autoComplete="off"
                  value={editForm.emergency_name}
                  onChange={onEditChange}
                />
              </Field>
              <Field label="Phone">
                <Input
                  name="emergency_phone"
                  type="tel"
                  autoComplete="off"
                  value={editForm.emergency_phone}
                  onChange={onEditChange}
                />
              </Field>
              <Field label="Relationship">
                <Select
                  value={editForm.emergency_relation}
                  onValueChange={(value) => onEditField("emergency_relation", value)}
                  options={RELATION_OPTIONS}
                />
              </Field>
            </div>
          ) : (
            <>
              <ReadRow label="Name" value={reg.emergency_name} loading={loading} width="w-28" />
              <ReadRow label="Phone" value={reg.emergency_phone} loading={loading} width="w-24" />
              <ReadRow
                label="Relation"
                value={reg.emergency_relation}
                loading={loading}
                width="w-20"
              />
            </>
          )}
        </InfoGroup>

        <InfoGroup icon={DollarSign} title="CashApp Info">
          {isEditing ? (
            <Field label="CashApp Username or Email">
              <Input
                name="cashapp_username"
                value={editForm.cashapp_username}
                onChange={onEditChange}
                placeholder="$username or email"
                autoComplete="off"
              />
            </Field>
          ) : loading ? (
            <p className="text-sm text-ds-text-muted">
              <Skeleton as="span" className="inline-block h-[0.7em] w-28 align-middle" />
            </p>
          ) : reg.cashapp_username ? (
            <p className="inline-flex items-center gap-2 text-sm text-ds-positive">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> {reg.cashapp_username}
            </p>
          ) : (
            <p className="text-sm text-ds-text-faint">Not provided</p>
          )}
        </InfoGroup>

        <InfoGroup icon={Clock} title="Season Info">
          <ReadRow label="Season" value={reg.camp_year} loading={loading} width="w-10" />
          <ReadRow
            label="Signed Up"
            value={loading ? "" : formatDate(reg.created_at)}
            loading={loading}
            width="w-28"
          />
        </InfoGroup>
      </fieldset>
    </SpotlightCard>
  );
};

export default RegistrationCard;
