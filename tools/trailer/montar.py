"""Monta el tráiler: segmentos (tomas recortadas, placas negras, título), textos sobreimpresos y música."""
import json, subprocess, sys
from pathlib import Path

D = Path(__file__).parent
SEG = D / 'seg'; SEG.mkdir(exist_ok=True)
MUS = Path.home() / 'Proyectos/sasurai/audio/musica'
FPS = 30
import os
REUSAR = os.environ.get('REUSAR') == '1'

# (tipo, nombre, desde, hasta, sobre, fade_in, fade_out)
#   toma: cuadros [desde, hasta) de frames/<nombre>; placa: png negro (desde = segundos)
EDL = [
    ('placa', 'n1', 4.2),
    ('toma', '01-camino', 4, 192, None, .5, 0),
    ('placa', 'n2', 3.2),
    ('toma', '02-torii', 4, 150, None, .3, 0),
    ('toma', '03-cementerio', 4, 150, 's1', 0, .2),
    # --- entra la pista del Capitán
    ('toma', '04-calle', 4, 200, 's2', 0, 0),
    ('toma', '05-emboscada', 4, 300, 's3', 0, 0),
    ('toma', '06-kiai', 16, 100, None, 0, 0),
    ('toma', '07-cura', 6, 75, None, 0, 0),
    ('toma', '08-molino', 4, 70, None, 0, 0),
    ('toma', '09-campana', 28, 90, None, 0, 0),
    ('toma', '10-sargento', 112, 182, None, 0, 0),
    ('toma', '10-sargento', 292, 419, None, 0, 0),
    ('toma', '11-capitan', 100, 172, None, 0, 0),
    ('toma', '11-capitan', 260, 420, None, 0, .3),
    ('placa', 'n3', 3.6),
    ('toma', '12-bambu', 12, 78, 's4', .2, 0),
    ('toma', '13-arrozal', 12, 78, 's4b', 0, 0),
    ('toma', '15-muralla', 8, 46, None, 0, 0),
    ('toma', '16-cueva', 30, 90, None, 0, 0),
    ('toma', '18-forja', 10, 76, None, 0, 0),
    ('toma', '19-sumergida', 10, 76, None, 0, 0),
    ('toma', '20-santuario', 4, 70, None, 0, 0),
    ('toma', '21-torii', 4, 70, None, 0, 0),
    ('toma', '22-abismo', 20, 90, None, 0, 0),
    ('toma', '23-tengu', 100, 168, None, 0, 0),
    ('toma', '23-tengu', 255, 345, 's5', 0, 0),
    ('toma', '24-kitsune', 140, 200, None, 0, 0),
    ('toma', '24-kitsune', 262, 350, None, 0, 0),
    ('toma', '25-oni', 98, 160, None, 0, 0),
    ('toma', '25-oni', 245, 340, None, 0, .4),
    ('placa', 'n4', 3.8),
    # --- vuelve la pista del título
    ('toma', '26-montana', 30, 180, None, .5, .6),
    ('placa', 'titulo', 6.5),
]
CORTES = json.loads((D / 'cortes.json').read_text()) if (D / 'cortes.json').exists() else {}


def run(cmd):
    if REUSAR and str(cmd[-1]).startswith(str(SEG)) and Path(cmd[-1]).exists(): return
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: print(' '.join(map(str, cmd))[:400]); print(r.stderr[-1500:]); sys.exit(1)


def fades(dur, fi, fo, alpha=False):
    a = ':alpha=1' if alpha else ''
    f = []
    if fi: f.append(f'fade=in:st=0:d={fi:.3f}{a}')
    if fo: f.append(f'fade=out:st={dur - fo:.3f}:d={fo:.3f}{a}')
    return f


