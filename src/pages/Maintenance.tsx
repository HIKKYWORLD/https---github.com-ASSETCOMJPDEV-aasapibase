import React, { useState, useEffect } from "react";
import { formatNumberComma } from "../utils";
import { 
  copyDevPmheyaOracleToMysql, 
  analyzePmheyaLog, // 追加
  copyDevAasuserOracleToMysql,
  fetchDevAasuserCounts,
  fetchDevPmheyaCounts
} from "../api/apiMaintenance";
import { diffDevPmheya, diffDevAasuser } from "../api/apiMaintenance";

export const Maintenance: React.FC = () => {
  // 件数状態
  const [aasuserCounts, setAasuserCounts] = useState<{oracle:number, mysql:number}|null>(null);
  const [pmheyaCounts, setPmheyaCounts] = useState<{oracle:number, mysql:number}|null>(null);
  const [countsLoading, setCountsLoading] = useState(false);
  const [aasuserCountsError, setAasuserCountsError] = useState<string|null>(null);
  const [pmheyaCountsError, setPmheyaCountsError] = useState<string|null>(null);

  useEffect(() => {
    setCountsLoading(true);
    setAasuserCountsError(null);
    setPmheyaCountsError(null);
    Promise.all([
      fetchDevAasuserCounts().catch(e => {
        console.error('AASUSER件数取得失敗', e);
        setAasuserCountsError('AASUSER件数取得失敗: ' + (e?.message || e));
        return null;
      }),
      fetchDevPmheyaCounts().catch(e => {
        console.error('PMHEYA件数取得失敗', e);
        setPmheyaCountsError('PMHEYA件数取得失敗: ' + (e?.message || e));
        return null;
      })
    ]).then(([aasuser, pmheya]) => {
      if (aasuser) setAasuserCounts(aasuser);
      if (pmheya) setPmheyaCounts(pmheya);
    }).finally(() => setCountsLoading(false));
  }, []);
  // DEV_PMHEYA
  const [copying, setCopying] = useState(false);
  const [copyResult, setCopyResult] = useState<string|null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeResult, setAnalyzeResult] = useState<any>(null);
  const [diffing, setDiffing] = useState(false);
  const [diffResult, setDiffResult] = useState<any>(null);

  // DEV_AASUSER
  const [aasuserCopying, setAasuserCopying] = useState(false);
  const [aasuserCopyResult, setAasuserCopyResult] = useState<string|null>(null);
  // const [aasuserAnalyzing, setAasuserAnalyzing] = useState(false);
  // const [aasuserAnalyzeResult, setAasuserAnalyzeResult] = useState<any>(null);
  const [aasuserDiffing, setAasuserDiffing] = useState(false);
  const [aasuserDiffResult, setAasuserDiffResult] = useState<any>(null);
  const handleAasuserDiff = async () => {
    setAasuserDiffing(true);
    setAasuserDiffResult(null);
    try {
      const res = await diffDevAasuser();
      setAasuserDiffResult(res);
    } catch (e: any) {
      setAasuserDiffResult({ error: "差分分析失敗: " + (e.message || e) });
    } finally {
      setAasuserDiffing(false);
    }
  };

  const handleCopy = async () => {
    setCopying(true);
    setCopyResult(null);
    try {
      const res = await copyDevPmheyaOracleToMysql();
      setCopyResult(`コピー完了: ${res.copied}件`);
    } catch (e: any) {
      setCopyResult("コピー失敗: " + (e.message || e));
    } finally {
      setCopying(false);
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setAnalyzeResult(null);
    try {
      // const res = await analyzeDevPmheyaSync();
      const res = await analyzePmheyaLog(); // マテログ監視APIを呼ぶ
      setAnalyzeResult(res);
    } catch (e: any) {
      setAnalyzeResult({ error: "分析失敗: " + (e.message || e) });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDiff = async () => {
    setDiffing(true);
    setDiffResult(null);
    try {
      const res = await diffDevPmheya();
      setDiffResult(res);
    } catch (e: any) {
      setDiffResult({ error: "差分分析失敗: " + (e.message || e) });
    } finally {
      setDiffing(false);
    }
  };

  const handleAasuserCopy = async () => {
    setAasuserCopying(true);
    setAasuserCopyResult(null);
    try {
      const res = await copyDevAasuserOracleToMysql();
      setAasuserCopyResult(`コピー完了: ${res.copied}件`);
    } catch (e: any) {
      setAasuserCopyResult("コピー失敗: " + (e.message || e));
    } finally {
      setAasuserCopying(false);
    }
  };

  // const handleAasuserAnalyze = async () => {
  //   setAasuserAnalyzing(true);
  //   setAasuserAnalyzeResult(null);
  //   try {
  //     const res = await analyzeDevAasuserSync();
  //     setAasuserAnalyzeResult(res);
  //   } catch (e: any) {
  //     setAasuserAnalyzeResult({ error: "分析失敗: " + (e.message || e) });
  //   } finally {
  //     setAasuserAnalyzing(false);
  //   }
  // };

  return (
    <div>
      <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 16 }}>メンテナンス</h2>

      {/* DEV_AASUSER 大項目＋操作ボタン群 */}
      <div style={{ marginBottom: 32, padding: "16px", border: "1px solid #ddd", borderRadius: "4px" }}>
        <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 8 }}>DEV_AASUSER</div>
        <div style={{ fontWeight: 500, fontSize: 15, marginBottom: 8, color: '#444' }}>
          {countsLoading ? '件数取得中...' :
            aasuserCountsError ? <span style={{ color: 'red' }}>{aasuserCountsError}</span> :
            aasuserCounts ? `Oracle ${formatNumberComma(aasuserCounts.oracle)}レコード / MySQL ${formatNumberComma(aasuserCounts.mysql)}レコード` : ''}
        </div>
        {/* 分析/操作の項目名は不要なので削除 */}
        <div style={{ display: "flex", flexDirection: "row", gap: "8px", maxWidth: 340 }}>
          <button onClick={handleAasuserDiff} disabled={aasuserDiffing} style={{ padding: "8px 20px", fontSize: 16 }}>
            {aasuserDiffing ? "分析中..." : "差分分析"}
          </button>
          <button onClick={handleAasuserCopy} disabled={aasuserCopying} style={{ padding: "8px 20px", fontSize: 16 }}>
            {aasuserCopying ? "コピー中..." : "Oracle → MySQL COPY"}
          </button>
        </div>
        {/* 差分分析の説明文も不要なので削除 */}
        {/* 結果表示 */}
        {aasuserCopyResult && <div style={{ margin: "12px 0", color: aasuserCopyResult.startsWith("コピー完了") ? "green" : "red" }}>{aasuserCopyResult}</div>}
        {/* 同期LOG分析はDEV_AASUSERにはありません */}
        {aasuserDiffResult && (
          <div style={{ margin: "12px 0", color: aasuserDiffResult.diff_count === 0 ? "green" : "red" }}>
            {aasuserDiffResult.error
              ? aasuserDiffResult.error
              : aasuserDiffResult.message}
          </div>
        )}
      </div>

      {/* DEV_PMHEYA 大項目＋操作ボタン群 */}
      <div style={{ marginBottom: 32, padding: "16px", border: "1px solid #ddd", borderRadius: "4px" }}>
        <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 8 }}>DEV_PMHEYA</div>
        <div style={{ fontWeight: 500, fontSize: 15, marginBottom: 8, color: '#444' }}>
          {countsLoading ? '件数取得中...' :
            pmheyaCountsError ? <span style={{ color: 'red' }}>{pmheyaCountsError}</span> :
            pmheyaCounts ? `Oracle ${formatNumberComma(pmheyaCounts.oracle)}レコード / MySQL ${formatNumberComma(pmheyaCounts.mysql)}レコード` : ''}
        </div>
        {/* 分析/操作の文言をカット */}
        <div style={{ display: "flex", flexDirection: "row", gap: "8px", maxWidth: 600 }}>
          <button onClick={handleDiff} disabled={diffing} style={{ padding: "8px 20px", fontSize: 16 }}>
            {diffing ? "分析中..." : "差分分析"}
          </button>
          <button onClick={handleAnalyze} disabled={analyzing} style={{ padding: "8px 20px", fontSize: 16 }}>
            {analyzing ? "分析中..." : "同期LOG分析 (マテリアライズドログ監視)"}
          </button>
          <button onClick={handleCopy} disabled={copying} style={{ padding: "8px 20px", fontSize: 16 }}>
            {copying ? "コピー中..." : "Oracle → MySQL COPY"}
          </button>
        </div>
        {/* テーブルデータを比較の文言をカット */}
        {copyResult && <div style={{ margin: "12px 0", color: copyResult.startsWith("コピー完了") ? "green" : "red" }}>{copyResult}</div>}
        {analyzeResult && (
          <div style={{ margin: "12px 0", color: (analyzeResult.mlog_count === 0 || analyzeResult.same) ? "green" : "red" }}>
            {analyzeResult.error
              ? analyzeResult.error
              : analyzeResult.message || (analyzeResult.same ? "完全一致" : "差分あり")}
          </div>
        )}
        {diffResult && (
          <div style={{ margin: "12px 0", color: diffResult.diff_count === 0 ? "green" : "red" }}>
            {diffResult.error
              ? diffResult.error
              : diffResult.message}
          </div>
        )}
      </div>
    </div>
  );
};
