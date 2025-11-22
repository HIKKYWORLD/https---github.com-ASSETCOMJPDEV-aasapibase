import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Table } from "../components/Table";
import { Pagination } from "../components/Pagination";
import type { UserItem } from "../types";
import { API_BASE_URL } from "../api/apiConfig";

export const ZenbuUser: React.FC<{ base: string }> = ({ base }) => {
	const [users, setUsers] = useState<UserItem[]>([]);
	const [page, setPage] = useState(1);
	const [size, setSize] = useState(20);
	const [total, setTotal] = useState(0);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const navigate = useNavigate();
	const handleDetail = (row: UserItem) => {
		navigate(`${base}/zenbuplus/detail/${row.id}`);
	};

	useEffect(() => {
		setLoading(true);
		setError(null);
		const search = new URLSearchParams({
			page: String(page),
			size: String(size),
			kengen: String(95),
		});
		fetch(`${API_BASE_URL}zenbu_user?${search}`, {
			credentials: 'include', // Ensure cookies are sent with the request
		})
			.then((res) => {
				if (!res.ok) throw new Error("API error");
				return res.json();
			})
			.then((data) => {
				// Format tanggal untuk setiap item
				const formattedItems = (data.items ?? []).map((item: UserItem) => ({
					...item,
					startday: formatDateForDisplay(item.startday)
				}));
				setUsers(formattedItems);
				setTotal(data.total ?? 0);
			})
			.catch((e) => setError(e.message))
			.finally(() => setLoading(false));
	}, [page, size]);

	// Format date untuk display (YYYY年MM月DD日)
	const formatDateForDisplay = (dateStr: string | undefined): string => {
		if (!dateStr) return "";
		
		try {
			let date: Date;
			if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
				date = new Date(dateStr + 'T00:00:00');
			} else {
				date = new Date(dateStr);
			}
			
			if (isNaN(date.getTime())) return dateStr;
			
			const year = date.getFullYear();
			const month = date.getMonth() + 1;
			const day = date.getDate();
			
			return `${year}年${month}月${day}日`;
		} catch {
			return dateStr;
		}
	};

	const columns = [
		{ key: "id", label: "会員番号" },
		{ key: "name", label: "契約者名" },
		{ key: "management", label: "建物名" },
		{ key: "heyaid", label: "部屋番号" },
		{ key: "heya_name", label: "区画名" },
		{ key: "startday", label: "契約開始日" },
		{ key: "typetxt", label: "会員種別" },
	];

	return (
		<div>
			<h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 16 }}>ZENBU+ 会員一覧</h2>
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
