import React from "react";
import { formatNumberComma } from "../utils";

export interface PaginationProps {
  page: number;
  size: number;
  total: number;
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({ page, size, total, onPageChange, onSizeChange }) => {
  const totalPages = Math.max(1, Math.ceil(total / size));
  return (
    <div style={{ marginBottom: 12 }}>
      <span>全 {formatNumberComma(total)} 件</span>
      <span style={{ marginLeft: 16 }}>ページ {formatNumberComma(page)} / {formatNumberComma(totalPages)}</span>
      <button disabled={page <= 1} onClick={() => onPageChange(page - 1)} style={{ marginLeft: 16 }}>前へ</button>
      <button disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} style={{ marginLeft: 8 }}>次へ</button>
      <select value={size} onChange={e => onSizeChange(Number(e.target.value))} style={{ marginLeft: 16 }}>
        {[10, 20, 50, 100].map(n => <option key={n} value={n}>{formatNumberComma(n)}</option>)}
      </select>
    </div>
  );
};
