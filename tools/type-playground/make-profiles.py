# Makes assets/optical/jost.json, the letter-shape data used by assets/optical.js.
# Run: python3 make-profiles.py ../../fonts/Jost-VF.woff2 ../../assets/optical/jost.json  (needs: pip install fonttools brotli)

import json, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.basePen import BasePen

SRC = sys.argv[1]
CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&,.'’-!?:;@()/"
WEIGHTS = list(range(100, 1000, 100))
Y0, STEP, N = -250, 20, 64          # rows from -250 to 1010 font units

class Flat(BasePen):
    def __init__(s, gs): super().__init__(gs); s.polys=[]; s.cur=None
    def _moveTo(s,p): s.cur=[p]; s.polys.append(s.cur)
    def _lineTo(s,p): s.cur.append(p)
    def _curveToOne(s,a,b,c):
        p0=s.cur[-1]
        for i in range(1,13):
            t=i/12; u=1-t
            s.cur.append((u**3*p0[0]+3*u*u*t*a[0]+3*u*t*t*b[0]+t**3*c[0], u**3*p0[1]+3*u*u*t*a[1]+3*u*t*t*b[1]+t**3*c[1]))
    def _qCurveToOne(s,a,b):
        p0=s.cur[-1]
        for i in range(1,9):
            t=i/8; u=1-t
            s.cur.append((u*u*p0[0]+2*u*t*a[0]+t*t*b[0], u*u*p0[1]+2*u*t*a[1]+t*t*b[1]))
    def _closePath(s): pass
    def _endPath(s): pass

def spans(polys, y):
    # nonzero-winding ink runs along the horizontal line at y
    xs=[]
    for poly in polys:
        for i in range(len(poly)):
            (x1,y1),(x2,y2)=poly[i],poly[(i+1)%len(poly)]
            if (y1<=y<y2) or (y2<=y<y1):
                xs.append((x1+(y-y1)*(x2-x1)/(y2-y1), 1 if y2>y1 else -1))
    xs.sort(); out=[]; w=0; start=None
    for x,d in xs:
        nw=w+d
        if w==0 and nw!=0: start=x
        if w!=0 and nw==0: out.append((start,x))
        w=nw
    return out

base=TTFont(SRC)
cmap=base.getBestCmap()
ss01={'a':'a.alt'}
upm=base['head'].unitsPerEm; xh=base['OS/2'].sxHeight; cap=base['OS/2'].sCapHeight
data={"upm":upm,"xh":xh,"cap":cap,"y0":Y0,"step":STEP,"n":N,"weights":WEIGHTS,"stemY":xh//2,"g":{}}
for ch in CHARS:
    data["g"][ch]={"w":[],"L":[],"R":[],"s":[]}
for wt in WEIGHTS:
    f=instantiateVariableFont(TTFont(SRC),{"wght":wt,"ital":0})
    gs=f.getGlyphSet(); hm=f['hmtx']
    for ch in CHARS:
        name=cmap.get(ord(ch)); name=ss01.get(name,name)
        if name is None: continue
        pen=Flat(gs); gs[name].draw(pen)
        polys=[p for p in pen.polys if len(p)>2]
        L=[];R=[]
        for i in range(N):
            sp=spans(polys, Y0+STEP*i+STEP/2)
            L.append(round(sp[0][0]) if sp else None); R.append(round(sp[-1][1]) if sp else None)
        st=spans(polys, xh/2)
        g=data["g"][ch]
        g["w"].append(hm[name][0]); g["L"].append(L); g["R"].append(R)
        g["s"].append([round((st[0][0]+st[0][1])/2), round((st[-1][0]+st[-1][1])/2)] if st else None)
    print("weight", wt, file=sys.stderr)
json.dump(data, open(sys.argv[2] if len(sys.argv) > 2 else "jost.json","w"), separators=(",",":"))