segs, t, marcas = [], 0.0, {}
for i, e in enumerate(EDL):
    out = SEG / f'{i:02d}.mp4'
    if e[0] == 'placa':
        _, n, dur = e
        vf = ','.join(['format=yuv420p'] + fades(dur, .6, .6))
        run(['ffmpeg', '-y', '-loop', '1', '-framerate', str(FPS), '-i', D / 'placas' / f'{n}.png', '-t', str(dur), '-vf', vf,
             '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p', out])
    else:
        _, n, a, b, sobre, fi, fo = e
        a = CORTES.get(a, a) if isinstance(a, str) else a; b = CORTES.get(b, b) if isinstance(b, str) else b
        dur = (b - a) / FPS
        inp = ['-framerate', str(FPS), '-start_number', str(a), '-i', str(D / 'frames' / n / 'f_%05d.jpg')]
        vf = ','.join(fades(dur, fi, fo)) or 'null'
        if sobre:
            png = D / 'placas' / f'{sobre.rstrip("b")}.png'
            st_in, st_out = (.35, dur - .9) if not sobre.endswith('b') else (0, dur - .7)
            of = ','.join(['format=rgba'] + ([f'fade=in:st={st_in}:d=0.5:alpha=1'] if not sobre.endswith('b') else []) + [f'fade=out:st={st_out:.3f}:d=0.6:alpha=1'])
            fc = f'[0:v]{vf}[v];[1:v]{of}[o];[v][o]overlay=0:0:shortest=1,format=yuv420p[out]'
            run(['ffmpeg', '-y', *inp, '-loop', '1', '-framerate', str(FPS), '-i', png, '-frames:v', str(b - a), '-filter_complex', fc, '-map', '[out]',
                 '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p', out])
        else:
            run(['ffmpeg', '-y', *inp, '-frames:v', str(b - a), '-vf', vf + ',format=yuv420p', '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', out])
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout)
    marcas[f'{i:02d}-{e[1]}'] = round(t, 2); t += dur
    segs.append(out)
    print(f'{i:02d} {e[1]:14} {dur:5.2f}s  → {t:6.2f}s', flush=True)

(D / 'lista.txt').write_text(''.join(f"file '{s}'\n" for s in segs))
run(['ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', D / 'lista.txt', '-c', 'copy', D / 'video.mp4'])

# música: título (apertura) → Capitán (desde la calle) → título (desde la última placa)
total = t
t1 = marcas[[k for k in marcas if k.endswith('04-calle')][0]]
t2 = marcas[[k for k in marcas if k.endswith('-n4')][0]]
fc = (f"[0:a]atrim=0:{t1 + 1.2},asetpts=PTS-STARTPTS,afade=in:st=0:d=1.5,afade=out:st={t1 - .3}:d=1.5[a];"
      f"[1:a]atrim=0:{t2 - t1 + 1.5},asetpts=PTS-STARTPTS,afade=in:st=0:d=0.15,afade=out:st={t2 - t1 - .2}:d=1.7,adelay={int(t1 * 1000)}|{int(t1 * 1000)}[b];"
      f"[2:a]atrim=30:{30 + total - t2 + .5},asetpts=PTS-STARTPTS,afade=in:st=0:d=1.2,afade=out:st={total - t2 - 3}:d=3,adelay={int((t2 - .4) * 1000)}|{int((t2 - .4) * 1000)}[c];"
      f"[a][b][c]amix=inputs=3:normalize=0:duration=longest,atrim=0:{total},loudnorm=I=-14:TP=-1.5:LRA=11[m]")
run(['ffmpeg', '-y', '-i', MUS / 'titulo.mp3', '-i', MUS / 'capitan.mp3', '-i', MUS / 'titulo.mp3', '-filter_complex', fc, '-map', '[m]',
     '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', D / 'musica.m4a'])
run(['ffmpeg', '-y', '-i', D / 'video.mp4', '-i', D / 'musica.m4a', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'copy', '-shortest',
     '-movflags', '+faststart', D / 'sasurai-trailer.mp4'])
print('total', round(total, 1), 's', marcas)
