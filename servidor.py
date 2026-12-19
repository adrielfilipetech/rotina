"""Servidor local do Rotina. Execute com python3 servidor.py [porta]."""

import json
import os
import sys
import tempfile
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PASTA = Path(__file__).resolve().parent
AGENDA = PASTA / "cronograma.md"
ARQUIVOS = {
    "/index.html": "text/html",
    "/cronograma.js": "text/javascript",
    "/cronograma.md": "text/markdown",
}
GRAVACAO = threading.Lock()


def salvar(antes, depois):
    # Compare também com edições feitas por outro programa ou outra aba.
    with GRAVACAO:
        if AGENDA.read_bytes() != antes:
            return False
        if antes == depois:
            return True
        with tempfile.NamedTemporaryFile(dir=PASTA, delete=False) as tmp:
            caminho = Path(tmp.name)
            try:
                tmp.write(depois)
                tmp.close()
                os.chmod(caminho, AGENDA.stat().st_mode & 0o777)
                os.replace(caminho, AGENDA)
            finally:
                caminho.unlink(missing_ok=True)
        return True


class Rotina(BaseHTTPRequestHandler):
    def local(self):
        porta = self.server.server_port
        host = self.headers.get("Host")
        if host in (f"localhost:{porta}", f"127.0.0.1:{porta}"):
            return True
        self.send_error(403)
        return False

    def do_GET(self):
        if not self.local():
            return
        rota = self.path.split("?", 1)[0]
        if rota == "/":
            rota = "/index.html"
        if rota not in ARQUIVOS:
            return self.send_error(404)
        try:
            dados = (PASTA / rota[1:]).read_bytes()
        except OSError:
            return self.send_error(404)
        self.send_response(200)
        self.send_header("Content-Type", ARQUIVOS[rota] + "; charset=utf-8")
        self.send_header("Content-Length", str(len(dados)))
        self.send_header("Cache-Control", "no-store")
        if rota == "/cronograma.md":
            self.send_header("Allow", "GET, PUT")
        self.end_headers()
        self.wfile.write(dados)

    def do_PUT(self):
        if not self.local():
            return
        if self.path != "/cronograma.md":
            return self.send_error(404)
        if self.headers.get("Origin") != "http://" + self.headers["Host"]:
            return self.send_error(403)
        if self.headers.get_content_type() != "application/json":
            return self.send_error(415)
        try:
            tamanho = int(self.headers.get("Content-Length", 0))
            if not 0 < tamanho <= 2_000_000:
                return self.send_error(413)
            corpo = json.loads(self.rfile.read(tamanho))
            antes, depois = corpo["antes"], corpo["depois"]
            if not isinstance(antes, str) or not isinstance(depois, str) or not depois.strip():
                return self.send_error(400)
            gravado = salvar(antes.encode(), depois.encode())
        except (ValueError, TypeError, KeyError):
            return self.send_error(400)
        except OSError:
            return self.send_error(500)
        if not gravado:
            return self.send_error(409)
        self.send_response(204)
        self.end_headers()


if __name__ == "__main__":
    porta = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    if not AGENDA.exists():
        modelo = (PASTA / "cronograma.exemplo.md").read_bytes()
        with AGENDA.open("xb") as arquivo:
            arquivo.write(modelo)
    with ThreadingHTTPServer(("127.0.0.1", porta), Rotina) as servidor:
        print(f"Rotina em http://localhost:{porta}", flush=True)
        servidor.serve_forever()
