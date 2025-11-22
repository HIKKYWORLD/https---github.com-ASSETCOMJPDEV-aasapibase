import React from "react";

export interface KeyValueTableProps {
  data: { [key: string]: React.ReactNode };
  labelMap?: { [key: string]: string };
}

export const KeyValueTable: React.FC<KeyValueTableProps> = ({ data, labelMap }) => (
  <table style={{ width: "100%", minWidth: 0, borderCollapse: "collapse", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", marginLeft: 0 }}>
    <tbody>
      {Object.entries(data).map(([key, value]) => (
        <tr key={key}>
          <th style={{ background: "#f0f4fa", border: "1px solid #d0d7e2", padding: "8px", textAlign: "left", width: 120 }}>
            {labelMap?.[key] || key}
          </th>
          <td style={{ border: "1px solid #d0d7e2", padding: "8px", textAlign: "left" }}>{value}</td>
        </tr>
      ))}
    </tbody>
  </table>
);
