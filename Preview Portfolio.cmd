@echo off
cd /d "%~dp0"
python -c "import http.server,webbrowser; server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler); webbrowser.open('http://127.0.0.1:'+str(server.server_port)+'/'); print('Keep this window open while playing.',flush=True); server.serve_forever()"
if errorlevel 1 pause
