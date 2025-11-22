from common import check_session, print_cors_headers
import os
from urllib.parse import parse_qs
import sys
import json
from util import mysql_open, mysql_close, query_mysql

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

params = get_params()

def main():
	if not print_cors_headers():
		return
	if not check_session():
		print(json.dumps({"result": "ng", "message": "session error"}))
		return
	conn = mysql_open()
	print()
	try:
		id_param = params.get("id")
		if id_param:
			id_param = id_param[0]  # リストの最初の要素を取得
			sql = (
				"SELECT Z.ID, Z.NAME, Z.MANAGEMENT, Z.HEYAID, P.NAME AS HEYA_NAME, Z.STARTDAY, Z.TYPE, Z.EMAIL, Z.DELFLAG "
				"FROM DEV_ZUSER Z "
				"LEFT JOIN DEV_PMHEYA P ON Z.HEYAID = P.HEYAID "
				"WHERE Z.ID = %s AND (Z.DELFLAG IS NULL OR Z.DELFLAG = 0)"
			)
			results = query_mysql(conn, sql, (id_param,))
			item = None
			type_map = {1: "標準", 2: "特別", 3: "法人", 4: "仮会員", 5: "退会", 9: "一時停止", 12: "削除"}
			if results:
				row = results[0]
				type_val = int(row[6]) if row[6] is not None else None
				item = {
					"id": row[0],
					"name": row[1],
					"management": row[2],
					"heyaid": row[3],
					"heya_name": row[4],
					"startday": str(row[5]) if row[5] else "",
					"type": type_val,
					"typetxt": type_map.get(type_val, str(type_val) if type_val is not None else ""),
					"email": row[7],
					"delflag": int(row[8]) if row[8] is not None else None,
				}
			mysql_close(conn)
			output = {"item": item}  # items 配列ではなく item を返す
		else:
			page = int(params.get("page", ["1"])[0])  # リストの最初の要素を取得
			size = int(params.get("size", ["20"])[0])  # リストの最初の要素を取得
			offset = (page - 1) * size
			where = "WHERE (Z.DELFLAG IS NULL OR Z.DELFLAG = 0)"
			count_sql = f"SELECT COUNT(*) FROM DEV_ZUSER Z {where}"
			count_result = query_mysql(conn, count_sql)
			total = count_result[0][0] if count_result else 0
			sql = (
				"SELECT Z.ID, Z.NAME, Z.MANAGEMENT, Z.HEYAID, P.NAME AS HEYA_NAME, Z.STARTDAY, Z.TYPE, Z.EMAIL, Z.DELFLAG "
				f"FROM DEV_ZUSER Z LEFT JOIN DEV_PMHEYA P ON Z.HEYAID = P.HEYAID {where} "
				f"ORDER BY Z.ID LIMIT {size} OFFSET {offset}"
			)
			results = query_mysql(conn, sql)
			type_map = {1: "標準", 2: "特別", 3: "法人", 4: "仮会員", 5: "退会", 9: "一時停止", 12: "削除"}
			items = []
			for row in results:
				type_val = int(row[6]) if row[6] is not None else None
				items.append({
					"id": row[0],
					"name": row[1],
					"management": row[2],
					"heyaid": row[3],
					"heya_name": row[4],
					"startday": str(row[5]) if row[5] else "",
					"type": type_val,
					"typetxt": type_map.get(type_val, str(type_val) if type_val is not None else ""),
					"email": row[7],
					"delflag": int(row[8]) if row[8] is not None else None,
				})
			mysql_close(conn)
			output = {"total": total, "items": items, "page": page, "size": size}
		print(json.dumps(output, ensure_ascii=False))
	except Exception as e:
		import traceback
		error_output = {
			"error": str(e),
			"traceback": traceback.format_exc()
		}
		print(json.dumps(error_output, ensure_ascii=False))

if __name__ == "__main__":
	main()
