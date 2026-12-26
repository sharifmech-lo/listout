import json,math,random,os
SD=int(os.environ.get('SD','0')); PH=os.environ.get('PH'); OUT=os.environ.get('OUT','.'); os.makedirs(OUT,exist_ok=True); os.chdir(OUT)
from PIL import Image,ImageDraw,ImageFont
import numpy as np,cv2
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
NM=dict(bed='BED ROOM',liv='LIVING',din='DINING',kit='KITCHEN',bath='TOILET',toil='COMMON TOILET',sit='SIT OUT',wa='WORK AREA',store='STORE',balc='BALCONY',stair='STAIRCASE',prayer='POOJA',office='STUDY',**{'pass':'PASSAGE'},dress='DRESS',porch='CAR PORCH',court='COURTYARD',ver='VERANDAH')
C=lambda *a:('C',a)   # columns, left to right
R=lambda *a:('R',a)   # rows, top to bottom
# (size ft, child); '' = outside the house
P=[
('KL-1','Kerala','2BHK single storey','solid','m',R((8,C((6,'bath'),(5,'toil'),(12,'kit'),(9,'wa'))),(12,C((11,'bed'),(12,'din'),(9,'store'))),(12,C((11,'sit'),(12,'liv'),(9,'bed'))))),
('KL-2','Kerala','Nalukettu with courtyard','solid','ft',R((12,C((12,'bed'),(7,'bath'),(14,'kit'),(12,'wa'))),(12,C((12,'din'),(8,'pass'),(13,'court'),(12,'bed'))),(12,C((12,'office'),(8,'prayer'),(13,'liv'),(12,'bed'))),(6,C((12,''),(21,'ver'),(12,''))))),
('KL-3','Kerala','3BHK L shape with porch','double','m',R((11,C((12,'bed'),(6,'bath'),(12,'kit'),(8,'wa'))),(13,C((12,'bed'),(6,'pass'),(12,'din'),(8,'store'))),(12,C((12,'bed'),(6,'bath'),(12,'liv'),(8,''))),(7,C((18,''),(12,'sit'),(8,''))))),
('KL-4','Kerala','First floor with balcony','solid','ft',R((12,C((13,'bed'),(7,'bath'),(13,'bed'))),(10,C((13,'office'),(7,'stair'),(13,'bath'))),(12,C((13,'bed'),(20,'liv'))),(5,C((13,''),(20,'balc'))))),
('TN-1','Tamil Nadu','30 x 40 with pooja and portico','hatch','ft',R((10,C((10,'kit'),(8,'store'),(12,'wa'))),(14,C((10,'din'),(8,'prayer'),(12,'bed'))),(10,C((18,'liv'),(5,'bath'),(7,'dress'))),(6,C((18,'porch'),(12,''))))),
('TN-2','Tamil Nadu','Narrow row house 16 x 50','solid','m',R((6,C((8,'toil'),(8,'wa'))),(10,'kit'),(12,'bed'),(10,C((10,'din'),(6,'prayer'))),(8,'liv'),(4,'ver'))),
('KA-1','Karnataka','30 x 40 site','double','ft',R((11,C((11,'bed'),(6,'bath'),(13,'kit'))),(13,C((11,'bed'),(6,'toil'),(13,'din'))),(11,C((8,'stair'),(22,'liv'))),(5,C((8,''),(22,'sit'))))),
('AP-1','Andhra Pradesh','3BHK east facing','solid','ft',R((12,C((13,'bed'),(6,'bath'),(9,'store'),(12,'kit'))),(14,C((13,'bed'),(15,'liv'),(12,'din'))),(12,C((13,'bed'),(6,'bath'),(9,'prayer'),(12,'sit'))))),
('TS-1','Telangana','2BHK flat','thin','m',R((10,C((12,'kit'),(5,'bath'),(12,'bed'))),(14,C((17,'liv'),(12,'bed'))),(4,C((17,'balc'),(12,''))))),
('DL-1','Delhi','Builder floor 22 x 50','hatch','ft',R((12,C((13,'bed'),(9,'balc'))),(6,C((8,'bath'),(6,'toil'),(8,'dress'))),(12,C((13,'liv'),(9,'kit'))),(12,C((13,'din'),(9,'stair'))),(8,C((22,'bed'),)))),
('PB-1','Punjab','Kothi with verandah','solid','ft',R((8,C((40,'ver'),)),(14,C((14,'bed'),(12,'liv'),(14,'bed'))),(7,C((7,'bath'),(7,'dress'),(12,'pass'),(7,'store'),(7,'bath'))),(13,C((14,'bed'),(12,'din'),(14,'kit'))))),
('RJ-1','Rajasthan','House around a chowk','solid','m',R((12,C((12,'bed'),(14,'kit'),(12,'store'))),(14,C((12,'bed'),(14,'court'),(12,'bed'))),(12,C((12,'office'),(14,'liv'),(12,'toil'))))),
('UP-1','Uttar Pradesh','25 x 40 plot','blue','ft',R((9,C((10,'kit'),(6,'toil'),(9,'store'))),(11,C((13,'bed'),(12,'din'))),(12,C((13,'bed'),(12,'liv'))),(6,C((13,''),(12,'porch'))))),
('BR-1','Bihar','2BHK village house','sketch','ft',R((10,C((10,'kit'),(10,'store'),(12,'bed'))),(12,C((20,'court'),(12,'bed'))),(10,C((20,'ver'),(12,'liv'))))),
]
def leaves(n,x,y,w,h):
    if isinstance(n,str):
        if n: yield [x,y,x+w,y+h,n]
        return
    k,ch=n; tot=sum(c[0] for c in ch); full=w if k=='C' else h; assert abs(tot-full)<1e-6,(n,tot,full); o=0
    for s,c in ch:
        yield from (leaves(c,x+o,y,s,h) if k=='C' else leaves(c,x,y+o,w,s)); o+=s
