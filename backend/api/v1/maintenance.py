#!/usr/bin/python3.9
# -*- coding: utf-8 -*-
import sys
import os
from urllib.parse import parse_qs
import logging
import traceback

# Fix inconsistent indentation by converting tabs to spaces

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
import json
from util import odb_open, odb_close, query_odb, mysql_open, mysql_close, query_mysql
from common import check_session, print_cors_headers

# Configure logging
logging.basicConfig(level=logging.DEBUG, filename='/home/terasawa/log/aasuser_maintenance_debug.log', filemode='a',
                    format='%(asctime)s - %(levelname)s - %(message)s')

def normalize_value(x):
    if x is None:
        return None
    try:
        return "{:.2f}".format(float(x))
    except Exception:
        return str(x)

def main():
    origin = os.environ.get('HTTP_ORIGIN', '*')
    if not print_cors_headers():
        logging.error("CORS headers not printed")
        return
    if not check_session():
        logging.error("Session check failed")
        print(json.dumps({"result": "ng", "message": "session error"}))
        return
    params = get_params()
    try:
        dbtype = params.get("type", [None])[0]  # Extract the first element from the list
        action = params.get("action", [None])[0]  # Extract the first element from the list
        if action == "analyze":
            oconn = odb_open()
            mconn = mysql_open()
            ocursor = oconn.cursor()
            mcursor = mconn.cursor()
            ocursor.execute("SELECT * FROM DEV_AASUSER FETCH FIRST 1 ROWS ONLY")
            colname = ocursor.description[0][0]
            ocursor.execute(f"SELECT * FROM DEV_AASUSER ORDER BY {colname}")
            mcursor.execute(f"SELECT * FROM DEV_AASUSER ORDER BY {colname}")
            orows = ocursor.fetchall()
            mrows = mcursor.fetchall()
            odb_close(oconn)
            mysql_close(mconn)
            diff_count = abs(len(orows) - len(mrows))
            diff_records = []
            same = False
            if len(orows) == len(mrows):
                same = True
                for i, (o, m) in enumerate(zip(orows, mrows)):
                    o_norm = [normalize_value(x) for x in o]
                    m_norm = [normalize_value(x) for x in m]
                    if o_norm != m_norm:
                        diff_records.append({"index": i, "oracle": o, "mysql": m})
                        same = False
            result = {
                "oracle_count": len(orows),
                "mysql_count": len(mrows),
                "same": same,
                "diff_count": diff_count + len(diff_records),
                "message": "完全一致" if same and diff_count == 0 else f"差分件数: {diff_count + len(diff_records)}",
            }
            if diff_records:
                result["diff_records_sample"] = diff_records[:3]
            print(json.dumps(result, ensure_ascii=False, default=str))
        elif action == "diff":
            mconn = mysql_open()
            mcursor = mconn.cursor()
            mcursor.execute("SELECT * FROM DEV_AASUSER ORDER BY 1")
            rows = mcursor.fetchall()
            mysql_close(mconn)
            diff_count = 0
            diff_records = []
            seen = set()
            for i, row in enumerate(rows):
                key = str(row)
                if key in seen:
                    diff_records.append({"index": i, "type": "duplicate", "row": row})
                    diff_count += 1
                else:
                    seen.add(key)
            result = {
                "mysql_count": len(rows),
                "diff_count": diff_count,
                "message": f"差分{diff_count}件" if diff_count else "差分なし",
            }
            if diff_records:
                result["diff_records_sample"] = diff_records[:3]
            print(json.dumps(result, ensure_ascii=False, default=str))
            return
        elif action == "copy":
            oconn = odb_open()
            mconn = mysql_open()
            cursor = oconn.cursor()
            cursor.execute("SELECT * FROM DEV_AASUSER")
            rows = cursor.fetchall()
            desc = [d[0] for d in cursor.description]
            odb_close(oconn)
            mcur = mconn.cursor()
            mcur.execute("TRUNCATE TABLE DEV_AASUSER")
            placeholders = ",".join(["%s"] * len(desc))
            insert_sql = f"INSERT INTO DEV_AASUSER ({','.join(desc)}) VALUES ({placeholders})"
            mcur.executemany(insert_sql, rows)
            mconn.commit()
            mysql_close(mconn)
            print(json.dumps({"copied": len(rows)}, ensure_ascii=False, default=str))
        elif action == "analyze_pmheya":
            oconn = odb_open()
            mconn = mysql_open()
            ocursor = oconn.cursor()
            mcursor = mconn.cursor()
            ocursor.execute("SELECT HEYAID, TOUID, NAME, HEIBEI, TYPE, SNUM, PRIORITY, KANRIID, CID, SOUTEI, DENTATSU, BIKOU, GID FROM DEV_PMHEYA ORDER BY HEYAID")
            mcursor.execute("SELECT HEYAID, TOUID, NAME, HEIBEI, TYPE, SNUM, PRIORITY, KANRIID, CID, SOUTEI, DENTATSU, BIKOU, GID FROM DEV_PMHEYA ORDER BY HEYAID")
            orows = ocursor.fetchall()
            mrows = mcursor.fetchall()
            odb_close(oconn)
            mysql_close(mconn)
            diff_count = abs(len(orows) - len(mrows))
            diff_records = []
            same = False
            if len(orows) == len(mrows):
                same = True
                for i, (o, m) in enumerate(zip(orows, mrows)):
                    o_norm = [normalize_value(x) for x in o]
                    m_norm = [normalize_value(x) for x in m]
                    if o_norm != m_norm:
                        diff_records.append({"index": i, "oracle": o, "mysql": m})
                        same = False
            result = {
                "oracle_count": len(orows),
                "mysql_count": len(mrows),
                "same": same,
                "diff_count": diff_count + len(diff_records),
                "message": "完全一致" if same and diff_count == 0 else f"差分件数: {diff_count + len(diff_records)}",
            }
            if diff_records:
                result["diff_records_sample"] = diff_records[:3]
            print(json.dumps(result, ensure_ascii=False, default=str))
        elif action == "copy_pmheya":
            oconn = odb_open()
            mconn = mysql_open()
            cursor = oconn.cursor()
            cursor.execute("SELECT * FROM DEV_PMHEYA")
            rows = cursor.fetchall()
            desc = [d[0] for d in cursor.description]
            odb_close(oconn)
            mcur = mconn.cursor()
            mcur.execute("TRUNCATE TABLE DEV_PMHEYA")
            placeholders = ",".join(["%s"] * len(desc))
            insert_sql = f"INSERT INTO DEV_PMHEYA ({','.join(desc)}) VALUES ({placeholders})"
            mcur.executemany(insert_sql, rows)
            mconn.commit()
            mysql_close(mconn)
            print(json.dumps({"copied": len(rows)}, ensure_ascii=False, default=str))
        elif action == "analyze_pmheya_log":
            logging.debug("Starting analyze_pmheya_log action (MLOG$_DEV_PMHEYA)")
            try:
                oconn = odb_open()
                cursor = oconn.cursor()
                cursor.execute("SELECT COUNT(*) FROM MLOG$_DEV_PMHEYA")
                log_count = cursor.fetchone()[0]
                if log_count == 0:
                    result = {
                        "mlog_count": 0,
                        "message": "未同期レコードなし（差分なし）"
                    }
                    print(json.dumps(result, ensure_ascii=False, default=str))
                    odb_close(oconn)
                    return
                cursor.execute("SELECT DMLTYPE$$, COUNT(*) FROM MLOG$_DEV_PMHEYA GROUP BY DMLTYPE$$")
                dmltype_counts = {row[0]: row[1] for row in cursor.fetchall()}
                cursor.execute("SELECT * FROM MLOG$_DEV_PMHEYA ORDER BY SNAPTIME$$ DESC FETCH FIRST 5 ROWS ONLY")
                log_samples = [dict(zip([desc[0] for desc in cursor.description], row)) for row in cursor.fetchall()]
                odb_close(oconn)
                result = {
                    "mlog_count": log_count,
                    "dmltype_counts": dmltype_counts,
                    "log_samples": log_samples
                }
                print(json.dumps(result, ensure_ascii=False, default=str))
            except Exception as e:
                logging.exception("Error fetching MLOG$_DEV_PMHEYA info")
                print(json.dumps({
                    "error": str(e),
                    "message": "Failed to fetch MLOG$_DEV_PMHEYA info. Check server logs for details."
                }, ensure_ascii=False, default=str))
        # --- DEV_AASUSER/DEV_PMHEYA 件数取得 ---
        elif action is None and (dbtype or params.get("table", [None])[0]):
            # DEV_PMHEYA
            if dbtype == "pmheya" or params.get("table", [None])[0] == "pmheya":
                try:
                    conn = odb_open()
                    sql = "SELECT COUNT(*) FROM DEV_PMHEYA"
                    result = query_odb(conn, sql)
                    odb_close(conn)
                    count = result[0][0] if result else 0
                    print(json.dumps({"count": count}, ensure_ascii=False, default=str))
                except Exception as e:
                    logging.exception("Error fetching PMHEYA record count")
                    print(json.dumps({
                        "error": str(e),
                        "message": "Failed to fetch PMHEYA record count. Check server logs for details."
                    }, ensure_ascii=False, default=str))
            # DEV_AASUSER
            else:
                try:
                    conn = odb_open() if dbtype == "oracle" else mysql_open()
                    sql = "SELECT COUNT(*) FROM DEV_AASUSER"
                    result = query_odb(conn, sql) if dbtype == "oracle" else query_mysql(conn, sql)
                    if dbtype == "oracle":
                        odb_close(conn)
                    else:
                        mysql_close(conn)
                    count = result[0][0] if result else 0
                    print(json.dumps({"count": count}, ensure_ascii=False, default=str))
                except Exception as e:
                    logging.exception("Error fetching AASUSER record count")
                    print(json.dumps({
                        "error": str(e),
                        "message": "Failed to fetch AASUSER record count. Check server logs for details."
                    }, ensure_ascii=False, default=str))
        else:
            logging.warning("Invalid parameters")
            print(json.dumps({
                "usage": "?type=oracle もしくは ?type=mysql を指定 or ?action=copy でコピー",
                "example_oracle": "/api/maintenance.py?type=oracle",
                "example_mysql": "/api/maintenance.py?type=mysql",
                "example_copy": "/api/maintenance.py?action=copy"
            }, ensure_ascii=False, default=str))
    except Exception as e:
        logging.exception("An error occurred in main function")
        print(json.dumps({
            "error": str(e),
            "traceback": traceback.format_exc(),
            "message": "AASUSERメンテAPIで例外が発生しました。サーバーログも確認してください。"
        }, ensure_ascii=False, default=str))

def get_params():
    if os.environ.get("REQUEST_METHOD", "") == "POST":
        try:
            length = int(os.environ.get("CONTENT_LENGTH", 0))
            post_data = sys.stdin.read(length)
            return parse_qs(post_data)
        except Exception:
            return {}
    elif os.environ.get("REQUEST_METHOD", "") == "GET":
        try:
            query_string = os.environ.get("QUERY_STRING", "")
            return parse_qs(query_string)
        except Exception:
            return {}
    return {}

if __name__ == "__main__":
    main()