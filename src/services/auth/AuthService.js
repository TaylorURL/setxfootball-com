// Methods return { data, error } and never throw, except isStaff (a boolean) and
// onAuthStateChange (Supabase's own handle).
import { getSupabase } from "../supabase/SupabaseService";

const AuthService = {
  async signUp(email, password, fullName) {
    const supabase = await getSupabase();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: "user",
        },
      },
    });

    return { data: data ?? null, error: error ?? null };
  },

  async signIn(email, password) {
    const supabase = await getSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    return { data: data ?? null, error: error ?? null };
  },

  async signOut() {
    const supabase = await getSupabase();
    const { error } = await supabase.auth.signOut();
    return { data: null, error: error ?? null };
  },

  async getCurrentUser() {
    const supabase = await getSupabase();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    return { data: user ?? null, error: error ?? null };
  },

  // Asks the auth server, not the stored session: the browser can edit the stored copy.
  async getVerifiedUser() {
    const supabase = await getSupabase();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    return { data: user ?? null, error: error ?? null };
  },

  // current_profile reads auth.uid() on the server, so no one can ask for another
  // user's profile. No profile row yet gives null, not an error.
  async getCurrentProfile() {
    const supabase = await getSupabase();
    const { data, error } = await supabase.rpc("current_profile");
    const profile = Array.isArray(data) ? (data[0] ?? null) : (data ?? null);
    return { data: profile, error: error ?? null };
  },

  // Only staff pass the update policy; anyone else gets an error.
  async updateUserRole(profileId, role) {
    const supabase = await getSupabase();
    const { data, error } = await supabase
      .from("user_profiles")
      .update({ role: role, updated_at: new Date().toISOString() })
      .eq("id", profileId);

    return { data: data ?? null, error: error ?? null };
  },

  // A plain boolean: a profile that can't be read is not staff.
  async isStaff() {
    const { data: profile } = await this.getCurrentProfile();
    return profile?.role === "staff" || profile?.role === "admin";
  },

  // Returns Supabase's { data: { subscription } }; the caller must unsubscribe.
  async onAuthStateChange(callback) {
    const supabase = await getSupabase();
    return supabase.auth.onAuthStateChange(callback);
  },
};

export default AuthService;
