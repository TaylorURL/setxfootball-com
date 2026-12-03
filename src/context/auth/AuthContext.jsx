/**
 * Session state for the whole app: who is signed in, the profile row that
 * carries their role, and whether either is known yet.
 *
 * The mutating methods throw on failure instead of returning `{ data, error }`.
 * Role flags read false until the profile loads, so gate on `loading`, not `user`.
 */
import React, { createContext, useContext, useState, useEffect } from "react";
import AuthService from "../../services/auth/AuthService";
import { hasStoredSession } from "../../services/supabase/SupabaseService";

const AuthContext = createContext({});

/** @returns {{ user: object|null, userProfile: object|null, loading: boolean, signUp: Function, signIn: Function, signOut: Function, isStaff: Function, isAdmin: Function }} */
export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      // With no stored session, skip loading the auth client, the site's
      // largest chunk, just to learn nobody is signed in.
      if (!hasStoredSession()) {
        setLoading(false);
        return;
      }

      try {
        const { data: verified } = await AuthService.getVerifiedUser();
        setUser(verified ?? null);
        if (verified) {
          await loadUserProfile();
        }
      } catch (error) {
        console.error("Error initializing auth:", error);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // A missing or unreadable profile leaves the role flags false, which is the
  // safe answer: a user whose role cannot be established is not staff.
  const loadUserProfile = async () => {
    const { data: profile } = await AuthService.getCurrentProfile();
    setUserProfile(profile);
  };

  // Does not set the user: no session exists until the email is confirmed.
  const signUp = async (email, password, fullName) => {
    const { data, error } = await AuthService.signUp(email, password, fullName);
    if (error) throw error;
    return data;
  };

  const signIn = async (email, password) => {
    const { data, error } = await AuthService.signIn(email, password);
    if (error) throw error;
    setUser(data.user);
    if (data.user) {
      await loadUserProfile();
    }
    return data;
  };

  const signOut = async () => {
    const { error } = await AuthService.signOut();
    if (error) throw error;
    setUser(null);
    setUserProfile(null);
  };

  // Admins count as staff.
  const isStaff = () => {
    return userProfile?.role === "staff" || userProfile?.role === "admin";
  };

  const isAdmin = () => {
    return userProfile?.role === "admin";
  };

  const value = {
    user,
    userProfile,
    loading,
    signUp,
    signIn,
    signOut,
    isStaff,
    isAdmin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
