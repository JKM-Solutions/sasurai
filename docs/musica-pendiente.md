# Música pendiente — Muralla, Santuario y Forja (tanda 2, 2026-12-13)

**Estado:** no se generó. El ComfyUI del .22 (`192.168.2.22`, túnel `127.0.0.1:8188`) no respondió: `ping` da 100 % de pérdida y
`ssh` devuelve «No route to host»; el túnel local tampoco está levantado. No es un tema de qwen ocupando la GPU: el equipo no está alcanzable.
Siguen sonando las tomas anteriores (`castillo`, `templo`, `minas` en `audio/musica/`).

**Ya dejado listo:** los prompts de `art-lab/workflows/musica.py` (`castillo`, `templo`, `minas`) se alinearon con
`docs/musica-por-zona.md` (horagai + taiko suave / gagaku con shō y hichiriki / yunque + fuelle + shakuhachi lejana).

**Para cerrarlo cuando el .22 esté arriba** (con el túnel al 8188):
```
python3 art-lab/workflows/musica.py castillo templo minas --tomas 3
python3 tools/escuchar.py          # elegir de oído en escuchar.html
python3 art-lab/workflows/musica.py --elegir castillo:N templo:N minas:N
```
Las tomas nuevas pisan `art-lab/outputs/musica/<pista>-0..2.mp3`; las viejas 0 y 1 quedan reemplazadas (están en git si hace falta volver).
