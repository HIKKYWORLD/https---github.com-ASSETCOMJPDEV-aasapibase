import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyValueTable } from "../components/KeyValueTable";
import type { UserDetailItem } from "../types";
import { API_BASE_URL } from "../api/apiConfig";

interface UserDetailProps {
	id: string;
	base: string;
}

const kengenMap: Record<number, string> = {
	1: "標準",
	2: "標準(時間給/準備中)",
	3: "管理者(廃止予定)",
	7: "派遣従業員(準備中)",
	11: "業務委託先",
	20: "従業員(現場担当者)",
};

export const UserDetail: React.FC<UserDetailProps> = ({ id, base }) => {
	const navigate = useNavigate();
	const [user, setUser] = useState<UserDetailItem | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		setLoading(true);
		setError(null);
		const search = new URLSearchParams({
			page: String(1),
			size: String(1000),
		});
		fetch(`${API_BASE_URL}user?${search}`, {
			credentials: "include",
		})
			.then((res) => {
				if (!res.ok) throw new Error("API error");
				return res.json();
			})
			.then((data) => {
				const found = data.items.find((u: any) => u.id === id);
				if (found) {
					const detail: UserDetailItem = {
						id: found.id,
						userid: found.userid ?? "",
						name: found.name ?? "",
						address: found.address ?? "",
						kengen: found.kengen ?? 0,
					};
					setUser(detail);
				} else {
					setUser(null);
				}
			})
			.catch((e) => setError(e.message))
			.finally(() => setLoading(false));
	}, [id]);

	if (loading) return <div>Loading...</div>;
	if (error) return <div style={{ color: "red" }}>Error: {error}</div>;
	if (!user) return <div>データがありません</div>;

	const labelMap = {
		id: "ID",
		userid: "ユーザーID",
		name: "名前",
		address: "住所",
		kengen: "種別",
	};
	// kengenは日本語化
	const data = { ...user, kengen: kengenMap[user.kengen] ?? user.kengen };
	// 一覧に戻る（履歴戻し）
	const handleBack = () => window.history.length > 1 ? window.history.back() : window.location.assign(`${base}/user`);
	return (
		<div>
			       <nav style={{ marginBottom: 16 }}>
				       <button onClick={handleBack}>ユーザー管理一覧</button>
					<button style={{ marginLeft: 8 }} onClick={() => navigate(`${base}/user/${id}/edit`)}>編集</button>
			       </nav>
			<h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 16 }}>ユーザー詳細</h2>
			<KeyValueTable data={data} labelMap={labelMap} />
		</div>
	);
};
