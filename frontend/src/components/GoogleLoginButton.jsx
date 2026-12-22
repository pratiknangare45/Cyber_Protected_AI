import { useGoogleLogin } from "@react-oauth/google";
import { Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";

// Requests permission to sign in AND read Gmail, in one consent screen.
export default function GoogleLoginButton({ className = "" }) {
  const { login } = useAuth();

  const startLogin = useGoogleLogin({
    scope: "https://www.googleapis.com/auth/gmail.readonly",
    onSuccess: async (tokenResponse) => {
      const accessToken = tokenResponse.access_token;

      // Fetch the signed-in user's basic profile (name/email/picture)
      const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const profile = await res.json();

      login(accessToken, profile);
    },
    onError: () => {
      console.error("Google login failed");
    },
  });

  return (
    <button
      onClick={() => startLogin()}
      className={`flex items-center justify-center gap-3 rounded-lg border border-border bg-panel px-6 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-cyan/50 ${className}`}
    >
      <Mail className="h-5 w-5 text-cyan" />
      Connect Gmail to scan your inbox
    </button>
  );
}
