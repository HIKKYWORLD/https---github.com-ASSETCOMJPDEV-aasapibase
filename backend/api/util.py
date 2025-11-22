import MySQLdb

def mysql_open():
    return MySQLdb.connect(host="127.0.0.1", db="aas", user="aas", passwd="aas", charset="utf8")

def mysql_close(conn):
    conn.close()

def query_mysql(conn, sql, params=None):
    cursor = conn.cursor()
    if params is not None:
        cursor.execute(sql, params)
    else:
        cursor.execute(sql)
    results = cursor.fetchall()
    conn.commit()
    return results
import cx_Oracle

def odb_open():
    return cx_Oracle.connect(user="terasawa", password="terasawa", dsn="orcl")

def odb_close(conn):
    conn.close()

def query_odb(conn, sql):
    cursor = conn.cursor()
    cursor.execute(sql)
    results = cursor.fetchall()
    conn.commit()
    return results
import MySQLdb

def mysql_open():
    return MySQLdb.connect(host="127.0.0.1", db="aas", user="aas", passwd="aas", charset="utf8")

def mysql_close(conn):
    conn.close()

def query_mysql(conn, sql, params=None):
    cursor = conn.cursor()
    if params is not None:
        cursor.execute(sql, params)
    else:
        cursor.execute(sql)
    results = cursor.fetchall()
    conn.commit()
    return results
import cx_Oracle

def odb_open():
    return cx_Oracle.connect(user="terasawa", password="terasawa", dsn="orcl")

def odb_close(conn):
    conn.close()

def query_odb(conn, sql):
    cursor = conn.cursor()
    cursor.execute(sql)
    results = cursor.fetchall()
    conn.commit()
    return results
