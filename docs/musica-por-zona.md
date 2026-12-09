# Sasurai — Música por zona (F3, paletas y prompts para ACE-Step)

> Guía de autoraje para la fase F3 del plan. Una paleta instrumental por zona y tres prompts por
> paleta (base de exploración, capa de combate, pista de jefe con leitmotiv). La idea es que una
> zona se reconozca con los ojos cerrados: cambia **qué** instrumentos suenan, **cómo** entran y
> **cuánto silencio** queda entre notas.
>
> Los prompts se corren contra el ComfyUI de `192.168.2.22` (ver `art-lab/workflows/musica.py`)
> y después se eligen las tomas con `musica.py --elegir`. El motor de camas (`07b-ambiente-musica.js`)
> ya hace el ducking en combate y la bajada del filtro en pausa; lo que falta es generar y pegar.
>
> Reglas comunes:
> - Tempo 50-90 bpm en exploración, 90-120 en combate, 60-140 en jefes.
> - **No Western melody**: minor pentatonic / in-scale japonés (hirajōshi, kumoi, iwato).
> - Siempre dejar silencios de 2-4 compases en la exploración. Los silencios son instrumento.
> - Los prompts incluyen SIEMPRE: `traditional Japanese, no drums until specified, no synth pads, low reverb` para evitar que ACE-Step se vaya a lo-fi beats o anime pop.
> - Duración: 110 s en loop para exploración, 70 s en combate, 90-120 s en jefe.

## Camino del exilio — paleta «shakuhachi solo + viento»
Instrumento firma: **shakuhachi** solo, con samples largos de viento de montaña. Ninguna percusión.

- **Base**: `solo shakuhachi, slow breathy phrases, long silences, distant wind, in iwato scale, 55 bpm, no percussion, no reverb layers, traditional Japanese, melancholic, loop`
- **Combate**: *no se usa*. El Camino es prólogo; si pelean los ashigaru, suena el combate de la Aldea con la shakuhachi bajada −6 dB.
- **Jefe**: *no hay jefe en el Camino*.

## Aldea quemada — paleta «taiko lento + koto roto + brasas»
Firma: koto con cuerdas desafinadas, brasa crepitante de fondo, taiko que entra en combate.

- **Base**: `detuned koto, slow arpeggios in hirajōshi, distant crackling embers, broken temple bell, 60 bpm, no drums, traditional Japanese, melancholic, intimate, loop`
- **Combate**: `taiko low drums + broken koto arpeggios, urgent in iwato scale, 100 bpm, deep thuds, no synth, traditional Japanese, dramatic`
- **Jefe (Capitán)**: `war taiko + shakuhachi scream + solo koto + distant bell, iwato scale, 92 bpm, building tension, sudden silences, traditional Japanese, boss encounter`

## Bosque de bambú — paleta «flauta de bambú + maderas»
Firma: shakuhachi, hichiriki y madera que crepita.

- **Base**: `bamboo shakuhachi + hichiriki slow melody, wood clacks (hyoshigi), wind in bamboo, in kumoi scale, 65 bpm, no percussion, traditional Japanese, pastoral, loop`
- **Combate**: `hichiriki + taiko + sudden shakuhachi stabs, 110 bpm, bamboo woodblocks, iwato scale, traditional Japanese, intense`
- **Jefe (Gran tanuki / Tetsu2)**: `koto + shamisen + taiko + bamboo flute battle, 100 bpm, call and response between instruments, in-scale Japanese, boss duel`

## Cuevas del pozo — paleta «drone grave + goteo + biwa»
Firma: biwa rasgueada, drones graves (koto bajo), gotas que caen.

- **Base**: `bass koto drone, sparse biwa plucks, water drips, deep cave ambience, 50 bpm, hirajōshi scale, no drums, traditional Japanese, oppressive, loop`
- **Combate**: `biwa + taiko + low koto ostinato, 95 bpm, cave reverb, iwato scale, traditional Japanese, claustrophobic`
- **Jefe (Madre de los onibi)**: `choir of female voices (traditional Japanese) + biwa + tsuzumi drums + hichiriki wails, 85 bpm, haunting lullaby turning violent, hirajōshi scale, boss`

## Arrozales anegados — paleta «koto arpegiado + ranas»
Firma: koto con arpegios lentos, ranas, agua chapoteando.

- **Base**: `slow koto arpeggios in kumoi scale, distant frogs, dripping water, 58 bpm, no drums, traditional Japanese, humid, loop`
- **Combate**: `koto arpeggios + taiko + shakuhachi melody, 105 bpm, water splashes, iwato scale, traditional Japanese, tense`
- **Jefe (Kappa del dique)**: `koto + taiko + biwa + tsuzumi + frog chorus, 95 bpm, water sloshes rhythmic, hirajōshi scale, boss ceremony`

