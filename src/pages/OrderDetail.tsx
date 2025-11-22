
import React from "react";
import type { OrderItem } from "../types";
import { KeyValueTable } from "../components/KeyValueTable";

interface OrderDetailProps {
	order: OrderItem;
	onBack: () => void;
}

export const OrderDetail: React.FC<OrderDetailProps> = ({ order, onBack }) => {
	function formatJSTDate(iso: string) {
		if (!iso) return "";
		const date = new Date(iso);
		date.setHours(date.getHours() + 9);
		const y = date.getFullYear();
		const m = String(date.getMonth() + 1).padStart(2, "0");
		const d = String(date.getDate()).padStart(2, "0");
		const hh = String(date.getHours()).padStart(2, "0");
		const mm = String(date.getMinutes()).padStart(2, "0");
		return `${y}/${m}/${d} ${hh}:${mm}`;
	}
	const data = {
		contractId: order.contractId,
		taskId: order.taskId,
		receivedAt: formatJSTDate(order.order.receivedAt),
		executionDeadline: order.order.executionDeadline,
		status: `${order.status.label} ${order.status.progress.percent}%`,
		personInCharge: order.assignment.personInCharge,
		memo: order.communication.handoverNotes || order.communication.officeMemo,
	};
	const labelMap = {
		contractId: "契約ID",
		taskId: "タスクID",
		receivedAt: "受付日時",
		executionDeadline: "期限",
		status: "ステータス",
		personInCharge: "担当者",
		memo: "メモ",
	};
	return (
		<div>
			<nav style={{ marginBottom: 16 }}>
				<button onClick={onBack}>受発注一覧</button>
			</nav>
			<h2>注文詳細</h2>
			<KeyValueTable data={data} labelMap={labelMap} />
		</div>
	);
};
