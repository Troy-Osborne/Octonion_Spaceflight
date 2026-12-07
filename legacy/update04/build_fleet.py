"""Offline asset importer. Requires NumPy only when rebuilding, not when playing."""
import numpy as np, zipfile, io, json, base64, sys, pathlib
from collections import OrderedDict

def parse(obj,mtl):
    mats={}; name='default'; vs=[]; fs=[]; ids=[]
    for l in mtl.splitlines():
        p=l.split()
        if not p:continue
        if p[0]=='newmtl':name=p[1]
        elif p[0]=='Kd':mats[name]=list(map(float,p[1:4]))
    names=list(mats) or ['default']; colors=np.array([mats.get(n,[.65,.7,.75]) for n in names]); mid=0
    for l in obj.splitlines():
        p=l.split()
        if not p:continue
        if p[0]=='v':vs.append(list(map(float,p[1:4])))
        elif p[0]=='usemtl':mid=names.index(p[1]) if p[1] in names else 0
        elif p[0]=='f':
            ix=[int(x.split('/')[0]) for x in p[1:]];ix=[i-1 if i>0 else len(vs)+i for i in ix]
            for j in range(1,len(ix)-1):fs.append([ix[0],ix[j],ix[j+1]]);ids.append(mid)
    v=np.array(vs); center=(v.max(0)+v.min(0))/2; scale=(v.max(0)-v.min(0)).max()/2
    return (v-center)/scale,np.array(fs),np.array(ids),colors,center,scale

def simplify(v,f,m,grid):
    if grid is None:return v,f,m
    keys=np.floor((v+1)*grid/2).astype(int)
    _,inv=np.unique(keys,axis=0,return_inverse=True); counts=np.bincount(inv); sums=np.zeros((len(counts),3));np.add.at(sums,inv,v); vv=sums/counts[:,None]; ff=inv[f];keep=(ff[:,0]!=ff[:,1])&(ff[:,1]!=ff[:,2])&(ff[:,0]!=ff[:,2]);ff=ff[keep];mm=m[keep]; _,idx=np.unique(np.column_stack([np.sort(ff,axis=1),mm]),axis=0,return_index=True);return vv,ff[idx],mm[idx]

def pack(v,f,m,colors):
    t=v[f]; n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); d=np.linalg.norm(n,axis=1); keep=d>1e-9;t=t[keep];n=n[keep]/d[keep,None];m=m[keep]
    dt=np.dtype([('p','<i2',(3,)),('n','i1',(3,)),('c','u1',(3,))]); out=np.empty(len(t)*3,dtype=dt);out['p']=np.rint(np.clip(t.reshape(-1,3),-1,1)*32767).astype('i2');out['n']=np.repeat(np.rint(n*127).astype('i1'),3,axis=0);out['c']=np.repeat(np.rint(np.clip(colors[m],0,1)*255).astype('u1'),3,axis=0)
    return {'triangles':len(t),'data':base64.b64encode(out.tobytes()).decode()}

def build(archive,dest):
    z=zipfile.ZipFile(archive);nested=zipfile.ZipFile(io.BytesIO(z.read('ShipForge/ship_forge_fleet.zip'))); entries=[]
    for p in ['courtyard','carousel','outrigger','double-helix']:entries.append((z,f'ShipForge/examples/marrow_fathom_{p}_4x/',p,'Marrow Fathom / '+p.title()))
    for p in ['ember_canticle','corvid_s_tithe']:entries.append((nested,f'ships_out/{p}/',p,None))
    models={}; report=[]
    for arc,p,id,title in entries:
        v,f,m,c,center,scale=parse(arc.read(p+'ship.obj').decode(),arc.read(p+'ship.mtl').decode()); meta=json.loads(arc.read(p+'ship.json')); spec=meta.get('source_spec',meta); graph=meta.get('graph',{}); stations=[{'id':k,'p':((np.array(a)-center)/scale).tolist()} for k,a in graph.get('stations',{}).items()]; levels=[pack(*simplify(v,f,m,g),c) for g in (10,26,None)]; assert all(x['triangles']>0 for x in levels) and levels[0]['triangles']<=levels[1]['triangles']<=levels[2]['triangles']; models[id]={'name':title or spec['name'],'registry':spec.get('registry',''),'role':spec.get('role',''),'stations':stations,'members':graph.get('members',[]),'source_spec':spec,'levels':levels}; report.append({'id':id,'name':models[id]['name'],'triangles':[l['triangles'] for l in levels],'source':p,'stations':len(stations)}); print(report[-1])
    pathlib.Path(dest,'fleet.js').write_text('globalThis.SHIP_FLEET='+json.dumps(models,separators=(',',':'))+';\n');pathlib.Path(dest,'fleet_manifest.json').write_text(json.dumps(report,indent=2))
if __name__=='__main__':build(sys.argv[1],sys.argv[2])