def size(n):
    k,ch=n; tot=sum(c[0] for c in ch); o=[size(c[1])[1 if k=='C' else 0] for c in ch if not isinstance(c[1],str)]
    if k=='C': return (tot,max(o) if o else 0)
    return (max(o),tot)
def segs(rm):
    """unit edges -> wall lines with the rooms on both sides"""
    E={}
    for i,(a,b,c,d,_) in enumerate(rm):
        for x in range(int(a),int(c)): E.setdefault(('h',b,x),[]).append(i); E.setdefault(('h',d,x),[]).append(i)
        for y in range(int(b),int(d)): E.setdefault(('v',a,y),[]).append(i); E.setdefault(('v',c,y),[]).append(i)
    return E
def runs(ks):
    out=[]
    for k,c,p in sorted(ks):
        if out and out[-1][0]==k and out[-1][1]==c and out[-1][3]==p: out[-1][3]=p+1
        else: out.append([k,c,p,p+1])
    return out
HUB=['liv','din','pass','court','ver','sit']
def openings(rm,E,rnd):
    sh={}
    for k,v in E.items():
        if len(v)==2: sh.setdefault(tuple(sorted(v)),[]).append(k)
    done={next(i for i,r in enumerate(rm) if r[4]=='liv')}; D=[]
    def cost(a,b):
        ta,tb=rm[a][4],rm[b][4]
        if ta in('bath','dress'): return 0 if tb=='bed' else 1 if tb in('dress','pass') else 3 if tb in HUB else 9
        if tb in HUB: return HUB.index(tb)*.1
        return 2 if tb=='kit' else 5 if tb=='bed' else 8
    while len(done)<len(rm):
        best=None
        for (a,b),ks in sh.items():
            for x,y in((a,b),(b,a)):
                if x not in done and y in done:
                    r=max(runs(ks),key=lambda r:r[3]-r[2])
                    if r[3]-r[2]>=4:
                        c=cost(x,y)
                        if best is None or c<best[0]: best=(c,x,y,r)
        if not best: break
        _,x,y,r=best; w=2.5 if rm[x][4] in('bath','toil') else 3; L=r[3]-r[2]; s=r[2]+(1 if rnd.random()<.6 else L-1-w); D.append([r[0],r[1],s,s+w,0,'d']); done.add(x)
    ex={}
    for k,v in E.items():
        if len(v)==1: ex.setdefault(v[0],[]).append(k)
    ent=next((i for t in('sit','ver','porch','balc','liv') for i,r in enumerate(rm) if r[4]==t and i in ex),0)
    r=max(runs(ex[ent]),key=lambda r:(r[3]-r[2],r[1])); m=(r[2]+r[3])/2; D.append([r[0],r[1],m-2,m+2,1,'d'])
    for i,rr in enumerate(rm):
        for r in sorted(runs(ex.get(i,[])),key=lambda r:r[2]-r[3])[:1 if rr[4] in('bath','toil','store','kit','prayer','stair') else 2]:
            w=2 if rr[4] in('bath','toil') else 4; L=r[3]-r[2]
            if L<w+2 or (i==ent): continue
            m=(r[2]+r[3])/2; D.append([r[0],r[1],m-w/2,m+w/2,1,'v' if w==2 else 'w'])
    return D
