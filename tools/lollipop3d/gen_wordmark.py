import math
from gen_svg import spiral, PINK,BLUE,MINT,ORANGE,VIOLET
SC=60.0
uid=[0]
def nid():
    uid[0]+=1; return uid[0]
SR=0.2
defs=[]
body=[]
def T(x,y): return (x*SC, -y*SC)  # y up -> svg down
def stripe_stroke(x1,y1,x2,y2,col):
    i=nid()
    (a,b),(c,d)=T(x1,y1),T(x2,y2)
    L=math.hypot(c-a,d-b); ang=math.degrees(math.atan2(d-b,c-a))
    r=SR*SC; w=2*r
    cx,cy=(a+c)/2,(b+d)/2
    # local frame: x along stroke
    n=int((L+w)/ (w*0.9))+4
    st=[]
    per=w*1.0
    k=-n
    while k<n:
        x0=k*per
        st.append(f'<path d="M{x0:.1f},{-r-2:.1f} l{per*0.5:.1f},0 l{w+4:.1f},{w+4:.1f} l{-per*0.5:.1f},0z" fill="{col}"/>')
        k+=1
    defs.append(f'<clipPath id="s{i}"><rect x="{-L/2-r:.1f}" y="{-r:.1f}" width="{L+w:.1f}" height="{w:.1f}" rx="{r:.1f}"/></clipPath>')
    body.append(f'<g transform="translate({cx:.1f} {cy:.1f}) rotate({ang:.1f})"><g clip-path="url(#s{i})"><rect x="{-L/2-r-2:.1f}" y="{-r-2:.1f}" width="{L+w+4:.1f}" height="{w+4:.1f}" fill="#FFFDFA"/>'
        f'<g transform="translate({-L/2-r:.1f} 0)">{"".join(st)}</g>'
        f'<rect x="{-L/2-r:.1f}" y="{-r:.1f}" width="{L+w:.1f}" height="{w:.1f}" fill="url(#cyl)"/>'
        f'<rect x="{-L/2:.1f}" y="{-r*0.62:.1f}" width="{L:.1f}" height="{r*0.22:.1f}" rx="{r*0.11:.1f}" fill="#fff" opacity=".8"/></g></g>')
def stick(x1,y1,x2,y2):
    (a,b),(c,d)=T(x1,y1),T(x2,y2)
    r=SR*0.82*SC; L=math.hypot(c-a,d-b); ang=math.degrees(math.atan2(d-b,c-a))
    cx,cy=(a+c)/2,(b+d)/2
    body.append(f'<g transform="translate({cx:.1f} {cy:.1f}) rotate({ang:.1f})"><rect x="{-L/2-r:.1f}" y="{-r:.1f}" width="{L+2*r:.1f}" height="{2*r:.1f}" rx="{r:.1f}" fill="url(#stk)"/>'
        f'<rect x="{-L/2:.1f}" y="{-r*0.55:.1f}" width="{L:.1f}" height="{r*0.2:.1f}" rx="{r*0.1:.1f}" fill="#fff" opacity=".7"/></g>')
