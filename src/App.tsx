import { UserEdit } from "./pages/UserEdit";
import { ZenbuUserEdit } from "./pages/ZenbuUserEdit";
import React, { useState, useEffect } from "react";
import { checkSession } from "./api/auth";
const base = import.meta.env.PROD ? '/apibase' : '';
import { User } from "./pages/User";
import { ZenbuUser } from "./pages/ZenbuUser";
import { UserDetail } from "./pages/UserDetail";
import { Routes, Route, Navigate } from "react-router-dom";
import { Login } from "./pages/Login";
import { Orders } from "./pages/Orders";
import { Message } from "./pages/Message";
import { AppLayout } from "./AppLayout";
import { Maintenance } from "./pages/Maintenance";
import { useNavigate, useParams } from "react-router-dom";

export const App: React.FC = () => {
  const [loggedInUser, setLoggedInUser] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  useEffect(() => {
    checkSession().then(res => {
      if (res.result === "ok" && res.loginid) setLoggedInUser(res.loginid);
    }).finally(() => setAuthLoading(false));
  }, []);
  const [sentSelectedSnum, setSentSelectedSnum] = useState<number | null>(null);
  const navigate = useNavigate();

  // サイドメニューからの画面遷移
    const handleNavigate = (key: string) => {
      if (key === "orders") navigate(`${base}/orders`);
      else if (key === "sent") navigate(`${base}/messages`);
      else if (key === "zenbuplus") navigate(`${base}/zenbuplus`);
      else if (key === "user") navigate(`${base}/user`);
      else if (key === "maintenance") navigate(`${base}/maintenance`);
      setSentSelectedSnum(null);
  };

  const handleLogout = () => {
    setLoggedInUser(null);
    navigate(`${base}/login`);
  };

  if (authLoading) {
    return <div>認証確認中...</div>;
  }
  return (
    !loggedInUser ? (
      <main>
        <Routes>
          <Route path={`${base}/*`} element={<Login onLogin={user => { setLoggedInUser(user); navigate(`${base}/orders`); }} />} />
        </Routes>
      </main>
    ) : (
      <AppLayout onNavigate={handleNavigate} loginId={loggedInUser || undefined} onLogout={handleLogout}>
        <Routes>
          <Route path={`${base}/orders`} element={<Orders />} />
          <Route path={`${base}/messages`} element={<Message selectedSnum={sentSelectedSnum} setSelectedSnum={setSentSelectedSnum} />} />
          <Route path={`${base}/zenbuplus`} element={<ZenbuUser base={base} />} />
          <Route path={`${base}/zenbuplus/detail/:id`} element={<ZenbuUserDetailWrapper />} />
          <Route path={`${base}/zenbuplus/:id/edit`} element={<ZenbuUserEdit />} />
          <Route path={`${base}/user`} element={<User base={base} />} />
          <Route path={`${base}/user/:id`} element={<UserDetailWrapper />} />
          <Route path={`${base}/user/:id/edit`} element={<UserEdit />} />
          <Route path={`${base}/maintenance`} element={<Maintenance />} />
          <Route path={`${base}/*`} element={<Navigate to={`${base}/orders`} />} />
        </Routes>
      </AppLayout>
    )
  );
};

function UserDetailWrapper() {
  const { id } = useParams();
  if (!id) {
    return <div style={{ color: 'red' }}>IDが指定されていません</div>;
  }
  return <UserDetail id={id} base={base} />;
}

import { ZenbuUserDetail } from "./pages/ZenbuUserDetail";
function ZenbuUserDetailWrapper() {
  const { id } = useParams();
  if (!id) {
    return <div style={{ color: 'red' }}>IDが指定されていません</div>;
  }
  return <ZenbuUserDetail id={id} base={base} />;
}
