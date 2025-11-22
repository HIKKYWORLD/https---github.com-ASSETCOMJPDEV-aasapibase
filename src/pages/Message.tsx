import React, { useEffect, useState } from "react";
import { Table } from "../components/Table";
import { Pagination } from "../components/Pagination";
import type { MessageItem } from "../types";
import { API_BASE_URL } from "../api/apiConfig";

type Props = {
	selectedSnum: number | null;
	setSelectedSnum: (snum: number | null) => void;
};

// Replace hardcoded API_URL with API_BASE_URL
const API_URL = `${API_BASE_URL}message`; // Updated to use a specific endpoint

function formatJSTDate(iso: string) {
    if (!iso) return "";
    const date = new Date(iso);
    date.setHours(date.getHours() + 9);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    const hh = String(date.getHours()).padStart(2, "0");
    const mm = String(date.getMinutes()).padStart(2, "0");
    return `${y}/${m}/${d} ${hh}:${mm}`; // Add a return statement
} // Add the missing closing brace

export const Message: React.FC<Props> = ({ selectedSnum, setSelectedSnum }) => {
	const [messages, setMessages] = useState<MessageItem[]>([]);
	const [dateFrom, setDateFrom] = useState("");
	const [dateTo, setDateTo] = useState("");
	const [page, setPage] = useState(1);
	const [size, setSize] = useState(20);
	const [total, setTotal] = useState(0);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [detailData, setDetailData] = useState<any | null>(null);
	const [detailLoading, setDetailLoading] = useState(false);
	// ...existing code...

	useEffect(() => {
		setLoading(true);
		setError(null);
		// クエリパラメータ生成
		const params = [];
		if (dateFrom) params.push(`from=${dateFrom}`);
		if (dateTo) params.push(`to=${dateTo}`);
		params.push(`page=${page}`);
		params.push(`size=${size}`);
		const url = `${API_URL}?${params.join("&")}`;
		fetch(url, {
  credentials: 'include', // Ensure cookies are sent with the request
})
			.then((res) => {
				if (!res.ok) throw new Error("API error");
				return res.json();
			})
			.then((data) => {
				setMessages(data.items ?? []);
				setTotal(data.total ?? 0);
			})
			.catch((e) => setError(e.message))
			.finally(() => setLoading(false));
	}, [dateFrom, dateTo, page, size]);

	const columns = [
		{ key: "snum", label: "ID" },
		{
			key: "destination_building",
			label: "宛先\n土地建物名",
			render: (_: any, row: any) => (
				<>
					<div>{row.destination ?? ""}</div>
					<div>{row.location?.building ?? ""}</div>
				</>
			),
		},
		{ key: "type", label: "種別", render: (_: any, row: any) => row.type ?? "" },
		{
			key: "title_message",
			label: "タイトル\nメッセージ",
			render: (_: any, row: any) => {
				// メッセージはサムネイル用に先頭だけ表示、長い場合は「...」で区切る
				const msg = row.msg ?? "";
				const maxLen = 32; // サムネイル用最大文字数（調整可）
				const msgThumb = msg.length > maxLen ? msg.slice(0, maxLen) + "..." : msg;
				return (
					<>
						<div>{row.title ?? ""}</div>
						<div>{msgThumb}</div>
					</>
				);
			},
		},
		{ key: "dentatsu", label: "伝達", render: (_: any, row: any) => row.dentatsu ?? "" },
		{
			key: "dates",
			label: "作成日\n送信日\n修正日",
			render: (_: any, row: any) => (
				<>
					<div>{row.dates?.created ? formatJSTDate(row.dates.created) : ""}</div>
					<div>{row.dates?.sent ? formatJSTDate(row.dates.sent) : ""}</div>
					<div>{row.dates?.modified ? formatJSTDate(row.dates.modified) : ""}</div>
				</>
			),
		},
		{
			key: "creators",
			label: "作成者\n送信者\n修正者",
			render: (_: any, row: any) => (
				<div>{row.assignment?.registeredBy ?? ""}</div>
			),
		},
		{
			key: "status",
			label: "ステータス",
			render: (_: any, row: any) => {
				const statusMap: Record<string | number, string> = {
					0: "下書中",
					1: "送信済",
					2: "作業済／承認待",
				};
				const code = row.status?.label;
				return statusMap[code] ?? String(code ?? "");
			},
		},
	];

	// 詳細データ取得（Hooksはトップレベルで呼び出す）
	useEffect(() => {
		if (selectedSnum) {
			setDetailLoading(true);
			fetch(`${API_URL}?snum=${selectedSnum}`, {
  credentials: 'include', // Ensure cookies are sent with the request
})
				.then(res => res.json())
				.then(data => {
					setDetailData(data.item ?? null);
				})
				.catch(() => setDetailData(null))
				.finally(() => setDetailLoading(false));
		} else {
			setDetailData(null);
			setDetailLoading(false);
		}
	}, [selectedSnum]);

	// const totalPages = Math.max(1, Math.ceil(total / size));
	// 画面分岐はreturnの中で条件分岐
	return (
		<div>
			{loading ? (
				<div>Loading...</div>
			) : error ? (
				<div style={{ color: "red" }}>Error: {error}</div>
			) : selectedSnum ? (
				<div>
					<nav style={{ marginBottom: 16 }}>
						<button onClick={() => setSelectedSnum(null)}>送信箱一覧</button>
					</nav>
					<h2>送信メッセージ詳細</h2>
					{detailLoading && <div>Loading...</div>}
					{detailData && (
						<table style={{ width: "100%", borderCollapse: "collapse", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
							<tbody>
								{Object.entries(detailData).map(([label, value]) => {
									if (typeof value === "object" && value !== null) {
										return Object.entries(value).map(([subLabel, subValue]) => (
											<tr key={label + "-" + subLabel}>
												<th style={{ background: "#f0f4fa", border: "1px solid #d0d7e2", padding: "8px", textAlign: "right", width: 120 }}>{label}.{subLabel}</th>
												<td style={{ border: "1px solid #d0d7e2", padding: "8px" }}>{String(subValue)}</td>
											</tr>
										));
									} else {
										return (
											<tr key={label}>
												<th style={{ background: "#f0f4fa", border: "1px solid #d0d7e2", padding: "8px", textAlign: "right", width: 120 }}>{label}</th>
												<td style={{ border: "1px solid #d0d7e2", padding: "8px" }}>{String(value)}</td>
											</tr>
										);
									}
								})}
							</tbody>
						</table>
					)}
					{!detailLoading && !detailData && <div>データがありません</div>}
				</div>
			) : (
				<>
					<h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 16 }}>送信箱</h2>
					<form style={{ marginBottom: 24, display: "flex", gap: 16, alignItems: "center" }} onSubmit={e => e.preventDefault()}>
						<label>
							作成日(FROM):
							<input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1); }} style={{ marginLeft: 8 }} />
						</label>
						<label>
							作成日(TO):
							<input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1); }} style={{ marginLeft: 8 }} />
						</label>
						<label>
							表示件数:
							{/* 件数選択はPaginationに統一 */}
						</label>
					</form>
					<Pagination
						page={page}
						size={size}
						total={total}
						onPageChange={setPage}
						onSizeChange={n => { setSize(n); setPage(1); }}
					/>
					<Table
						columns={columns}
						data={messages}
						rowKey={row => row.snum != null ? String(row.snum) : "row-unknown"}
						onRowDetail={row => setSelectedSnum(row.snum)}
						detailButtonLabel="詳細"
					/>
				</>
			)}
		</div>
	);
};