## Ciudad del castillo — paleta «shamisen + tambores de fiesta»
Firma: shamisen, cantares cortos de festival, tambores de festa interrumpidos.

- **Base**: `shamisen + distant festival chant + tsuzumi drums (soft), 70 bpm, in iwato scale, traditional Japanese, uneasy festival, loop`
- **Combate**: `shamisen stabs + taiko + ōdaiko big drum + hichiriki, 115 bpm, iwato scale, traditional Japanese, chase through streets`
- **Jefe (Hermanos ninja)**: `shamisen duel + two taiko drums in call-response + silence breaks, 100 bpm, iwato scale, two performers call each other, boss duet`

## Muralla y torre — paleta «tambores de guerra + cuernos»
Firma: ōdaiko y horagai (caracola), cuernos lejanos.

- **Base**: `distant horagai conch + marching taiko (soft) + wind over stone, 60 bpm, iwato scale, no melody yet, traditional Japanese, military, loop`
- **Combate**: `horagai calls + ōdaiko + taiko + shamisen tension, 110 bpm, iwato, traditional Japanese, siege-like, dramatic`
- **Jefe (Capitán de los arcabuces / Halconero)**: `ōdaiko + horagai + rapid shamisen + distant arquebus crackle, 105 bpm, iwato, no reverb, boss siege`

## Paso nevado — paleta «coro + silencio + viento»
Firma: coro femenino muy lejano, silencios largos, viento polar.

- **Base**: `distant female choir (wordless) + arctic wind + rare bamboo flute, 45 bpm, kumoi scale, no drums, traditional Japanese, desolate, loop`
- **Combate**: `female choir + taiko + shakuhachi urgent, 100 bpm, iwato, traditional Japanese, blizzard, dramatic`
- **Jefe (Yuki-onna)**: `female choir (solo voice becoming multiple) + biwa + tsuzumi + icy glass hits, 70 bpm, hirajōshi scale, slow dangerous build, boss`
- **Jefe (Gran tengu)**: `shakuhachi lead + taiko + horagai + wind gusts, 110 bpm, iwato, boss aerial`

## Santuario del maestro — paleta «gagaku (sho, hichiriki)»
Firma: música de corte imperial (gagaku). Shō (órgano de boca), hichiriki, ryūteki.

- **Base**: `gagaku ensemble: shō cluster chords, hichiriki melody, ryūteki, taiko soft, 50 bpm, in gagaku scale, traditional Japanese imperial court, ritual, loop`
- **Combate**: `gagaku intensified: shō + hichiriki + full taiko + kakko drums, 90 bpm, in gagaku, traditional Japanese, ceremonial tension`
- **Jefe (Maestro)**: `gagaku ensemble + solo shakuhachi lament on top, 70 bpm, in gagaku, slow mournful, father-son duel, boss ritual`

## Mil torii — paleta «percusión mínima, tensión»
Firma: casi silencio. Percusión al mínimo. Un wood clap aislado por compás.

- **Base**: `near silence, occasional wood clap (hyoshigi), distant bell, wind through wooden gates, 40 bpm, no melody, traditional Japanese, zen tension, loop`
- **Combate**: *no debería haber combate aquí; es puzzle de precisión*.
- **Jefe (Kitsune)**: `solo shamisen trill + silence + taiko hits + choir whisper, 80 bpm, kumoi, traditional Japanese, playful dangerous, boss encounter`

## Forja de Kanemori — paleta «yunque + taiko industrial»
Firma: martillos sobre yunque, fuelle, shakuhachi distorsionada por el calor.

- **Base**: `anvil hammer rhythm + bellows (fuigo) + distant shakuhachi, 65 bpm, iwato, no synth, traditional Japanese, forge, loop`
- **Combate**: `anvil + taiko + hichiriki + crackling fire, 115 bpm, iwato, traditional Japanese, forge battle`
- **Jefe (Oni de la fragua)**: `anvil as percussion + ōdaiko + horagai + choir shout + shakuhachi scream, 105 bpm, hirajōshi, traditional Japanese, fiery boss`

## Aldea sumergida — paleta «drones submarinos + vidrio»
Firma: todo filtrado (lowpass 1200 Hz), drones de koto, campanitas de vidrio.

