import json,sys,collections,glob
for f in sorted(glob.glob(sys.argv[1]+'/m-*.json')):
    d=[r for r in json.load(open(f)) if isinstance(r,dict) and 'k' in r]
    en=collections.Counter(); haz=collections.Counter(); ob=collections.Counter(); dups=[]; sin=[]; musica=collections.Counter(); osc=0
    for r in d:
        for e in r['enem']: en[e]+=1
        for k,v in r['tiles'].items():
            if k not in '#.': haz[k]+=v
        for k,v in r['objs'].items():
            if not k.startswith('enemigo'): ob[k.split(':')[0]]+=v
        dups+= [r['k']+':'+x for x in r['dups']]
        if not r['enem']: sin.append(r['k'])
        musica[r['musica']]+=1; osc+=r['oscuro']
    print('##',f.split('/m-')[1][:-5],len(d),'salas | enem',sum(en.values()),dict(en))
    print('  haz',dict(haz),'| obj',dict(ob),'| sin enem',sin,'| dups',dups,'| mus',dict(musica),'| oscuras',osc,'| sec',sum(r['secreta'] for r in d))
