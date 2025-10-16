import requests
for u in ['http://127.0.0.1:5000/students','http://127.0.0.1:5001/users','http://127.0.0.1:5002/lessons','http://127.0.0.1:5003/teacher/progress']:
    try:
        r = requests.get(u, timeout=3)
        print(u, r.status_code)
    except Exception as e:
        print(u, 'ERR', e)
