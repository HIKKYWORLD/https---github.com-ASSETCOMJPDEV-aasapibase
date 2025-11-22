import type { OrderManagementResponse, OrderItem } from "../types";

// サンプル: 受発注一覧取得
export async function fetchOrders(): Promise<OrderItem[]> {
  const res = await fetch("/api/sample_order_management.json");
  if (!res.ok) throw new Error("API error");
  const data: OrderManagementResponse = await res.json();
  return data.items ?? [];
}
