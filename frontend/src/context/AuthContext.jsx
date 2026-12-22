import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

// Holds the Google access token + profile in memory only.
// Nothing is persisted to localStorage — closing the tab logs you out,
// which is the safest default for a token with inbox-reading power.
export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(null);
  const [profile, setProfile] = useState(null); // { name, email, picture }

  function login(token, userProfile) {
    setAccessToken(token);
    setProfile(userProfile);
  }

  function logout() {
    setAccessToken(null);
    setProfile(null);
  }

  return (
    <AuthContext.Provider value={{ accessToken, profile, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
