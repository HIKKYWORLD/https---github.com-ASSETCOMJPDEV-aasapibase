import React, { useState, useEffect } from "react";
import { checkSession } from "../api/session";
import { API_BASE_URL } from "../api/apiConfig";
const API_URL = `${API_BASE_URL}login`;

export const Login: React.FC<{ onLogin: (userid: string) => void }> = ({ onLogin }) => {
  const [userid, setUserid] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // セッションIDがcookieにあれば自動ログイン
  useEffect(() => {
    checkSession().then((res: any) => {
      if (res.result === "ok" && res.loginid) {
        onLogin(res.loginid);
      }
    });
    // eslint-disable-next-line
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch(API_URL, {
      method: "POST",
      body: new URLSearchParams({ loginid: userid, password }),
      credentials: "include", // クッキー受信のため
      mode: "cors",
    });
    const data = await res.json();
    if (data.result === "ok") {
      onLogin(data.loginid);
    } else {
      let msg = data.message || "ログイン失敗: ユーザーIDまたはパスワードが違います";
      setError(msg);
    }
  };
  return (
    <div style={{ maxWidth: 320, margin: "80px auto", padding: 24, background: "#fff", borderRadius: 8, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
      <h2 style={{ marginBottom: 24 }}>ログイン</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 16 }}>
          <label>ユーザーID<br />
            <input type="text" value={userid} onChange={e => setUserid(e.target.value)} style={{ width: "100%", padding: 8 }} />
          </label>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label>パスワード<br />
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={{ width: "100%", padding: 8 }} />
          </label>
        </div>
        {error && <div style={{ color: "red", marginBottom: 12 }}>{error}</div>}
        <button type="submit" style={{ width: "100%", padding: 10, background: "#1976d2", color: "#fff", border: "none", borderRadius: 4 }}>ログイン</button>
      </form>
    </div>
  );
};
