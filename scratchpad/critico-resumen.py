import json,sys,collections
d=json.load(open(sys.argv[1]))
HZ='^PKOWGJYITFE'
tot=collections.Counter(); 
for r in d:
    if isinstance(r,dict) and 'k' in r:
        en=collections.Counter(r['enem']); 
        haz={k:v for k,v in r['tiles'].items() if k in '^PKOWGJYITF'}
        for e in r['enem']: tot[e]+=1
        print(f"{r['k']:13} {r['nombre'][:26]:26} {r['nc']}x{r['nr']} {r['tema']:8} mus={r['musica']:18} sec={int(r['secreta'])} osc={int(r['oscuro'])} enem={dict(en)} dup={len(r['dups'])} haz={haz} o={ {k:v for k,v in r['objs'].items() if not k.startswith('enemigo')} } jefe={r['jefe']} bot={r['bot']['hp']}/{r['bot']['avance']}")
print('ENEMIGOS',dict(tot))
print('salas',len(d),'sin enemigos',sum(1 for r in d if not r['enem']),'dups',sum(len(r['dups']) for r in d))
