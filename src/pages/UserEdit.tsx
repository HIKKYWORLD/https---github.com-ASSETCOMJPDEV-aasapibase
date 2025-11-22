import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { UserDetailItem } from "../types";
import { API_BASE_URL } from "../api/apiConfig";

export const UserEdit: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState<UserDetailItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<UserDetailItem>>({});
  const [success, setSuccess] = useState<string | null>(null);

  const firstLoad = useRef(true);
  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    fetch(`${API_BASE_URL}user?id=${encodeURIComponent(id)}`, {
      credentials: "include",
      mode: "cors"
    })
      .then(async res => {
        const data = await res.json();
        // セッションエラー時はログイン画面へ遷移
        if ((data as any).result === "ng" && (data as any).message === "session error") {
          navigate("/login");
          return null;
        }
        return data;
      })
      .then(data => {
        if (!data) return;
        if (data.item) {
          setUser(data.item);
          setForm(data.item);
        } else {
          setUser(null);
        }
      })
      .catch(e => setError(e.message))
      .finally(() => {
        setLoading(false);
        firstLoad.current = false;
      });
  }, [id, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!form.id) {
      setError("IDが空です");
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}user`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        mode: "cors",
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (data.result === "ng") {
        setError(data.message || "保存に失敗しました");
        return;
      }
      setSuccess("保存しました");
    } catch (e: any) {
      setError(e.message || "保存に失敗しました");
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!user) return <div>データがありません</div>;

  return (
    <div style={{ maxWidth: 400, margin: "40px auto" }}>
      <h2>ユーザー編集</h2>
      {error && <div style={{ color: "red", marginBottom: 12 }}>Error: {error}</div>}
      {success && <div style={{ color: "green", marginBottom: 12 }}>{success}</div>}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 12 }}>
          <label>ID<br /><input name="id" value={form.id || ""} readOnly style={{ width: "100%" }} /></label>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>ユーザーID<br /><input name="userid" value={form.userid || ""} onChange={handleChange} style={{ width: "100%" }} /></label>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>名前<br /><input name="name" value={form.name || ""} onChange={handleChange} style={{ width: "100%" }} /></label>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>住所<br /><input name="address" value={form.address || ""} onChange={handleChange} style={{ width: "100%" }} /></label>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>種別<br /><input name="kengen" value={form.kengen || ""} onChange={handleChange} style={{ width: "100%" }} /></label>
        </div>
        <button type="submit">保存</button>
        <button type="button" onClick={() => navigate(-1)} style={{ marginLeft: 8 }}>キャンセル</button>
      </form>
    </div>
  );
};
