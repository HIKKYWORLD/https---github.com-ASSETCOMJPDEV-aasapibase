import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyValueTable } from "../components/KeyValueTable";
import type { MemberDetailItem } from "../types";
import { API_BASE_URL } from "../api/apiConfig";

interface ZenbuPlusUserDetailProps {
	id: string;
	base: string;
}

export const ZenbuPlusUserDetail: React.FC<ZenbuPlusUserDetailProps> = ({ id, base }) => {
	const navigate = useNavigate();
	const [member, setMember] = useState<MemberDetailItem | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		setLoading(true);
		setError(null);
		if (id) {
			fetch(`${API_BASE_URL}user_api_zuser?id=${encodeURIComponent(id)}`, {
				method: "GET",
				headers: {
					"Content-Type": "application/json",
				},
				credentials: "include", // Ensure cookies are sent with the request
			})
				.then((res) => {
					if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`);
					return res.json();
				})
				.then((data) => {
					const item = data.item ?? null;
					setMember(item);
				})
				.catch((e) => setError(e.message))
				.finally(() => setLoading(false));
		}
	}, [id, base]);

	if (loading) return <div>Loading...</div>;
	if (error) return <div style={{ color: "red" }}>Error: {error}</div>;
	if (!member) return <div>データがありません</div>;

	const labelMap = {
		id: "会員番号",
		name: "契約者名",
		management: "建物名",
		heyaid: "部屋番号",
		startday: "契約開始日",
		typetxt: "会員種別",
		email: "メール",
	};

	// 一覧に戻る（履歴戻し）
	const handleBack = () => {
		navigate(`${base}/zenbuplus`);
	};

	// KeyValueTableのdata型に変換
	const tableData = {
		id: member.id,
		name: member.name,
		management: member.management,
		heyaid: member.heyaid,
		startday: member.startday,
		typetxt: member.typetxt,
		email: member.email,
	};

	return (
		<div>
			<nav style={{ marginBottom: 16 }}>
				<button onClick={handleBack}>ZENBU+会員一覧</button>
			</nav>
			<h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 16 }}>ZENBU+ 会員詳細</h2>
			<KeyValueTable data={tableData} labelMap={labelMap} />
		</div>
	);
};
