// User.tsx
// ユーザー管理画面

import React, { useEffect, useState } from "react";
import { Table } from "../components/Table";
import { useNavigate } from "react-router-dom";
import { Pagination } from "../components/Pagination";
import type { UserItem } from "../types";
import { API_BASE_URL } from "../api/apiConfig";

const kengenMap: Record<string | number, string> = {
	1: "標準",
	2: "標準(時間給/準備中)",
	3: "管理者(廃止予定)",
	7: "派遣従業員(準備中)",
	11: "業務委託先",
	20: "従業員(現場担当者)",
	// 90, 95は除外
};

interface UserProps {
    base: string;
}

export const User: React.FC<UserProps> = ({ base }) => {
	const navigate = useNavigate();
	const [users, setUsers] = useState<UserItem[]>([]);
	const [page, setPage] = useState(1);
	const [size, setSize] = useState(20);
	const [total, setTotal] = useState(0);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		setLoading(true);
		setError(null);
		const search = new URLSearchParams({
			page: String(page),
			size: String(size),
		});
		fetch(`${API_BASE_URL}user?${search}`, {
			credentials: "include",
		})
			.then((res) => {
				if (!res.ok) throw new Error("API error");
				return res.json();
			})
			.then((data) => {
				// セッションエラー時はログイン画面へ遷移
				if ((data as any).result === "ng" && (data as any).message === "session error") {
					navigate("/login");
					return;
				}
				const items = (data as any).items ?? [];
				const total = (data as any).total ?? items.length;
				const filtered = items.filter((u: any) => u.kengen !== 90 && u.kengen !== 95);
				setUsers(filtered);
				setTotal(total);
			})
			.catch((e) => setError(e.message))
			.finally(() => setLoading(false));
	}, [page, size, navigate]);

	const columns = [
		{ key: "id", label: "ID" },
		{ key: "userid", label: "ユーザーID" },
		{ key: "name", label: "名前" },
		{ key: "address", label: "住所" },
		{ key: "kengen", label: "種別", render: (_: any, row: UserItem) => kengenMap[String(row.kengen)] ?? String(row.kengen) },
		// 詳細ボタンはTable.tsxのonRowDetailで統一
	];

	const handleDetail = (row: UserItem) => {
		navigate(`${base}/user/${row.id}`);
	};
	return (
		<div>
			<h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 16 }}>ユーザー管理</h2>
			<Pagination
				page={page}
				size={size}
				total={total}
				onPageChange={setPage}
				onSizeChange={setSize}
			/>
			<Table
				columns={columns}
				data={users}
				rowKey={row => row.id}
				onRowDetail={handleDetail}
				detailButtonLabel="詳細"
			/>
			{loading && <div>Loading...</div>}
			{error && <div style={{ color: "red" }}>Error: {error}</div>}
		</div>
	);
};
