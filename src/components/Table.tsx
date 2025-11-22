import React from "react";
import { FaRegEye } from "react-icons/fa";

export type TableColumn<T> = {
  key: keyof T | string;
  label: string;
  render?: (value: any, row: T, index: number) => React.ReactNode;
  style?: React.CSSProperties;
};

export interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  headerStyle?: React.CSSProperties;
  cellStyle?: React.CSSProperties;
  onRowDetail?: (row: T) => void;
  detailButtonLabel?: string;
}

export function Table<T>({ columns, data, rowKey, headerStyle, cellStyle, onRowDetail, detailButtonLabel }: TableProps<T>) {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
      <thead>
        <tr style={{ background: "#f0f4fa" }}>
          {columns.map((col) => (
            <th
              key={'header-' + String(col.key)}
              style={{ border: "1px solid #d0d7e2", padding: "8px", fontWeight: 700, ...headerStyle, ...col.style }}
            >
              {col.label}
            </th>
          ))}
          {onRowDetail && (
            <th style={{ border: "1px solid #d0d7e2", padding: "8px" }}></th>
          )}
        </tr>
      </thead>
      <tbody>
        {data.map((row, i) => (
          <tr key={rowKey(row)} style={{ background: i % 2 === 0 ? "#fff" : "#f8fafc" }}>
            {columns.map((col) => (
              <td
                key={rowKey(row) + '-' + String(col.key)}
                style={{ border: "1px solid #d0d7e2", padding: "8px", ...cellStyle, ...col.style }}
              >
                {col.render ? col.render((row as any)[col.key], row, i) : (row as any)[col.key]}
              </td>
            ))}
            {onRowDetail && (
              <td style={{ border: "1px solid #d0d7e2", padding: "8px" }}>
                <button onClick={() => onRowDetail(row)} title={detailButtonLabel || "詳細"} style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}>
                  <FaRegEye style={{ verticalAlign: "middle" }} />
                </button>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
