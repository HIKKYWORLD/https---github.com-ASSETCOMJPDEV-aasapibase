# This file has been moved to dist/api/v1/user_api.py
# The original content is preserved below.
#!/usr/bin/python3.9
# -*- coding: utf-8 -*-

import json
import sys
import os
from util import odb_open, odb_close, query_odb
from common import check_session, print_cors_headers, user_info

def main():
	import os
	import sys
	from urllib.parse import parse_qs
	method = os.environ.get("REQUEST_METHOD", "GET").upper()
	if not print_cors_headers():
		return
	if not check_session():
		print(json.dumps({"result": "ng", "message": "session error"}))
		return

	# 認証OK時にユーザー情報を返すAPI（例: /user?me=1 で自分の情報を返す）
	def get_params():
		if method == "GET":
			qs = os.environ.get("QUERY_STRING", "")
			return {k: v[0] for k, v in parse_qs(qs).items()}
		elif method == "POST":
			try:
				length = int(os.environ.get("CONTENT_LENGTH", 0))
			except Exception:
				length = 0
			if length > 0:
				post_data = sys.stdin.read(length)
				content_type = os.environ.get("CONTENT_TYPE", "")
				if "application/json" in content_type:
					try:
						return json.loads(post_data)
					except Exception:
						return {}
				else:
					return {k: v[0] for k, v in parse_qs(post_data).items()}
			else:
				return {}
	params = get_params()
	if params.get("me") == "1" and user_info:
		print(json.dumps({"result": "ok", "user": user_info}, ensure_ascii=False))
		return
	conn = odb_open()
	if method == "OPTIONS":
		print(json.dumps({"result": "ok"}))
		return
	if method == "POST":
		try:
			id = str(params.get("id", ""))
			userid = str(params.get("userid", ""))
			name = str(params.get("name", ""))
			address = str(params.get("address", ""))
			kengen = str(params.get("kengen", ""))
			if not id:
				odb_close(conn)
				print(json.dumps({"result": "ng", "message": "ID必須"}, ensure_ascii=False))
				return
			sql = (
				"UPDATE DEV_AASUSER SET USERID = :userid, NAME = :name, ADDRESS = :address, KENGEN = :kengen WHERE ID = :id"
			)
			cursor = conn.cursor()
			# Added logging for debugging
			import logging
			logging.basicConfig(level=logging.DEBUG, filename='/home/terasawa/log/message_debug.log', filemode='a',
								format='%(asctime)s - %(levelname)s - %(message)s')
			# Log the SQL query and parameters
			logging.debug(f"Executing SQL: {sql}")
			logging.debug(f"Parameters: {{'userid': userid, 'name': name, 'address': address, 'kengen': kengen, 'id': id}}")
			cursor.execute(sql, {
				"userid": userid,
				"name": name,
				"address": address,
				"kengen": kengen,
				"id": id
			})
			conn.commit()
			cursor.execute(
				"SELECT ID, USERID, NAME, ADDRESS, KENGEN FROM DEV_AASUSER WHERE ID = :id",
				{"id": id}
			)
			result = cursor.fetchone()
			item = None
			if result:
				item = {
					"id": result[0],
					"userid": result[1],
					"name": result[2],
					"address": result[3],
					"kengen": result[4],
				}
			odb_close(conn)
			print(json.dumps({"result": "ok", "item": item}, ensure_ascii=False))
			return
		except Exception as e:
			import traceback
			odb_close(conn)
			print(json.dumps({"result": "ng", "message": str(e), "traceback": traceback.format_exc()}, ensure_ascii=False))
			return
	# GET: 詳細取得
	id = params.get("id", "")
	if id:
		try:
			sql = (
				"SELECT ID, USERID, NAME, ADDRESS, KENGEN "
				"FROM DEV_AASUSER WHERE ID = :id AND (KENGEN != 90 AND KENGEN != 95)"
			)
			cursor = conn.cursor()
			cursor.execute(sql, {"id": id})
			result = cursor.fetchone()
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
			odb_close(conn)
			print(json.dumps(output, ensure_ascii=False))
			return
		except Exception as e:
			import traceback
			odb_close(conn)
			error_output = {
				"error": str(e),
				"traceback": traceback.format_exc()
			}
			print(json.dumps(error_output, ensure_ascii=False))
			return
	try:
		page = int(params.get("page", "1"))
		size = int(params.get("size", "20"))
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
		if results is None:
			results = []
		items = []
		for row in results:
			items.append({
				"id": row[0],
				"userid": row[1],
				"name": row[2],
				"address": row[3],
				"kengen": row[4],
			})
		output = {"total": total, "items": items, "page": page, "size": size}
		odb_close(conn)
		print(json.dumps(output, ensure_ascii=False))
		return
	except Exception as e:
		import traceback
		odb_close(conn)
		error_output = {
			"error": str(e),
			"traceback": traceback.format_exc()
		}
		print(json.dumps(error_output, ensure_ascii=False))
		return
