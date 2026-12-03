import { Shirt } from "lucide-react";
import { Card, Badge, Text } from "@bradley-t-t/sunday-design-system";
import { formatDate, formatCurrency } from "../../../utils/formatting/FormatUtility";
import { parseShirtOrders } from "../../../utils/registrations/ShirtOrderUtility";
import { PaymentToggle } from "./PaymentToggle";

const RecipientLine = ({ detail }) => (
  <div className="flex flex-wrap items-center gap-2">
    <Text size="xs" weight="medium" as="span">
      {detail.size}
    </Text>
    <span aria-hidden="true" className="text-ds-text-faint">
      /
    </span>
    <Text size="xs" tone="muted" as="span">
      {detail.recipient}
    </Text>
    {detail.type && (
      <Badge
        tone={detail.type.toLowerCase() === "camper" ? "indigo" : "violet"}
        variant="soft"
        size="sm"
      >
        {detail.type}
      </Badge>
    )}
  </div>
);

export const OrderLine = ({ reg, primary, busy, onToggle }) => {
  const namesDiffer = reg.kid_name.trim().toLowerCase() !== primary.kid_name.trim().toLowerCase();
  const shirtDetails = parseShirtOrders(reg.shirt_size);
  const hasRecipients = shirtDetails.some((detail) => detail.recipient);
  return (
    <Card variant="outline" padding="sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Text size="sm" tone="muted" as="span" className="inline-flex items-center gap-2">
            <Shirt className="h-3.5 w-3.5 text-ds-text-faint" aria-hidden="true" />
            {hasRecipients
              ? shirtDetails.map((detail) => detail.size).join(", ")
              : reg.shirt_size}{" "}
            x{reg.shirt_quantity}
          </Text>
          <Text size="sm" weight="semibold" as="span">
            {formatCurrency(reg.total_cost)}
          </Text>
          <Text size="xs" tone="faint" as="span">
            {formatDate(reg.created_at)}
          </Text>
        </div>
        <PaymentToggle
          status={reg.payment_status}
          camper={reg.kid_name}
          busy={busy}
          onToggle={onToggle}
        />
      </div>
      {hasRecipients && (
        <div className="mt-2 space-y-1 pl-6">
          {shirtDetails.map(
            (detail, index) => detail.recipient && <RecipientLine key={index} detail={detail} />,
          )}
        </div>
      )}
      {namesDiffer && !hasRecipients && (
        <Text size="xs" tone="faint" className="mt-2 pl-6">
          Registered as: <span className="font-medium text-ds-text-muted">{reg.kid_name}</span>
        </Text>
      )}
    </Card>
  );
};
