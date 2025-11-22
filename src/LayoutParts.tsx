import { FaClipboardList, FaPaperPlane, FaUserFriends, FaUserCog, FaTools } from "react-icons/fa";
// サイドメニュー（グローバルメニュー）
export const GlobalMenu: React.FC<{ open: boolean; onClose: () => void; onNavigate: (key: string) => void; isMobile: boolean }> = ({ open, onClose, onNavigate, isMobile }) => {
  if (!open) return null;
  const menuItems = [
    { key: "orders", label: "受発注管理", icon: <FaClipboardList style={{ marginRight: 10, fontSize: 18 }} /> },
    { key: "sent", label: "送信箱", icon: <FaPaperPlane style={{ marginRight: 10, fontSize: 18 }} /> },
    { key: "zenbuplus", label: "ZENBU+会員", icon: <FaUserFriends style={{ marginRight: 10, fontSize: 18 }} /> },
    { key: "user", label: "ユーザー管理", icon: <FaUserCog style={{ marginRight: 10, fontSize: 18 }} /> },
    { key: "maintenance", label: "メンテナンス", icon: <FaTools style={{ marginRight: 10, fontSize: 18 }} /> },
  ];
  return (
    <nav
      style={{
        position: "fixed",
        top: 56,
        left: 0,
        width: 180,
        height: `calc(100vh - 56px)`,
        background: "#fff",
        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        zIndex: 1000,
        display: "flex",
        flexDirection: "column",
        padding: "16px 0",
      }}
    >
      {isMobile && (
        <button
          style={{
            background: "none",
            border: "none",
            color: "#1976d2",
            fontWeight: 700,
            fontSize: 18,
            marginLeft: 16,
            marginBottom: 16,
            cursor: "pointer",
            textAlign: "left",
          }}
          onClick={onClose}
        >
          × メニューを閉じる
        </button>
      )}
      {menuItems.map(item => (
        <button
          key={item.key}
          style={{
            background: "none",
            border: "none",
            color: "#222",
            fontWeight: 600,
            fontSize: 17,
            padding: "12px 24px",
            textAlign: "left",
            cursor: "pointer",
            width: "100%",
            borderRadius: 6,
            marginBottom: 4,
            display: "flex",
            alignItems: "center",
            transition: "background 0.2s",
          }}
          onClick={() => { onNavigate(item.key); if (isMobile) onClose(); }}
        >
          {item.icon}
          {item.label}
        </button>
      ))}
    </nav>
  );
};
import React from "react";

//
// ...existing code...

export const MenuIconBar: React.FC<{ visible: boolean; onOpen: () => void }> = ({ visible, onOpen }) => {
  if (!visible) return null;
  // アイコンのみのバー
  const menuItems = [
    { key: "orders", icon: <FaClipboardList /> },
    { key: "sent", icon: <FaPaperPlane /> },
    { key: "zenbuplus", icon: <FaUserFriends /> },
    { key: "user", icon: <FaUserCog /> },
    { key: "maintenance", icon: <FaTools /> },
  ];
  return (
    <div
      style={{
        position: "fixed",
        top: 56,
        left: 0,
        width: 56,
        height: "calc(100vh - 56px)",
        background: "#222",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        zIndex: 900,
      }}
    >
      <button
        style={{
          background: "none",
          border: "none",
          color: "#fff",
          fontSize: 24,
          margin: "16px 0",
          cursor: "pointer",
        }}
        onClick={onOpen}
        aria-label="メニューを開く"
      >
        ☰
      </button>
      {menuItems.map(item => (
        <span key={item.key} style={{ fontSize: 24, margin: "16px 0", color: "#fff" }}>{item.icon}</span>
      ))}
    </div>
  );
};

export const Header: React.FC<{ onMenuClick: () => void; loginId?: string; onLogout?: () => void }> = ({ onMenuClick, loginId, onLogout }) => {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const handleIconClick = () => setMenuOpen((v) => !v);
  const handleLogout = () => {
    setMenuOpen(false);
    if (onLogout) onLogout();
  };
  return (
    <header
      style={{
        height: 56,
        background: "#1976d2",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        padding: "0 16px",
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1100,
        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
      }}
    >
      <button
        style={{
          background: "none",
          border: "none",
          color: "#fff",
          fontSize: 28,
          marginRight: 16,
          cursor: "pointer",
        }}
        onClick={onMenuClick}
        aria-label="メニューを開く"
      >
        ☰
      </button>
      <span style={{ fontWeight: 700, fontSize: 20, flex: 1 }}>AAS API TEST</span>
      <span style={{ marginLeft: "auto", position: "relative" }}>
        <button
          style={{
            background: "none",
            border: "none",
            padding: 0,
            cursor: "pointer",
            outline: "none",
          }}
          onClick={handleIconClick}
          aria-label="アカウントメニュー"
        >
          <span
            style={{
              display: "inline-flex",
              justifyContent: "center",
              alignItems: "center",
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "#fff",
              color: "#1976d2",
              fontWeight: 700,
              fontSize: 18,
              boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
            }}
            title={loginId || "未設定"}
          >
            {loginId && loginId.length > 0 ? loginId[0].toUpperCase() : <span style={{ fontSize: 18, color: '#bbb' }}>?</span>}
          </span>
        </button>
        {menuOpen && (
          <div
            style={{
              position: "absolute",
              top: 40,
              right: 0,
              minWidth: 160,
              background: "#fff",
              color: "#222",
              borderRadius: 8,
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
              padding: "8px 0",
              zIndex: 1200,
            }}
          >
            <div style={{ padding: "8px 16px", fontWeight: 600, fontSize: 15 }}>{loginId || "未設定"}</div>
            <button
              style={{
                width: "100%",
                background: "none",
                border: "none",
                color: "#1976d2",
                fontWeight: 600,
                fontSize: 15,
                padding: "8px 16px",
                textAlign: "left",
                cursor: "pointer",
              }}
              onClick={handleLogout}
            >
              ログアウト
            </button>
          </div>
        )}
      </span>
    </header>
  );
};
