#!/usr/bin/python3.9
# -*- coding: utf-8 -*-
import json
import cgi
from util import odb_open, odb_close, query_odb

def main():
    import os
    # テスト開発用: CORS全許可（*）
    origin = os.environ.get('HTTP_ORIGIN', '*')
    print(f"Access-Control-Allow-Origin: {origin}")
    print("Access-Control-Allow-Methods: POST, GET, OPTIONS")
    print("Access-Control-Allow-Headers: Content-Type")
    print("Access-Control-Allow-Credentials: true")
    # Set-Cookieは成功時のみ出力するため、後で出力

    # OPTIONSプリフライト対応
    if os.environ.get("REQUEST_METHOD", "") == "OPTIONS":
        # 204 No Content を明示的に返す
        print("Content-Type: application/json; charset=utf-8")
        print()
        print('')
        return

    form = cgi.FieldStorage()
    # セッションチェック: TEAクッキー（セッションID）があれば常にSID認証
    import http.cookies
    cookie = http.cookies.SimpleCookie(os.environ.get("HTTP_COOKIE", ""))
    sid = cookie.get("TEA")
    if sid:
        conn = odb_open()
        sql = (
            "SELECT LOGINID, NAME FROM DEV_AASUSER WHERE SID = '{}'"
        ).format(sid.value.replace("'", "''"))
        results = query_odb(conn, sql)
        odb_close(conn)
        if results:
            loginid, name = results[0]
            print("Content-Type: application/json; charset=utf-8")
            print()
            print(json.dumps({"result": "ok", "loginid": loginid, "name": name}))
            return
    # 以降は通常のログイン処理

    loginid = form.getfirst("loginid", "")
    password = form.getfirst("password", "")

    conn = odb_open()
    # SQLインジェクション対策で値をエスケープ
    sql = (
        "SELECT LOGINID, SID, NAME FROM DEV_AASUSER "
        "WHERE LOGINID = '{}' AND PASS = '{}'"
    ).format(loginid.replace("'", "''"), password.replace("'", "''"))
    results = query_odb(conn, sql)
    odb_close(conn)

    if results:
        loginid, sid, name = results[0]
        import datetime
        expires = (datetime.datetime.utcnow() + datetime.timedelta(days=30)).strftime('%a, %d-%b-%Y %H:%M:%S GMT')
        # print(f"Set-Cookie: HIKKYID={sid}; Path=/; Expires={expires}; HttpOnly; SameSite=None; Secure")
        print(f"Set-Cookie: TEA={sid}; Path=/; Expires={expires}; HttpOnly; SameSite=None; Secure")
        print("Content-Type: application/json; charset=utf-8")
        print()
        print(json.dumps({"result": "ok", "loginid": loginid, "name": name}))
    else:
        print("Content-Type: application/json; charset=utf-8")
        print()
        print(json.dumps({
            "result": "ng",
            "message": "ログイン失敗"
        }))

if __name__ == "__main__":
    main()