def disc(cx,cy,R,ri,A,B,rot):
    i=nid(); (x,y)=T(cx,cy); r=R*SC; sw=r*0.115
    if ri==0:
        shape=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}"/>'
        clip=f'<clipPath id="d{i}">{shape}</clipPath>'
    else:
        ro=ri*SC
        clip=f'<clipPath id="d{i}"><path clip-rule="evenodd" d="M{x-r:.1f},{y:.1f}a{r:.1f},{r:.1f} 0 1,0 {2*r:.1f},0a{r:.1f},{r:.1f} 0 1,0 {-2*r:.1f},0zM{x-ro:.1f},{y:.1f}a{ro:.1f},{ro:.1f} 0 1,1 {2*ro:.1f},0a{ro:.1f},{ro:.1f} 0 1,1 {-2*ro:.1f},0z"/></clipPath>'
    defs.append(clip)
    turns=2.7 if ri==0 else 2.0
    ph=rot
    inner = '' if ri==0 else ''
    body.append(f'<g clip-path="url(#d{i})"><circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="#FFFDFA"/>'
        f'<path d="{spiral(x,y,r,turns,ph)}" fill="none" stroke="{A}" stroke-width="{sw:.1f}"/>'
        f'<path d="{spiral(x,y,r,turns,ph+math.pi)}" fill="none" stroke="{B}" stroke-width="{sw:.1f}"/>'
        f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="url(#vol)"/></g>'
        f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*0.97:.1f}" fill="none" stroke="#F3E6D4" stroke-width="{r*0.06:.1f}" clip-path="url(#d{i})" opacity=".9"/>')
    if ri>0:
        body.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{ri*SC:.1f}" fill="none" stroke="#F3E6D4" stroke-width="{r*0.05:.1f}"/>')
    gx,gy=x-r*0.42,y-r*0.55
    body.append(f'<ellipse cx="{gx:.1f}" cy="{gy:.1f}" rx="{r*0.28:.1f}" ry="{r*0.11:.1f}" transform="rotate(-32 {gx:.1f} {gy:.1f})" fill="#fff" opacity=".9"/>')
Y=1.0;Yb=-1.0;DR=0.68;gap=0.26
x=0.0
def P(A,B,rot):
    global x
    stick(x,Yb+SR*0.82,x,0.5)
    disc(x+DR-0.2,Y-DR-0.02,DR,0,A,B,rot)
    x+=DR*2-0.2+SR*0.5+gap
P(PINK,BLUE,0.3)
stripe_stroke(x+SR,Yb+SR,x+SR,Y-SR,PINK); x+=SR*2+gap+0.04
stripe_stroke(x+SR,Yb+SR,x+1.15+SR,Y-SR,ORANGE); stripe_stroke(x+SR,Y-SR,x+1.15+SR,Yb+SR,MINT); x+=1.15+SR*2+gap
for a in [(x+SR,Yb+SR,x+SR,Y-SR),(x+SR,Y-SR,x+1.0,Y-SR),(x+SR,0,x+0.82,0),(x+SR,Yb+SR,x+1.0,Yb+SR)]: stripe_stroke(*a,BLUE)
x+=1.0+SR+gap
stripe_stroke(x+SR,Yb+SR,x+SR,Y-SR,VIOLET); stripe_stroke(x+SR,Yb+SR,x+1.0,Yb+SR,VIOLET); x+=1.0+SR+gap
x+=0.08
P(MINT,PINK,-0.2)
disc(x+1.0,0,1.0,0.42,ORANGE,BLUE,0.5); x+=2.0+gap
P(VIOLET,MINT,0.9)
total=x-gap
minx=-SR*0.9; maxx=total+0.05
vb=(minx*SC-4,-Y*SC-4,(maxx-minx)*SC+8,2*SC+8)
DEFS='''<linearGradient id="stk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FFF8EC"/><stop offset=".5" stop-color="#F0DEC2"/><stop offset="1" stop-color="#C9B49A"/></linearGradient>
<linearGradient id="cyl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1A1030" stop-opacity=".30"/></linearGradient>
<radialGradient id="vol" cx=".32" cy=".26" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1A1030" stop-opacity=".26"/></radialGradient>'''
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]:.1f} {vb[1]:.1f} {vb[2]:.1f} {vb[3]:.1f}" width="{vb[2]*1.0:.0f}" height="{vb[3]:.0f}" role="img" aria-label="PIXELPOP"><title>PIXELPOP</title><defs>{DEFS}{"".join(defs)}</defs>{"".join(body)}</svg>'
for n in ('pixelpop-wordmark.svg','pixelpop-wordmark-on-light.svg'):
    open('/workspace/site-drop/assets/brand/'+n,'w').write(svg)
print(vb, len(svg))
