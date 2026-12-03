// The client is imported on first call: it is about a third of the bundle and
// most visitors never query. No fallback URL or key, so live credentials never get committed.
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

let pending = null;

export const getSupabase = () => {
  if (!pending) {
    if (!supabaseUrl || !supabaseKey) {
      return Promise.reject(
        new Error(
          "Missing required Supabase environment variables: " +
            "REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY must be set",
        ),
      );
    }
    pending = import("@supabase/supabase-js").then(({ createClient }) =>
      createClient(supabaseUrl, supabaseKey),
    );
  }
  return pending;
};

// Whether this browser could hold a session, checked without loading the client.
// Matches the `sb-<ref>-auth-token` prefix because large sessions and the PKCE
// verifier use numbered or suffixed keys; tokens in the URL count too.
export const hasStoredSession = () => {
  if (typeof window === "undefined" || !supabaseUrl) return false;

  let prefix;
  try {
    prefix = `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token`;
  } catch {
    return false;
  }

  const hash = window.location.hash || "";
  if (hash.includes("access_token=") || hash.includes("error_description=")) return true;
  if ((window.location.search || "").includes("code=")) return true;

  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(prefix)) return true;
    }
    return false;
  } catch {
    // Storage the browser refuses to open answers nothing either way, and a
    // reader wrongly treated as signed out is worse than a download nobody
    // needed, so the client is left to decide it.
    return true;
  }
};
