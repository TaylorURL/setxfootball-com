import { Button, Badge } from "@bradley-t-t/sunday-design-system";

export const PaymentToggle = ({ status, camper, busy, onToggle }) => {
  const paid = status === "paid";
  return (
    <Button
      variant="ghost"
      size="xs"
      className="control px-0"
      loading={busy}
      aria-label={`Mark ${camper}'s Payment as ${paid ? "Pending" : "Paid"}`}
      onClick={(event) => {
        event.stopPropagation();
        onToggle();
      }}
    >
      <Badge tone={paid ? "positive" : "warning"} variant="soft" dot>
        {paid ? "Paid" : "Pending"}
      </Badge>
    </Button>
  );
};
