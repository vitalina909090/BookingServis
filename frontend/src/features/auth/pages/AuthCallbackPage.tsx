import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuthStore } from "@/features/auth/store";
import type { User } from "@/features/auth/types";

// The API sends the browser here after Google sign-in: /auth/callback#token=<JWT>
export function AuthCallbackPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [token] = useState(() =>
    new URLSearchParams(window.location.hash.slice(1)).get("token"),
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // Remove the token from the address bar and browser history
    window.history.replaceState(null, "", window.location.pathname);

    if (!token) {
      setFailed(true);
      return;
    }

    fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => {
        if (!response.ok) throw new Error("Unauthorized");
        return response.json() as Promise<User>;
      })
      .then((user) => {
        setAuth(token, user);
        navigate("/profile", { replace: true });
      })
      .catch(() => setFailed(true));
  }, [token, setAuth, navigate]);

  if (failed) {
    return (
      <div className="max-w-md p-6">
        <p className="text-red-500">Google sign-in failed.</p>
        <a href="/login" className="text-blue-600">
          Back to log in
        </a>
      </div>
    );
  }

  return <p className="p-6">Signing you in…</p>;
}
