import json, sys, os, base64, urllib.parse
def load(n):
    t=open(n+'.json').read(); d=json.loads(t)
    return json.loads(d) if isinstance(d,str) else d
def tok(a):
    if a is None: return 'z'
    if isinstance(a,bool): return 'b'+('1' if a else '0')
    if isinstance(a,(int,float)): return 'n'+repr(float(a))
    if isinstance(a,str): return 's'+urllib.parse.quote(a,safe='')
    if isinstance(a,dict):
        if 'g' in a: return 'g%d'%a['g']
        if 's' in a: return 'i%d'%a['s']
        return 'z'
    return 'z'
for n in sys.argv[1:]:
    d=load(n); out=n+'_dir'; os.makedirs(out,exist_ok=True)
    L=['H %d'%d['main']]
    for k,(w,h) in d['ctxs'].items(): L.append('C %s %d %d'%(k,w,h))
    for k,s in d['srcs'].items():
        if k in d['ctxs']: continue
        open('%s/s%s.png'%(out,k),'wb').write(base64.b64decode(s['png'])); L.append('S %s %d %d'%(k,s['w'],s['h']))
    for o in d['ops']:
        op=o['op']
        if op=='createLinearGradient' or op=='createRadialGradient':
            L.append('G %d %s %s'%(o['r'],'L' if op[6]=='L' else 'R',' '.join(tok(x) for x in o['a'])))
        elif op=='gstop': L.append('GS '+' '.join(tok(x) for x in o['a']))
        elif op in ('createPattern','getImageData','putImageData','createImageData','measureText','isPointInPath','getTransform','createConicGradient'): continue
        else: L.append('O %d %s %s'%(o['c'],op,' '.join(tok(x) for x in o['a'])))
    open(out+'/trace.txt','w').write('\n'.join(L)+'\n')
    print(n,len(L),'líneas')
