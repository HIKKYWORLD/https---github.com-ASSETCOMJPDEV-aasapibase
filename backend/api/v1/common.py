import os
import json
from util import odb_open, odb_close

user_info = None

def check_session():
    """
    Check session validity by verifying the session ID in the database.
    """
    global user_info
    cookie = os.environ.get('HTTP_COOKIE', '')
    session_id = None
    for part in cookie.split(';'):
        if part.strip().startswith('TEA='):
            session_id = part.strip()[4:]
    if not session_id:
        return False
    try:
        conn = odb_open()
        sql = "SELECT LOGINID, NAME FROM DEV_AASUSER WHERE SID = :sid"
        cursor = conn.cursor()
        cursor.execute(sql, sid=session_id)
        result = cursor.fetchone()
        odb_close(conn)
        if result:
            user_info = {"loginid": result[0], "name": result[1]}
            return True
        else:
            user_info = None
            return False
    except Exception as e:
        user_info = None
        return False

def print_cors_headers():
    """
    Print CORS headers based on the request origin.
    """
    origin = os.environ.get('HTTP_ORIGIN', '')
    if not origin:
        origin = 'https://dev.assetapps.net'  # Default origin
    allowlist = [
        'http://localhost:5173',
        'https://dev.assetapps.net',
    ]
    if origin in allowlist:
        print(f"Access-Control-Allow-Origin: {origin}")
        print("Access-Control-Allow-Credentials: true")
    else:
        print("Status: 403 Forbidden")
        print("Content-Type: application/json; charset=utf-8")
        print()
        print(json.dumps({"error": "Origin not allowed", "origin": origin}))
        return False
    print("Content-Type: application/json; charset=utf-8")
    print("Access-Control-Allow-Methods: GET, POST, OPTIONS")
    print("Access-Control-Allow-Headers: Content-Type")
    print()
    return True