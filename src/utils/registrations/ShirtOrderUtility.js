// The shirt_size column holds every shirt in one string. Encode and decode stay
// side by side here so the two formats can't drift apart.
const SHIRT_RECIPIENT_TYPES = { CAMPER: "Camper", FAMILY: "Family" };

const toRecipientTypeLabel = (type) =>
  String(type).toLowerCase() === "family"
    ? SHIRT_RECIPIENT_TYPES.FAMILY
    : SHIRT_RECIPIENT_TYPES.CAMPER;

// Gives e.g. "Youth M (John - Camper), Adult L (Mom - Family)".
export const encodeShirtOrders = (shirts, fallbackRecipient) =>
  shirts
    .map((shirt) => {
      const recipient = shirt.recipient.trim() || fallbackRecipient;
      return `${shirt.size} (${recipient} - ${toRecipientTypeLabel(shirt.type)})`;
    })
    .join(", ");

const SHIRT_ENTRY_PATTERN = /^(.+?)\s*\((.+?)\s*-\s*(Camper|Family)\)$/i;

// Older rows hold a bare size like "Youth M"; those get a null recipient and type.
export const parseShirtOrders = (shirtSize) => {
  if (!shirtSize) return [];
  return shirtSize.split(",").map((part) => {
    const trimmed = part.trim();
    const match = trimmed.match(SHIRT_ENTRY_PATTERN);
    if (match) {
      return { size: match[1].trim(), recipient: match[2].trim(), type: match[3] };
    }
    return { size: trimmed, recipient: null, type: null };
  });
};
