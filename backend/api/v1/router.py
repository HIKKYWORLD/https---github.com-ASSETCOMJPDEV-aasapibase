import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def route(api_name):
    import sys
    sys.path.append(os.path.dirname(os.path.abspath(__file__)))
    if api_name == 'message':
        import message
        message.main()
    elif api_name == 'maintenance':
        import maintenance
        maintenance.main()
    elif api_name == 'login':
        import login
        login.main()
    elif api_name == 'user':
        import user
        user.main()
    elif api_name == 'user_api_zuser':
        import user_api_zuser
        user_api_zuser.main()
    # /api/v1/user/番号 のようなパスに対応
    elif api_name.startswith('user/'):
        import user
        user.main()
    else:
        print('Content-Type: text/plain')
        print()
        print('Status: 404 Not Found')
        print('Not Found')
