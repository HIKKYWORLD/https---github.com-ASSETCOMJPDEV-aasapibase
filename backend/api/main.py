#!/usr/bin/python3.9
# -*- coding: utf-8 -*-
import os
import sys

# PATH_INFOからバージョンとAPI名を抽出
path_info = os.environ.get('PATH_INFO', '')
if path_info.startswith('/'):
    path_info = path_info[1:]
parts = path_info.split('/')
if len(parts) < 2:
    print('Content-Type: text/plain')
    print()
    print('Status: 404 Not Found')
    print('Not Found')
    sys.exit(0)


version, api_name = parts[0], parts[1]
# api_nameから拡張子.pyを除去
if '.' in api_name:
    api_name = api_name.split('.')[0]

if version == 'v1':
    import v1.router as router
    router.route(api_name)
else:
    print('Content-Type: text/plain')
    print()
    print('Status: 404 Not Found')
    print('Not Found')