- **Base**: `underwater low koto drones, glass bell tinkles, muffled female voice, 42 bpm, hirajōshi lowpass filtered, no drums, traditional Japanese, drowning, loop`
- **Combate**: `underwater filtered taiko + biwa + glass bells + bubble textures, 95 bpm, iwato, traditional Japanese, aquatic combat`
- **Jefe (Umibōzu)**: `deep throat singing (bass drone) + biwa + slow taiko + glass shards + female choir filtered, 65 bpm, hirajōshi, slow massive boss`

## Del otro lado — paleta «silencio + fragmentos»
Firma: silencio con fragmentos de todas las paletas anteriores apareciendo y desapareciendo.

- **Base**: `near silence with 1-second glimpses of koto/shamisen/shakuhachi/choir fading in and out, 40 bpm, out of scale, traditional Japanese, memory fragments, loop`
- **Combate**: *no se usa*.
- **Jefe (Sellado / Nada)**: `silence + sudden ōdaiko hits + scream fragments (shakuhachi) + biwa one-note + choir whisper + heartbeat, 60 bpm, no scale, traditional Japanese, final boss, void`

## Arena de los kenshi — paleta «taiko de dojo»
Firma: taiko al centro, hyoshigi (bloques de madera) marcando el inicio de cada ronda.

- **Base**: `hyoshigi wood clap + distant taiko + crowd murmur, 70 bpm, iwato, traditional Japanese, dojo lobby, loop`
- **Combate (ronda)**: `full taiko ensemble + shamisen + hyoshigi, 120 bpm, iwato, traditional Japanese, dojo bout`
- **Jefe (Panteón, final de ronda)**: `full taiko + shamisen + hichiriki + choir shout + kiai, 130 bpm, iwato, traditional Japanese, duel climax`

## Camas de ambiente (independientes de combate)
Están en `07b-ambiente-musica.js`. Lo que SIGUE sonando mientras tocan las pistas de arriba:

| Terreno            | Cama                                            | Volumen base |
|--------------------|-------------------------------------------------|--------------|
| viento fuerte      | shepardtone bajo + ruido blanco filtrado        | -14 dB       |
| hielo              | crujidos aleatorios                             | -22 dB       |
| agua profunda      | sloshing + filtered noise                       | -18 dB       |
| brasas             | chispeo aleatorio                               | -20 dB       |
| cueva              | goteo cada 3-6 s                                | -24 dB       |
| ventisca           | viento + nieve siseando                         | -16 dB       |
| calor (Forja)      | fuelle + fuego seco                             | -18 dB       |

El ambiente baja -6 dB cuando entra combate. Los leitmotiv de jefe se recomponen armonizando el
tema de zona (misma escala, mismo instrumento firma + segundo instrumento invasor).

## Pipeline de generación (resumen)
```
# en mleis, con túnel al ComfyUI del .22
python3 art-lab/workflows/musica.py --zona paso --rol base --prompt "..." --dur 110 --n 3
# escuchar: tools/escuchar.py o directo en el visor
python3 tools/escuchar.py --dir musica/paso
# elegir toma final y mezclar en audio/musica/<slug>.mp3
python3 art-lab/workflows/musica.py --elegir musica/paso/toma-02.wav --out audio/musica/paso-exploracion.mp3
```

## Checklist por zona
Marco una zona como «música lista» cuando tiene: exploración + combate + jefe(s) mezclados a -14 dB
LUFS, con ducking funcionando y aviso de no colisionar con el habla (filtro de banda 300-3000 Hz
bajando −10 dB cuando hay caja de diálogo).

| Zona | Base | Combate | Jefe | Mezclada | Notas |
|---|---|---|---|---|---|
| Camino | pendiente | — | — | pendiente | prólogo |
| Aldea | pendiente | pendiente | pendiente | pendiente | — |
| Bosque | pendiente | pendiente | pendiente | pendiente | — |
| Cuevas | pendiente | pendiente | pendiente | pendiente | — |
| Arrozales | pendiente | pendiente | pendiente | pendiente | — |
| Ciudad | pendiente | pendiente | pendiente | pendiente | — |
| Muralla | pendiente | pendiente | pendiente | pendiente | — |
| Paso | parcial | pendiente | pendiente | pendiente | el prompt nuevo de coro+vidrio ya está en musica.py |
| Santuario | pendiente | pendiente | pendiente | pendiente | — |
| Mil torii | pendiente | — | pendiente | pendiente | — |
| Forja | pendiente | pendiente | pendiente | pendiente | — |
| Sumergida | pendiente | pendiente | pendiente | pendiente | — |
| Otro lado | pendiente | — | pendiente | pendiente | — |
| Arena | pendiente | pendiente | pendiente | pendiente | — |
