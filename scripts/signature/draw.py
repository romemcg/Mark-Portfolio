# Custom lettering drawn as pen strokes: downstrokes swell, upstrokes and crossbars stay hairline.
import math, re
def parse(d):
    t=re.findall(r'[MCL]|-?\d+\.?\d*',d); i=0; pts=[]; cur=None; cmd=None
    def num():
        nonlocal i; v=float(t[i]); i+=1; return v
    while i<len(t):
        if t[i] in 'MCL': cmd=t[i]; i+=1
        if cmd=='M': cur=(num(),num()); pts.append(cur)
        elif cmd=='L':
            p=(num(),num())
            for k in range(1,17): pts.append((cur[0]+(p[0]-cur[0])*k/16,cur[1]+(p[1]-cur[1])*k/16))
            cur=p
        else:
            a=(num(),num()); b=(num(),num()); c=(num(),num())
            for k in range(1,25):
                u=k/24; v=1-u
                pts.append(tuple(v**3*cur[j]+3*v*v*u*a[j]+3*v*u*u*b[j]+u**3*c[j] for j in (0,1)))
            cur=c
    return pts
def outline(d,hair,thick,t0=0,t1=0,caps=True):
    p=[q for i,q in enumerate(parse(d)) if i==0 or True]
    p=[p[0]]+[q for a,q in zip(p,p[1:]) if math.dist(a,q)>1e-3]
    L=[0]
    for a,b in zip(p,p[1:]): L.append(L[-1]+math.dist(a,b))
    W=[]; A=[]
    for i,q in enumerate(p):
        a=p[max(0,i-1)]; b=p[min(len(p)-1,i+1)]
        dx,dy=b[0]-a[0],b[1]-a[1]; n=math.hypot(dx,dy) or 1
        A.append((-dy/n,dx/n))
        W.append(hair+(thick-hair)*max(0,dy/n)**2.2)
    # smooth the width so the swell is gradual
    for _ in range(4): W=[sum(W[max(0,i-2):i+3])/len(W[max(0,i-2):i+3]) for i in range(len(W))]
    for i in range(len(W)):
        f=1
        if t0 and L[i]<t0: f=min(f,.12+.88*L[i]/t0)
        if t1 and L[-1]-L[i]<t1: f=min(f,.12+.88*(L[-1]-L[i])/t1)
        W[i]*=f
    l=[(q[0]+n[0]*w/2,q[1]+n[1]*w/2) for q,n,w in zip(p,A,W)]
    r=[(q[0]-n[0]*w/2,q[1]-n[1]*w/2) for q,n,w in zip(p,A,W)]
    def cap(c,w):  # round end
        r_=w/2
        return f"M{c[0]-r_:.1f} {c[1]:.1f}a{r_:.2f} {r_:.2f} 0 1 1 {2*r_:.2f} 0a{r_:.2f} {r_:.2f} 0 1 1 {-2*r_:.2f} 0z"
    body="M"+" L".join(f"{x:.1f} {y:.1f}" for x,y in l+r[::-1])+"z"
    # only hairline ends are rounded; heavy strokes end in a clean pen cut
    return [body]+[cap(c,w) for c,w in ((p[0],W[0]),(p[-1],W[-1])) if caps and w<9]
SOFT=[0]
PARTS=[]
def glyph(strokes,hair,thick):
    out=[]; PARTS.clear()
    for s in strokes:
        d,o=(s,{}) if isinstance(s,str) else s
        h=o.get('h',hair); T=o.get('t',thick)
        for part in outline(d,h,T,o.get('t0',SOFT[0]),o.get('t1',SOFT[0])): PARTS.append(part)
    return ''.join(PARTS)
