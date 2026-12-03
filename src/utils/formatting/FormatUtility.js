// The league's zone, not the browser's: a late-December form from a later zone
// would otherwise be filed under next year's camp.
const ZONE = "America/Chicago";

export const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    timeZone: ZONE,
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
};

export const getCurrentYear = () => {
  return Number(
    new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric" }).format(new Date()),
  );
};

// Rounds up, so today counts as one day; a future date counts as past. Null with no date.
// The edit window is measured with this.
export const getDaysSince = (dateString) => {
  if (!dateString) return null;
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now - date);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};