def ftin(v): f=int(v+1e-6); i=round((v-f)*12); return f"{f}'-{i}\""
def make(idx,p,ppf=22):
    pid,state,title,style,unit,tree=p; rnd=random.Random(idx+SD); W,H=size(tree); rm=list(leaves(tree,0,0,W,H)); E=segs(rm); op=openings(rm,E,rnd)
    mL,mT,mR,mB=7,8,5,9; iw,ih=int((W+mL+mR)*ppf),int((H+mT+mB)*ppf); S=2; im=Image.new('RGB',(iw*S,ih*S),'white'); d=ImageDraw.Draw(im); q=ppf*S
    X=lambda x:(x+mL)*q; Y=lambda y:(y+mT)*q; ink=(20,20,20); ft=lambda z:ImageFont.truetype(F,int(z*S))
    to,ti=(.75,.4) if style not in('thin','sketch') else (.35,.3)
    U=lambda v: f"{v*.3048:.2f}" if unit=='m' else ftin(v)
    wl=[]   # walls minus openings
    for r in runs(E):
        k,c,a,b=r; cuts=sorted([o for o in op if o[0]==k and o[1]==c and o[2]>=a-1e-6 and o[3]<=b+1e-6],key=lambda o:o[2]); 
        # split where outside/inside changes
        st=a; parts=[]
        for u in range(int(a),int(b)):
            e=len(E[(k,c,u)])==1
            if u==a: cur=e
            elif e!=cur: parts.append((st,u,cur)); st=u; cur=e
        parts.append((st,b,cur))
        for s,t,e in parts:
            pos=s
            for o in cuts:
                if o[2]>=s and o[3]<=t: wl.append((k,c,pos,o[2],e)); pos=o[3]
            wl.append((k,c,pos,t,e))
    def box(k,c,a,b,t,ends=True):
        g=t/2 if ends else 0
        return [X(a-g),Y(c-t/2),X(b+g),Y(c+t/2)] if k=='h' else [X(c-t/2),Y(a-g),X(c+t/2),Y(b+g)]
    V=lambda k,c,a: any(1 for kk in E if kk[0]!=k and abs(kk[1]-a)<1e-6 and kk[2]<=c<=kk[2]+1)
    B=[]
    for k,c,a,b,e in wl:
        if b-a<.05: continue
        t=to if e else ti; ga=t/2 if V(k,c,a) and a==int(a) else 0; gb=t/2 if V(k,c,b) and b==int(b) else 0
        B.append([X(a-ga),Y(c-t/2),X(b+gb),Y(c+t/2)] if k=='h' else [X(c-t/2),Y(a-ga),X(c+t/2),Y(b+gb)])
    lw=max(2,int(q*.05))
    if style in('double','hatch'):
        for b in B: d.rectangle([b[0]-lw/2,b[1]-lw/2,b[2]+lw/2,b[3]+lw/2],fill=ink)
        for b in B: d.rectangle([b[0]+lw/2,b[1]+lw/2,b[2]-lw/2,b[3]-lw/2],fill='white' if style=='double' else (150,150,150))
    else:
        for b in B: d.rectangle(b,fill=ink)
    for k,c,a,b,e,ty in op:
        t=to if e else ti; l=max(2,int(q*.03))
        if ty!='d':
            for f in(-.5,0,.5): d.line([X(a),Y(c+f*t),X(b),Y(c+f*t)] if k=='h' else [X(c+f*t),Y(a),X(c+f*t),Y(b)],fill=ink,width=l)
            for z in(a,b): d.line([X(z),Y(c-t/2),X(z),Y(c+t/2)] if k=='h' else [X(c-t/2),Y(z),X(c+t/2),Y(z)],fill=ink,width=l)
        else:
            w=b-a
            if k=='h': d.line([X(a),Y(c),X(a),Y(c-w)],fill=ink,width=l); d.arc([X(a-w),Y(c-w),X(a+w),Y(c+w)],270,360,fill=ink,width=l)
            else: d.line([X(c),Y(a),X(c+w),Y(a)],fill=ink,width=l); d.arc([X(c-w),Y(a-w),X(c+w),Y(a+w)],0,90,fill=ink,width=l)
    dimr=idx%3!=2
    for i,(a,b,c,e,t) in enumerate(rm):
        n=NM[t]; cx,cy=X((a+c)/2),Y((b+e)/2); z=min(13,(c-a)*q/S*.82/(len(n)*.66)); d.text((cx,cy),n,font=ft(z),fill=ink,anchor='mm')
        if dimr: d.text((cx,cy+z*S*1.3),(f"{(c-a)*.3048:.2f} x {(e-b)*.3048:.2f}" if unit=='m' else f"{int(c-a)}' x {int(e-b)}'"),font=ft(z*.85),fill=ink,anchor='mm')
        l=max(1,int(q*.02)); g=(90,90,90)
        if t=='stair':
            for y in np.arange(b+1,e-.6,.85): d.line([X(a+.8),Y(y),X(c-.8),Y(y)],fill=g,width=l)
        if t=='bed': d.rectangle([X(a+1),Y(b+1),X(a+5.5),Y(b+4)],outline=g,width=l)
        if t=='kit': d.line([X(a+2.2),Y(b+2.2),X(c-1),Y(b+2.2)],fill=g,width=l); d.line([X(a+2.2),Y(b+2.2),X(a+2.2),Y(e-1)],fill=g,width=l)
        if t in('bath','toil'): d.ellipse([X(a+1),Y(b+.8),X(a+2.2),Y(b+2.4)],outline=g,width=l)
    dims=style!='sketch' and pid not in('TN-2','RJ-1','TS-1'); bar=pid in('TN-2','RJ-1','KL-1'); r=(20,20,20); l=max(1,int(q*.025))
    if dims:
        def dl(x0,y0,x1,y1,s):
            d.line([X(x0),Y(y0),X(x1),Y(y1)],fill=r,width=l)
            for x,y in((x0,y0),(x1,y1)): d.line([X(x-.25),Y(y+.25),X(x+.25),Y(y-.25)],fill=r,width=l*2); d.line([X(x),Y(y),X(x),Y(-.6)] if y0==y1 else [X(x),Y(y),X(-.6),Y(y)],fill=r,width=l)
            if y0==y1: d.text(((X(x0)+X(x1))/2,Y(y0)-10*S),s,font=ft(11),fill=r,anchor='mm')
            else:
                tm=Image.new('L',(200*S,24*S),0); ImageDraw.Draw(tm).text((100*S,12*S),s,font=ft(11),fill=255,anchor='mm'); tm=tm.rotate(90,expand=True); im.paste(r,(int(X(x0)-10*S-tm.width/2),int((Y(y0)+Y(y1))/2-tm.height/2)),tm)
        dl(0,-5,W,-5,U(W)); dl(-5,0,-5,H,U(H))
        xs=sorted({v for a,b,c,e,t in rm if b==min(z[1] for z in rm) for v in(a,c)}); [dl(a,-2.5,b,-2.5,U(b-a)) for a,b in zip(xs,xs[1:])]
        ys=sorted({v for a,b,c,e,t in rm if a==0 for v in(b,e)}); [dl(-2.5,a,-2.5,b,U(b-a)) for a,b in zip(ys,ys[1:])]
    if bar:
        n,u,st=(5,'m',3.28084) if unit=='m' else (4,'ft',5)
        for i in range(n): d.rectangle([X(i*st),Y(H+3),X((i+1)*st),Y(H+3.5)],fill=ink if i%2==0 else 'white',outline=ink,width=l)
        for i in range(n+1): d.text((X(i*st),Y(H+4.3)),str(i if u=='m' else i*5)+(' '+u if i==n else ''),font=ft(10),fill=ink,anchor='mm')
    d.text((X(W/2),Y(H+6.5)),f"{title.upper()} - FLOOR PLAN",font=ft(14),fill=ink,anchor='mm')
    im=im.resize((iw,ih),Image.LANCZOS); a=np.array(im)
    if style=='blue': a=(np.array([[[120,60,20]]])+ (255-a)/255.*np.array([[[120,185,225]]])).clip(0,255).astype('uint8')[:,:,::-1]
    out=lambda s,e=0:lambda x,y:[round((x+mL)*ppf/iw,5),round((y+mT)*ppf/ih,5)]
    n=lambda x,y:[round((x+mL)*ppf/iw,5),round((y+mT)*ppf/ih,5)]
    tr=dict(id=pid,state=state,title=title,style=style,unit=unit,W=W,H=H,k_ft=iw/ppf,asp=ih/iw,perim=sum(1 for v in E.values() if len(v)==1),inner=sum(1 for v in E.values() if len(v)==2),area=sum((c-a_)*(e-b) for a_,b,c,e,t in rm),
      rooms=[dict(type=t,x0=n(a_,b)[0],y0=n(a_,b)[1],x1=n(c,e)[0],y1=n(c,e)[1]) for a_,b,c,e,t in rm],doors_out=sum(1 for o in op if o[4] and o[5]=='d'),doors_in=sum(1 for o in op if not o[4]),windows=sum(1 for o in op if o[5]=='w'),vents=sum(1 for o in op if o[5]=='v'),dims=dims,bar=bar)
    # as people send them: some are phone photos
    ph=pid in('KL-3','AP-1','PB-1','BR-1') if PH is None else PH=='1'; tr['photo']=ph; f=a[:,:,::-1].copy()
    if ph:
        h,w=f.shape[:2]; rs=np.random.RandomState(idx+SD); ang=rs.uniform(-2.2,2.2); M=cv2.getRotationMatrix2D((w/2,h/2),ang,.94); f=cv2.warpAffine(f,M,(w,h),borderValue=(225,232,235),flags=cv2.INTER_AREA)
        s=np.float32([[0,0],[w,0],[w,h],[0,h]]); j=np.float32(rs.uniform(-.012,.012,(4,2))*[w,h]); f=cv2.warpPerspective(f,cv2.getPerspectiveTransform(s,s+j),(w,h),borderValue=(225,232,235))
        g=np.linspace(.62,1,w)[None,:,None]*np.linspace(1,.8,h)[:,None,None]; f=(f*g+rs.normal(0,5,f.shape)).clip(0,255).astype('uint8'); f=cv2.GaussianBlur(f,(0,0),.9); tr['ang']=ang
    cv2.imwrite(f'{pid}.jpg',f,[1,85]); s=min(1,1200/max(f.shape[:2])); g=cv2.cvtColor(cv2.resize(f,None,fx=s,fy=s,interpolation=cv2.INTER_AREA) if s<1 else f,cv2.COLOR_BGR2GRAY); g.tofile(f'{pid}.gray'); tr['gw'],tr['gh']=g.shape[1],g.shape[0]; return tr
T=[make(i,p) for i,p in enumerate(P)]; json.dump(T,open('truth.json','w'),indent=1)
for t in T: print(t['id'],t['style'],'photo' if t['photo'] else '',t['W'],'x',t['H'],'rooms',len(t['rooms']),'per',t['perim'],'in',t['inner'],'d',t['doors_out'],t['doors_in'],'w',t['windows'],t['vents'],t['gw'],t['gh'])
sh=np.full((1560,2100,3),255,'uint8')
for i,t in enumerate(T):
    m=cv2.imread(t['id']+'.jpg'); s=min(410/m.shape[1],510/m.shape[0]); m=cv2.resize(m,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); y,x=(i//5)*520,(i%5)*420; sh[y:y+m.shape[0],x:x+m.shape[1]]=m
cv2.imwrite('sheet.jpg',sh)
