#!/usr/bin/env python3
"""Servidor local de Sasurai: sirve el repo (juego, diccionario, visor) y guarda las notas del mapa.

  GET  /api/notas  -> contenido de docs/notas-mapa.json (lista de notas)
  PUT  /api/notas  -> reemplaza la lista entera (JSON, máx. 1 MB). Se escribe de forma atómica y se
                      guarda una copia anterior en docs/notas-mapa.json.bak

Uso: python3 tools/servidor.py [puerto]   (escucha sólo en 127.0.0.1; tailscale serve lo publica)
"""
from __future__ import annotations

import json
import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
NOTAS = RAIZ / "docs" / "notas-mapa.json"
MAX = 1 << 20
CAMPOS = {"id", "sala", "x", "y", "tipo", "texto", "estado", "creada", "respuesta"}


def leer_notas() -> list:
    try:
        return json.loads(NOTAS.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return []


class Manejador(SimpleHTTPRequestHandler):
    # los .md (docs/biblia.md, notas) se leen en el navegador, también en el celu
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".md": "text/plain; charset=utf-8"}

    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(RAIZ), **kw)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def _json(self, codigo: int, obj) -> None:
        cuerpo = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(codigo)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

    def do_GET(self):
        if self.path.split("?")[0] == "/api/notas":
            return self._json(200, leer_notas())
        rango = self.headers.get("Range")
        if rango and rango.startswith("bytes=") and self.path.split("?")[0].endswith(".mp4"):
            return self._rango(rango)
        return super().do_GET()

    def _rango(self, rango: str):
        """Videos (tráiler): el navegador pide pedazos para adelantar; sin esto el celu no lo reproduce bien."""
        ruta = Path(self.translate_path(self.path.split("?")[0]))
        if not ruta.is_file():
            return self.send_error(404)
        total = ruta.stat().st_size
        a, _, b = rango[6:].split(",")[0].partition("-")
        try:
            ini = int(a) if a else max(0, total - int(b))
            fin = min(int(b), total - 1) if (a and b) else total - 1
        except ValueError:
            return self.send_error(416)
        if ini >= total or ini > fin:
            self.send_response(416); self.send_header("Content-Range", f"bytes */{total}"); self.end_headers(); return
        self.send_response(206)
        self.send_header("Content-Type", "video/mp4")
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Range", f"bytes {ini}-{fin}/{total}")
        self.send_header("Content-Length", str(fin - ini + 1))
        self.end_headers()
        with ruta.open("rb") as fh:
            fh.seek(ini); falta = fin - ini + 1
            while falta > 0:
                trozo = fh.read(min(1 << 16, falta))
                if not trozo:
                    break
                try:
                    self.wfile.write(trozo)
                except (BrokenPipeError, ConnectionResetError):
                    return
                falta -= len(trozo)

    def do_PUT(self):
        if self.path.split("?")[0] != "/api/notas":
            return self._json(404, {"error": "no existe"})
        n = int(self.headers.get("Content-Length") or 0)
        if n <= 0 or n > MAX:
            return self._json(413, {"error": "tamaño inválido"})
        try:
            notas = json.loads(self.rfile.read(n).decode("utf-8"))
            if not isinstance(notas, list) or not all(isinstance(x, dict) and set(x) <= CAMPOS for x in notas):
                raise ValueError("formato")
        except (ValueError, UnicodeDecodeError):
            return self._json(400, {"error": "JSON inválido"})
        NOTAS.parent.mkdir(exist_ok=True)
        if NOTAS.exists():
            NOTAS.with_suffix(".json.bak").write_text(NOTAS.read_text(encoding="utf-8"), encoding="utf-8")
        tmp = NOTAS.with_suffix(".tmp")
        tmp.write_text(json.dumps(notas, ensure_ascii=False, indent=2), encoding="utf-8")
        os.replace(tmp, NOTAS)
        return self._json(200, {"ok": True, "n": len(notas)})

    def log_message(self, fmt, *args):
        if "/api/" in str(args[0] if args else ""):
            super().log_message(fmt, *args)


if __name__ == "__main__":
    puerto = int(sys.argv[1]) if len(sys.argv) > 1 else 8788
    ThreadingHTTPServer(("127.0.0.1", puerto), Manejador).serve_forever()
