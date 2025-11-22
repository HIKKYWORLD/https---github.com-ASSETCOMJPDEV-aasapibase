#!/usr/bin/python3.9
# -*- coding: utf-8 -*-

# Consolidate database imports at the top of the file
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
import json
from util import odb_open, odb_close, query_odb, mysql_open, mysql_close, query_mysql

# --- セッション認証共通処理 ---
def check_session():
	cookie = os.environ.get('HTTP_COOKIE', '')
	session_id = None
	for part in cookie.split(';'):
		if part.strip().startswith('TEA='):
			session_id = part.strip()[4:]
	if not session_id:
		return False
	return True
#!/usr/bin/python3.9
# -*- coding: utf-8 -*-

def main():
	try:
		if not check_session():
			print(json.dumps({"result": "ng", "message": "session error"}))
			return
	except Exception as e:
		print("Content-Type: application/json; charset=utf-8")
		print()
		print(json.dumps({"error": str(e)}))
		return

	try:
		# OWNERID特別コード対応
		ocm_owner_map = {
			"0": "全オーナー(管理業務)",
			"02": "全オーナー(各種案内)",
			"03": "全オーナー(重要連絡)",
			"04": "顧客(ビジネスアカウント)のみ",
			"01": "全顧客一斉送信(管理業務)",
			"05": "全顧客一斉送信(管理業務)",
			"06": "全顧客一斉送信(各種案内)",
			"07": "全顧客一斉送信(重要連絡)",
		}
		import os
		import cgi
		print("Content-Type: application/json; charset=utf-8")
		# CORS設定
		origin = os.environ.get('HTTP_ORIGIN', '*')
		allowed_origins = [
			'http://localhost:5173',
			'https://dev.assetapps.net',
			'https://assetapps.net',
		]
		allow_origin = origin if origin in allowed_origins else 'null'

		# Set CORS headers
		print(f"Access-Control-Allow-Origin: {allow_origin}")
		print("Access-Control-Allow-Credentials: true")
		print("Access-Control-Allow-Methods: GET, POST, OPTIONS")
		print("Access-Control-Allow-Headers: Content-Type")
		print()
		if os.environ.get("REQUEST_METHOD", "") == "OPTIONS":
			print('Status: 204 No Content')
			return
		conn = odb_open()
		form = cgi.FieldStorage()
		date_from = form.getfirst("from", "")
		date_to = form.getfirst("to", "")
		snum = form.getfirst("snum", "")
		page = int(form.getfirst("page", "1"))
		size = int(form.getfirst("size", "20"))
		if snum:
			# SNUM主キーで詳細取得（一覧と同じ構造で返却）
			sql = "SELECT SNUM, TITLE, MSG, TIME, SENDID, DENTATSU, MSG2 FROM DEV_PMMSG WHERE SNUM = :snum"
			cursor = conn.cursor()
			cursor.execute(sql, snum=int(snum))
			results = cursor.fetchall()
			odb_close(conn)
			item = None
			if results:
				row = results[0]
				received_at = ""
				if row[3]:
					received_at = row[3].strftime("%Y-%m-%dT%H:%M:%S")
				item = {
					"snum": row[0],
					"clientCompany": "ダミー事業者名",
					"order": {"receivedAt": received_at},
					"location": {"building": "ダミー建物名"},
					"status": {"label": "下書中"},
					"assignment": {"registeredBy": row[4]},
					"reporting": {"quotationMessage": row[1]},
					"dentatsu": row[5],
					"msg": row[2],
					"msg2": row[6],
				}
			output = {"item": item}
			print(json.dumps(output, ensure_ascii=False))
			return

		# 一覧取得（従来通り）
		where = []
		if date_from:
			where.append(f"TIME >= TO_DATE('{date_from}', 'YYYY-MM-DD')")
		if date_to:
			where.append(f"TIME < TO_DATE('{date_to}', 'YYYY-MM-DD') + 1 - INTERVAL '9' HOUR")
		where_sql = (" WHERE " + " AND ".join(where)) if where else ""
		offset = (page - 1) * size
		# 件数取得
		count_sql = f"SELECT COUNT(*) FROM DEV_PMMSG{where_sql}"
		count_result = query_odb(conn, count_sql)
		total = count_result[0][0] if count_result else 0
		# ページデータ取得

		sql = (
			f"SELECT M.SNUM, M.OWNERID, M.TYPE, M.TITLE, M.MSG, M.DENTATSU, M.TIME, M.SENDDATE, M.MODIFIED, M.SENDID, M.STATUS, "
			f"U1.NAME AS sender_name, U2.NAME AS destination_name, T.NAME AS building_name, M.TOUID, M.HEYAID "
			f"FROM DEV_PMMSG M "
			f"LEFT JOIN DEV_AASUSER U1 ON M.SENDID = U1.ID "
			f"LEFT JOIN DEV_AASUSER U2 ON M.OWNERID = U2.ID "
			f"LEFT JOIN DEV_PMTOU T ON M.TOUID = T.TOUID "
			f"{where_sql} "
			f"ORDER BY M.TIME DESC OFFSET {offset} ROWS FETCH NEXT {size} ROWS ONLY"
		)
		results = query_odb(conn, sql)

		items = []
		for row in results:
			if row[0] is None:
				continue
			snum = row[0]
			ownerid = row[1]
			type_ = row[2]
			title = row[3]
			msg = row[4]
			dentatsu = row[5]
			time = row[6]
			senddate = row[7]
			modified = row[8]
			sendid = row[9]
			status = row[10]
			sender_name = row[11]
			destination_name = row[12]
			building_name = row[13]
			touid = row[14]
			heyaid = row[15]

			# OWNERIDが特別コードの場合はOCO_NAMEを宛先名に
			ownerid_str = str(ownerid) if ownerid is not None else ""
			if ownerid_str in ocm_owner_map:
				destination = ocm_owner_map[ownerid_str]
			else:
				destination = destination_name if destination_name else ownerid

			# SENDIDが001の場合は送信者名をsystemと表示
			sendid_str = str(sendid) if sendid is not None else ""
			if sendid_str == "001":
				registered_by = "system"
			else:
				registered_by = sender_name if sender_name else sendid

			# 日付フォーマット
			def fmt(dt):
				return dt.strftime("%Y-%m-%dT%H:%M:%S") if dt else ""

			items.append({
				"snum": snum,
				"destination": destination,
				"location": {"building": building_name if building_name else "", "touid": touid, "heyaid": heyaid},
				"type": type_,
				"title": title,
				"msg": msg,
				"dentatsu": dentatsu,
				"dates": {
					"created": fmt(time),
					"sent": fmt(senddate),
					"modified": fmt(modified),
				},
				"status": {"label": status},
				"assignment": {"registeredBy": registered_by},
				"reporting": {"quotationMessage": msg, "title": title},
			})
		odb_close(conn)

		output = {"total": total, "items": items, "page": page, "size": size}
		print(json.dumps(output, ensure_ascii=False))
	except Exception as e:
		import traceback
		print("Content-Type: application/json; charset=utf-8")
		print("Access-Control-Allow-Origin: *")
		print("Access-Control-Allow-Methods: GET, POST, OPTIONS")
		print("Access-Control-Allow-Headers: Content-Type")
		print()
		print(json.dumps({"error": str(e), "traceback": traceback.format_exc()}, ensure_ascii=False, default=str))

if __name__ == "__main__":
	main()