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

const RegistrationService = {
  // The id is made here, not read back: a parent with no account can't select
  // the row, so a returning insert would come back empty.
  async createRegistration(registrationData, userId = null) {
    const supabase = await getSupabase();
    const row = { id: crypto.randomUUID(), ...buildRegistrationRow(registrationData, userId) };
    const { error } = await supabase.from(REGISTRATIONS_TABLE).insert([row]);

    return { data: error ? null : row, error: error ?? null };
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
  async updateRegistration(id, updates) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from(REGISTRATIONS_TABLE)
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    return { data: data ?? null, error: error ?? null };
  },

  async updateCashAppUsername(id, cashappUsername) {
    return this.updateRegistration(id, { cashapp_username: cashappUsername });
  },

  // No user id filter: staff mark other families' rows paid; the staff policy allows it.
  async updatePaymentStatus(id, status) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from(REGISTRATIONS_TABLE)
      .update({ payment_status: status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    return { data: data ?? null, error: error ?? null };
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

  async deleteRegistration(id) {
    const supabase = await getSupabase();
    const { error } = await supabase.from(REGISTRATIONS_TABLE).delete().eq("id", id);
    return { error: error ?? null };
  },
};

export default RegistrationService;
