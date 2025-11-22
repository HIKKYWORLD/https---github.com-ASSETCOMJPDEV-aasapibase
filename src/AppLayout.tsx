import React, { useState, useCallback, useEffect } from "react";
import { Header, GlobalMenu, MenuIconBar } from "./LayoutParts";

interface AppLayoutProps {
  children: React.ReactNode;
  onNavigate?: (key: string) => void;
}

export const AppLayout: React.FC<AppLayoutProps & { loginId?: string; onLogout?: () => void }> = ({ children, onNavigate, loginId, onLogout }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showIconBar, setShowIconBar] = useState(true);

  // 画面幅でモード切替
  const handleResize = useCallback(() => {
    const w = window.innerWidth;
    setIsMobile(w < 768);
    setShowIconBar(w >= 768);
    if (w >= 768) setMenuOpen(true); // PC幅は常時メニュー表示
    else setMenuOpen(false); // モバイルはデフォ非表示
  }, []);

  useEffect(() => {
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [handleResize]);

  // mainの左マージン計算: 
  // - スマホ時: 0
  // - PC時: サイドメニュー開=180, 閉=アイコンバー表示なら56, それ以外0
  let mainMarginLeft = 0;
  if (!isMobile) {
    if (menuOpen) mainMarginLeft = 180;
    else if (showIconBar) mainMarginLeft = 56;
  }
  // padding: PC時12px, スマホ時4px
  const mainPadding = isMobile ? 4 : 12;

  return (
    <div style={{ minHeight: "100vh", background: "#f5f5f5" }}>
      <Header onMenuClick={() => setMenuOpen((v) => !v)} loginId={loginId} onLogout={onLogout} />
      <GlobalMenu open={menuOpen} onClose={() => setMenuOpen(false)} isMobile={isMobile} onNavigate={onNavigate || (() => {})} />
      <MenuIconBar visible={showIconBar && !menuOpen} onOpen={() => setMenuOpen(true)} />
      <main
        style={{
          marginLeft: mainMarginLeft,
          marginTop: 56,
          padding: mainPadding,
          transition: "margin-left 0.3s cubic-bezier(.4,0,.2,1)",
          textAlign: "left",
        }}
      >
        {children}
      </main>
    </div>
  );
};
