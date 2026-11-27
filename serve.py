from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import webbrowser

folder = Path(__file__).resolve().parent
url = 'http://127.0.0.1:8789/index.html'
try:
	server = ThreadingHTTPServer(('127.0.0.1', 8789), partial(SimpleHTTPRequestHandler, directory=str(folder)))
except OSError:
	print('Port 8789 is busy. Close the previous local server and try again.')
	input('Press Enter to close.')
	raise SystemExit(1)
print(url)
print('Keep this window open. Press Ctrl+C to stop.')
webbrowser.open(url)
try:
	server.serve_forever()
except KeyboardInterrupt:
	pass
finally:
	server.server_close()

