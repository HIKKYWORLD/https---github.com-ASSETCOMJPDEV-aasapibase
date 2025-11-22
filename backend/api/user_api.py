# This file has been moved to dist/api/v1/user_api.py
# The original content is preserved below.
#!/usr/bin/python3.9
# -*- coding: utf-8 -*-
import json
from util import odb_open, odb_close, query_odb

def main():
	import cgi
	conn = odb_open()
	form = cgi.FieldStorage()
	id = form.getfirst("id", "")
	if id:
		# 詳細取得
		sql = (
			f"SELECT ID, USERID, NAME, ADDRESS, KENGEN "
			f"FROM DEV_AASUSER WHERE ID = :id AND (KENGEN != 90 AND KENGEN != 95)"
		)
		cursor = conn.cursor()
		cursor.execute(sql, id=id)
		result = cursor.fetchone()
		odb_close(conn)
		item = None
		if result:
			item = {
				"id": result[0],
				"userid": result[1],
				"name": result[2],
				"address": result[3],
				"kengen": result[4],
			}
		output = {"item": item}
		print("Content-Type: application/json; charset=utf-8")
		print("Access-Control-Allow-Origin: *")
		print("Access-Control-Allow-Methods: GET, POST, OPTIONS")
		print("Access-Control-Allow-Headers: Content-Type")
		print()
		print(json.dumps(output, ensure_ascii=False))
		return
	# 一覧取得（従来通り）
	page = int(form.getfirst("page", "1"))
	size = int(form.getfirst("size", "20"))
	offset = (page - 1) * size
	where = "WHERE (KENGEN != 90 AND KENGEN != 95)"
	count_sql = f"SELECT COUNT(*) FROM DEV_AASUSER {where}"
	count_result = query_odb(conn, count_sql)
	total = count_result[0][0] if count_result else 0
	sql = (
		f"SELECT ID, USERID, NAME, ADDRESS, KENGEN "
		f"FROM DEV_AASUSER {where} "
		f"ORDER BY ID OFFSET {offset} ROWS FETCH NEXT {size} ROWS ONLY"
	)
	results = query_odb(conn, sql)
	items = []
	for row in results:
		items.append({
			"id": row[0],
			"userid": row[1],
			"name": row[2],
			"address": row[3],
			"kengen": row[4],
		})
	odb_close(conn)
	output = {"total": total, "items": items, "page": page, "size": size}
	print("Content-Type: application/json; charset=utf-8")
	print("Access-Control-Allow-Origin: *")
	print("Access-Control-Allow-Methods: GET, POST, OPTIONS")
	print("Access-Control-Allow-Headers: Content-Type")
	print()
	print(json.dumps(output, ensure_ascii=False))
	return
if __name__ == "__main__":
	main()
#!/usr/bin/python3.9
# -*- coding: utf-8 -*-
import json
from util import odb_open, odb_close, query_odb

def main():
	import cgi
	conn = odb_open()
	form = cgi.FieldStorage()
	id = form.getfirst("id", "")
	if id:
		# 詳細取得
		sql = (
			f"SELECT ID, USERID, NAME, ADDRESS, KENGEN "
			f"FROM DEV_AASUSER WHERE ID = :id AND (KENGEN != 90 AND KENGEN != 95)"
		)
		cursor = conn.cursor()
		cursor.execute(sql, id=id)
		result = cursor.fetchone()
		odb_close(conn)
		item = None
		if result:
			item = {
				"id": result[0],
				"userid": result[1],
				"name": result[2],
				"address": result[3],
				"kengen": result[4],
			}
		output = {"item": item}
		print("Content-Type: application/json; charset=utf-8")
		print("Access-Control-Allow-Origin: *")
		print("Access-Control-Allow-Methods: GET, POST, OPTIONS")
		print("Access-Control-Allow-Headers: Content-Type")
		print()
		print(json.dumps(output, ensure_ascii=False))
		return
	# 一覧取得（従来通り）
	page = int(form.getfirst("page", "1"))
	size = int(form.getfirst("size", "20"))
	offset = (page - 1) * size
	where = "WHERE (KENGEN != 90 AND KENGEN != 95)"
	count_sql = f"SELECT COUNT(*) FROM DEV_AASUSER {where}"
	count_result = query_odb(conn, count_sql)
	total = count_result[0][0] if count_result else 0
	sql = (
		f"SELECT ID, USERID, NAME, ADDRESS, KENGEN "
		f"FROM DEV_AASUSER {where} "
		f"ORDER BY ID OFFSET {offset} ROWS FETCH NEXT {size} ROWS ONLY"
	)
	results = query_odb(conn, sql)
	items = []
	for row in results:
		items.append({
			"id": row[0],
			"userid": row[1],
			"name": row[2],
			"address": row[3],
			"kengen": row[4],
		})
	odb_close(conn)
	output = {"total": total, "items": items, "page": page, "size": size}
	print("Content-Type: application/json; charset=utf-8")
	print("Access-Control-Allow-Origin: *")
	print("Access-Control-Allow-Methods: GET, POST, OPTIONS")
	print("Access-Control-Allow-Headers: Content-Type")
	print()
	print(json.dumps(output, ensure_ascii=False))
	return
if __name__ == "__main__":
	main()
