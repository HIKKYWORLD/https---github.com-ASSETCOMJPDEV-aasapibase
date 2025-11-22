// api/auth.ts
// TEAクッキーでログイン状態を確認するAPI

import { API_BASE_URL } from "./apiConfig";

export async function checkSession(): Promise<{ result: "ok" | "ng"; loginid?: string; name?: string }> {
  const res = await fetch(`${API_BASE_URL}login`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "check=1"
  });
  return await res.json();
}
