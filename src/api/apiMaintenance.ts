import { API_BASE_URL } from "./apiConfig";

// DEV_AASUSER差分分析
export async function diffDevAasuser() {
  const res = await fetch(`${API_BASE_URL}maintenance.py?action=diff`, { credentials: 'include' });
  if (!res.ok) throw new Error("差分分析APIエラー");
  return await res.json();
}
// DEV_PMHEYA差分分析
export async function diffDevPmheya() {
  const res = await fetch(`${API_BASE_URL}maintenance.py?action=diff&type=pmheya`, { credentials: 'include' });
  if (!res.ok) throw new Error("差分分析APIエラー");
  return await res.json();
}

// Generic function to fetch counts
async function fetchCounts(apiPath: string, params: Record<string, string> = {}) {
  const url = new URL(`${API_BASE_URL}${apiPath}`);
  Object.entries(params).forEach(([key, value]) => url.searchParams.append(key, value));

  // Oracle
  url.searchParams.set('type', params.type || 'oracle');
  const oracleUrl = new URL(url);
  oracleUrl.searchParams.set('type', 'oracle');
  const oracleRes = await fetch(oracleUrl.toString(), { credentials: 'include' });
  if (!oracleRes.ok) throw new Error("Failed to fetch Oracle count");
  const oracleJson = await oracleRes.json();

  // MySQL
  url.searchParams.set('type', 'mysql');
  const mysqlUrl = new URL(url);
  mysqlUrl.searchParams.set('type', 'mysql');
  const mysqlRes = await fetch(mysqlUrl.toString(), { credentials: 'include' });
  if (!mysqlRes.ok) throw new Error("Failed to fetch MySQL count");
  const mysqlJson = await mysqlRes.json();

  return {
    oracle: oracleJson.count,
    mysql: mysqlJson.count,
  };
}

// Oracle/DEV_PMHEYA, MySQL/DEV_PMHEYA 件数取得
export async function fetchDevPmheyaCounts() {
  return await fetchCounts('maintenance.py', { table: 'pmheya' });
}

// Oracle/DEV_AASUSER, MySQL/DEV_AASUSER 件数取得
export async function fetchDevAasuserCounts() {
  return await fetchCounts('maintenance.py');
}

// Fetch DEV_AASUSER count
export async function fetchDevAasuserCount(): Promise<number> {
  const res = await fetch(`${API_BASE_URL}maintenance.py?action=count`);
  const data = await res.json();
  return data.count;
}

// Oracle-MySQL同期分析
export async function analyzeDevPmheyaSync() {
  const res = await fetch(`${API_BASE_URL}maintenance.py?action=analyze&type=pmheya`, { credentials: 'include' });
  if (!res.ok) throw new Error("同期分析APIエラー");
  return await res.json();
}

// Oracle→MySQLコピー
export async function copyDevPmheyaOracleToMysql() {
  const res = await fetch(`${API_BASE_URL}maintenance.py?action=copy_pmheya`, { credentials: 'include' });
  if (!res.ok) throw new Error("コピーAPIエラー");
  return await res.json();
}

// Oracle-MySQL同期分析（DEV_AASUSER）
export async function analyzeDevAasuserSync(): Promise<any> {
  const res = await fetch(`${API_BASE_URL}maintenance.py?action=analyze`);
  if (!res.ok) throw new Error("同期分析APIエラー");
  return await res.json();
}

// Oracle→MySQLコピー（DEV_AASUSER）
export async function copyDevAasuserOracleToMysql() {
  const res = await fetch(`${API_BASE_URL}maintenance.py?action=copy`, { credentials: 'include' });
  if (!res.ok) throw new Error("コピーAPIエラー");
  return await res.json();
}

// 同期LOG分析（マテリアライズドログ監視）
export async function analyzePmheyaLog() {
  const res = await fetch(`${API_BASE_URL}maintenance.py?action=analyze_pmheya_log`, { credentials: 'include' });
  if (!res.ok) throw new Error("同期LOG分析APIエラー");
  return await res.json();
}
