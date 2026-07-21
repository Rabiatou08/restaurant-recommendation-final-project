import urllib.request
import json

try:
    req = urllib.request.Request('http://localhost:3000/api/summary/1')
    response = urllib.request.urlopen(req)
    print('SUMMARY:', response.read().decode('utf-8'))
except Exception as e:
    print('SUMMARY ERROR:', str(e))

try:
    data = json.dumps({"id":"1","matchScore":94}).encode('utf-8')
    req = urllib.request.Request('http://localhost:3000/api/explain', data=data, headers={'Content-Type': 'application/json'})
    response = urllib.request.urlopen(req)
    print('EXPLAIN:', response.read().decode('utf-8'))
except Exception as e:
    print('EXPLAIN ERROR:', str(e))
