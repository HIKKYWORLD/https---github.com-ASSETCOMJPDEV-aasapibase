import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { MemberDetailItem } from "../types";
import { API_BASE_URL } from "../api/apiConfig";

export const ZenbuUserEdit: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const base = import.meta.env.PROD ? '/apibase' : '';
  const [user, setUser] = useState<MemberDetailItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<MemberDetailItem>>({});
  const [success, setSuccess] = useState<string | null>(null);

  const firstLoad = useRef(true);
  
  // Format date untuk input type="date" (YYYY-MM-DD)
  const formatDateForInput = (dateStr: string | undefined): string => {
    if (!dateStr) return "";
    // Jika sudah format YYYY-MM-DD, return as is
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
    
    try {
      // Handle berbagai format tanggal
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return "";
      
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch {
      return "";
    }
  };

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    fetch(`${API_BASE_URL}zenbu_user?id=${encodeURIComponent(id)}`, {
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
          // Format startday untuk input date
          const formattedItem = {
            ...data.item,
            startday: formatDateForInput(data.item.startday)
          };
          setForm(formattedItem);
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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
      const res = await fetch(`${API_BASE_URL}zenbu_user`, {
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
      // 成功したら2秒後に詳細画面に戻る
      setTimeout(() => {
        navigate(`${base}/zenbuplus/detail/${id}`);
      }, 2000);
    } catch (e: any) {
      setError(e.message || "保存に失敗しました");
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!user) return <div>データがありません</div>;

  return (
    <div style={{ maxWidth: 600, margin: "40px auto" }}>
      <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 16 }}>ZENBU+ 会員編集</h2>
      {error && <div style={{ color: "red", marginBottom: 12 }}>Error: {error}</div>}
      {success && <div style={{ color: "green", marginBottom: 12 }}>{success}</div>}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 12 }}>
          <label>
            会員番号<br />
            <input name="id" value={form.id || ""} readOnly style={{ width: "100%", backgroundColor: "#f0f0f0" }} />
          </label>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>
            契約者名<br />
            <input name="name" value={form.name || ""} onChange={handleChange} style={{ width: "100%" }} />
          </label>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>
            建物名<br />
            <input name="management" value={form.management || ""} onChange={handleChange} style={{ width: "100%" }} />
          </label>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>
            部屋番号<br />
            <input name="heyaid" value={form.heyaid || ""} onChange={handleChange} style={{ width: "100%" }} />
          </label>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>
            区画名<br />
            <input name="heya_name" value={form.heya_name || ""} onChange={handleChange} style={{ width: "100%" }} />
          </label>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>
            契約開始日<br />
            <input name="startday" type="date" value={form.startday || ""} onChange={handleChange} style={{ width: "100%" }} />
          </label>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>
            会員種別<br />
            <select name="type" value={form.type || ""} onChange={handleChange} style={{ width: "100%", padding: "4px" }}>
              <option value="">選択してください</option>
              <option value="1">一般会員</option>
              <option value="2">プレミアム会員</option>
              <option value="3">法人会員</option>
            </select>
          </label>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>
            メール<br />
            <input name="email" type="email" value={form.email || ""} onChange={handleChange} style={{ width: "100%" }} />
          </label>
        </div>
        <div style={{ marginTop: 20 }}>
          <button type="submit" style={{ padding: "8px 16px", marginRight: 8, cursor: "pointer" }}>保存</button>
          <button type="button" onClick={() => navigate(`${base}/zenbuplus/detail/${id}`)} style={{ padding: "8px 16px", cursor: "pointer" }}>キャンセル</button>
        </div>
      </form>
    </div>
  );
};
