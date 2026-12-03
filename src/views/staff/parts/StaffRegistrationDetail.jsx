import { Separator, Text, Eyebrow } from "@bradley-t-t/sunday-design-system";
import { OrderLine } from "./OrderLine";

export const StaffRegistrationDetail = ({ group, updatingPayment, onToggle }) => {
  const { primary, hasMultiple, orders } = group;
  return (
    <div className="space-y-4 bg-ds-surface-2 p-5">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div>
          <Eyebrow strong className="mb-1">
            Emergency Contact
          </Eyebrow>
          <Text size="sm" weight="medium">
            {primary.emergency_name}
          </Text>
          <Text size="xs" tone="muted">
            {primary.emergency_phone} · {primary.emergency_relation}
          </Text>
        </div>
        <div>
          <Eyebrow strong className="mb-1">
            CashApp
          </Eyebrow>
          {primary.cashapp_username ? (
            <Text size="sm" tone="positive">
              {primary.cashapp_username}
            </Text>
          ) : (
            <Text size="xs" tone="faint">
              Not provided
            </Text>
          )}
        </div>
        <div>
          <Eyebrow strong className="mb-1">
            Full Email
          </Eyebrow>
          <Text size="sm" tone="muted">
            {primary.parent_email}
          </Text>
        </div>
      </div>

      {hasMultiple && (
        <>
          <Separator />
          <div>
            <Eyebrow strong className="mb-3">
              Individual Orders ({orders.length})
            </Eyebrow>
            <div className="space-y-2">
              {orders.map((reg) => (
                <OrderLine
                  key={reg.id}
                  reg={reg}
                  primary={primary}
                  busy={updatingPayment === reg.id}
                  onToggle={() => onToggle(reg.id, reg.payment_status)}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
