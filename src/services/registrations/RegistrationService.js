// Methods return { data, error } and never throw.
import { getSupabase } from "../supabase/SupabaseService";
import {
  SHIRT_PRICE,
  EDIT_WINDOW_DAYS,
  PAYMENT_STATUSES,
} from "../../constants/camps/CampConstants";
import { getDaysSince, getCurrentYear } from "../../utils/formatting/FormatUtility";

const REGISTRATIONS_TABLE = "camp_registrations";

// total_cost and camp_year are computed here, never taken from the caller, so a
// client can't set its own price or backdate a sign-up.
const buildRegistrationRow = (formData, userId) => ({
  user_id: userId,
  kid_name: formData.kidName,
  age: parseInt(formData.age, 10),
  nickname: formData.nickname || null,
  shirt_size: formData.shirtSize,
  shirt_quantity: parseInt(formData.shirtQuantity, 10),
  total_cost: formData.shirtQuantity * SHIRT_PRICE,
  parent_name: formData.parentName,
  parent_phone: formData.parentPhone,
  parent_email: formData.parentEmail,
  emergency_name: formData.emergencyName,
  emergency_phone: formData.emergencyPhone,
  emergency_relation: formData.emergencyRelation,
  cashapp_username: formData.cashappUsername || null,
  payment_status: PAYMENT_STATUSES.PENDING,
  camp_year: getCurrentYear(),
});

// Postgres and PostgREST codes: a row with this id exists; no row matched; no grant.
const DUPLICATE_ROW = "23505";
const NO_ROW = "PGRST116";
const NOT_ALLOWED = "42501";

const VERSION_COLUMNS = ["updated_at", "payment_status", "total_cost"];

// Limits a write to the values the caller read, so a change made since then
// is refused rather than overwritten.
const matchSeen = (query, registration, columns = VERSION_COLUMNS) =>
  columns.reduce((matched, column) => {
    const value = registration[column] ?? null;
    return value === null ? matched.is(column, null) : matched.eq(column, value);
  }, query);

// True when a write matched no row: it changed, is gone, or a policy refused it.
export const isStaleWrite = (error) => error?.code === NO_ROW;

// True when the database answered with a refusal, so the row is known not to be saved. A lost
// reply carries no code of this shape.
export const isKnownRefusal = (error) => /^(PGRST\w+|[0-9A-Z]{5})$/.test(error?.code ?? "");

// True when this visitor can't read or change the row at all, as when signed out.
export const isOutOfReach = (error) => error?.code === NO_ROW || error?.code === NOT_ALLOWED;

const RegistrationService = {
  // The id is made here, not read back: a parent with no account can't select
  // the row, so a returning insert would come back empty.
  draftRegistration(registrationData, userId = null, id = crypto.randomUUID()) {
    return { id, ...buildRegistrationRow(registrationData, userId) };
  },

  // Send a retry with the same id, so it can't add a second row. `alreadySaved` means an
  // earlier try with that id landed, and the table holds that try's details, not this row's.
  async createRegistration(row) {
    const supabase = await getSupabase();
    const { error } = await supabase.from(REGISTRATIONS_TABLE).insert([row]);
    const alreadySaved = error?.code === DUPLICATE_ROW;
    if (error && !alreadySaved) return { data: null, error, alreadySaved };

    return { data: row, error: null, alreadySaved };
  },

  async getRegistrationById(id) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from(REGISTRATIONS_TABLE)
      .select("*")
      .eq("id", id)
      .single();

    return { data: data ?? null, error: error ?? null };
  },

  async getRegistrationsByEmail(email) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from(REGISTRATIONS_TABLE)
      .select("*")
      .eq("parent_email", email)
      .order("created_at", { ascending: false });

    return { data: data ?? [], error: error ?? null };
  },

  async getRegistrationsByYear(year) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from(REGISTRATIONS_TABLE)
      .select("*")
      .eq("camp_year", year)
      .order("created_at", { ascending: false });

    return { data: data ?? [], error: error ?? null };
  },

  // Falls back to the current year so the staff panel always has a year to filter by.
  async getAllYears() {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from(REGISTRATIONS_TABLE)
      .select("camp_year")
      .order("camp_year", { ascending: false });

    const fallback = [getCurrentYear()];

    if (error) return { data: fallback, error };

    const uniqueYears = [...new Set(data.map((row) => row.camp_year))];
    return {
      data: uniqueYears.length > 0 ? uniqueYears : fallback,
      error: null,
    };
  },

  // No owner filter here: the update policy decides which rows an account may change.
  // `registration` is the row as the caller last read it; isStaleWrite tells a refusal apart.
  async updateRegistration(registration, updates, seenColumns = VERSION_COLUMNS) {
    const supabase = await getSupabase();
    const { data, error } = await matchSeen(
      supabase
        .from(REGISTRATIONS_TABLE)
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", registration.id),
      registration,
      seenColumns,
    )
      .select()
      .single();

    return { data: data ?? null, error: error ?? null };
  },

  // Matches only its own column: the payment page's row was never read back, so it has no updated_at.
  // `sentValues` are the ones this visitor already tried: a row holding one is their own save whose
  // reply was lost. Any other refusal comes back as an error, with the current row when it can be read.
  async updateCashAppUsername(registration, cashappUsername, sentValues = []) {
    const save = (seen) =>
      this.updateRegistration(seen, { cashapp_username: cashappUsername }, ["cashapp_username"]);

    const first = await save(registration);
    if (!isStaleWrite(first.error)) return first;

    const { data: current, error: readError } = await this.getRegistrationById(registration.id);
    if (readError) return { data: null, error: readError };
    if (current.cashapp_username === cashappUsername) return { data: current, error: null };
    if (!sentValues.includes(current.cashapp_username)) {
      return { data: current, error: first.error };
    }
    return save(current);
  },

  // No user id filter: staff mark other families' rows paid; the staff policy allows it.
  async updatePaymentStatus(registration, status) {
    return this.updateRegistration(registration, { payment_status: status });
  },

  // The edit window counts from sign-up, not the camp date; the database enforces it too.
  canEdit(registration) {
    const daysSinceCreation = getDaysSince(registration?.created_at);
    return daysSinceCreation !== null && daysSinceCreation <= EDIT_WINDOW_DAYS;
  },

  getDaysRemaining(registration) {
    const daysSinceCreation = getDaysSince(registration?.created_at);
    if (daysSinceCreation === null) return 0;
    return Math.max(0, EDIT_WINDOW_DAYS - daysSinceCreation);
  },

  async deleteRegistration(registration) {
    const supabase = await getSupabase();
    const { error } = await matchSeen(
      supabase.from(REGISTRATIONS_TABLE).delete().eq("id", registration.id),
      registration,
    )
      .select("id")
      .single();
    return { error: error ?? null };
  },
};

export default RegistrationService;
