import argparse
import os
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parent
VIDEOS = {
    '/assets/video/hero.mp4',
    '/assets/video/hero-mobile.mp4',
    '/assets/video/citrus.mp4',
    '/assets/video/citrus-mobile.mp4',
    '/assets/video/hero.webm',
    '/assets/video/hero-mobile.webm',
    '/assets/video/citrus.webm',
    '/assets/video/citrus-mobile.webm',
}
PUBLIC = {'/index.html', '/style.css', '/recipes.js', '/recipes-en.js', '/site.js', '/splash.js', '/flight.js', '/assets/sprig.svg'}
PUBLIC.add('/assets/photos/citrus-mobile-poster.webp')
PUBLIC.add('/hero-hit.js')
PUBLIC.update({'/ingredients.html', '/ingredients.css', '/ingredients.js', '/ingredients-data.js'})
PUBLIC.update({'/ingredient-notes.js','/kitchen-book.js'})
PUBLIC.update({
    '/account', '/account/', '/account/index.html',
    '/account/styles/base.css', '/account/styles/club.css',
    '/account/styles/personal.css', '/account/styles/demo.css',
    '/account/src/ui.js', '/account/src/start.js', '/account/src/club.js',
    '/account/src/personal.js', '/account/src/app.js',
})
PUBLIC.update('/assets/ingredients/' + photo.name for photo in (ROOT / 'assets/ingredients').glob('P[0-9][0-9][0-9].webp'))
PUBLIC.update(
    '/' + str(file.relative_to(ROOT))
    for pattern in ('assets/photos/*.webp', 'assets/fonts/*.woff2')
    for file in ROOT.glob(pattern)
)


def byte_range(header, size):
    match = re.fullmatch(r'bytes=([0-9]*)-([0-9]*)', header.strip(), re.IGNORECASE)
    if not match or not any(match.groups()):
        return None

    first, last = match.groups()
    if first:
        start = int(first)
        end = min(int(last), size - 1) if last else size - 1
    else:
        start = max(size - int(last), 0)
        end = size - 1
    if start > end:
        raise ValueError('Unsatisfiable byte range')
    return start, end


class LocalPreviewServer(ThreadingHTTPServer):
    request_queue_size = 64


class Preview(SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def handle(self):
        try:
            super().handle()
        except (ConnectionResetError, BrokenPipeError):
            # A film switch or tab close can cancel an in-flight range request.
            pass

    def send_head(self):
        self.range_length = None
        path = urlsplit(self.path).path
        if path in VIDEOS:
            return self.send_video(path)
        if path == '/':
            self.path = '/index.html'
        elif path not in PUBLIC and not re.fullmatch(r'/assets/dishes/(?:thumb/)?[a-d][0-9]{3}\.webp', path):
            return self.send_error(404)
        return super().send_head()

    def send_video(self, path):
        try:
            file = open(self.translate_path(path), 'rb')
        except OSError:
            return self.send_error(404)

        try:
            info = os.fstat(file.fileno())
            size = info.st_size
            modified = self.date_time_string(info.st_mtime)
            requested_range = self.headers.get('Range', '')
            if_range = self.headers.get('If-Range')
            selected = None
            if self.command == 'GET' and (not if_range or if_range == modified):
                try:
                    selected = byte_range(requested_range, size)
                except ValueError:
                    self.send_response(416)
                    self.send_header('Accept-Ranges', 'bytes')
                    self.send_header('Content-Range', f'bytes */{size}')
                    self.send_header('Content-Length', '0')
                    self.end_headers()
                    file.close()
                    return None

            if selected is None:
                self.send_response(200)
                self.send_header('Content-Length', str(size))
            else:
                start, end = selected
                file.seek(start)
                self.range_length = end - start + 1
                self.send_response(206)
                self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
                self.send_header('Content-Length', str(self.range_length))
            content_type = 'video/webm' if path.endswith('.webm') else 'video/mp4'
            self.send_header('Content-Type', content_type)
            self.send_header('Accept-Ranges', 'bytes')
            self.send_header('Last-Modified', modified)
            self.end_headers()
            return file
        except Exception:
            file.close()
            raise

    def copyfile(self, source, outputfile):
        remaining = self.range_length
        if remaining is None:
            return super().copyfile(source, outputfile)
        while remaining:
            data = source.read(min(remaining, 64 * 1024))
            if not data:
                break
            outputfile.write(data)
            remaining -= len(data)

    def log_message(self, fmt, *args):
        pass


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Serve the Nicole Naturals preview.')
    parser.add_argument('--port', type=int, default=4738)
    options = parser.parse_args()
    handler = partial(Preview, directory=str(ROOT))
    with LocalPreviewServer(('127.0.0.1', options.port), handler) as server:
        server.serve_forever()
