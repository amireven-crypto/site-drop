import math
PINK="#FF2D8A";BLUE="#2B7BFF";MINT="#20E0C0";ORANGE="#FF8A1F";VIOLET="#BF5AF2"
def spiral(cx,cy,R,turns,phase,step=0.12):
    pts=[];t=0
    tmax=turns*2*math.pi
    while t<=tmax+1e-9:
        r=R*0.97*t/tmax
        a=t+phase
        pts.append((cx+r*math.cos(a),cy+r*math.sin(a)));t+=step
    return "M"+" L".join("%.2f,%.2f"%p for p in pts)
def lolli(uid,cx,cy,R,colA,colB,stick=True,full=True):
    """crisp swirl lollipop; stick goes down from the rim"""
    sw=R*0.14
    g=[]
    if stick:
        L=R*2.5
        g.append(f'<rect x="{cx-R*0.085:.2f}" y="{cy+R*0.55:.2f}" width="{R*0.17:.2f}" height="{L:.2f}" rx="{R*0.085:.2f}" fill="url(#stk)"/>')
    g.append(f'<clipPath id="c{uid}"><circle cx="{cx}" cy="{cy}" r="{R}"/></clipPath>')
    g.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="#FFFDFA"/>')
    g.append(f'<g clip-path="url(#c{uid})" fill="none" stroke-linecap="butt">'
             f'<path d="{spiral(cx,cy,R,2.7,0)}" stroke="{colA}" stroke-width="{sw:.2f}"/>'
             f'<path d="{spiral(cx,cy,R,2.7,math.pi)}" stroke="{colB}" stroke-width="{sw:.2f}"/></g>')
    g.append(f'<circle cx="{cx}" cy="{cy}" r="{R*0.965:.2f}" fill="none" stroke="#F3E6D4" stroke-width="{R*0.07:.2f}"/>')
    g.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="url(#vol)"/>')
    g.append(f'<ellipse cx="{cx-R*0.38:.2f}" cy="{cy-R*0.5:.2f}" rx="{R*0.3:.2f}" ry="{R*0.14:.2f}" transform="rotate(-35 {cx-R*0.38:.2f} {cy-R*0.5:.2f})" fill="#fff" opacity="0.85"/>')
    return "".join(g)
DEFS='''<defs>
<linearGradient id="stk" x1="0" x2="1"><stop offset="0" stop-color="#CDBBA3"/><stop offset=".4" stop-color="#FFF8EC"/><stop offset="1" stop-color="#C9B49A"/></linearGradient>
<radialGradient id="vol" cx=".32" cy=".26" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#1A1030" stop-opacity=".28"/></radialGradient>
</defs>'''
# static background (viewBox matches ~16:10, preserveAspectRatio slice)
items=[(-0.88,0.62,1.15,18,PINK,BLUE),(0.9,0.1,1.3,-20,ORANGE,BLUE),(0.4,-0.9,1.0,-15,VIOLET,MINT),(-0.62,-0.78,0.9,-24,ORANGE,BLUE),
(0.62,0.95,0.85,22,MINT,PINK),(-0.3,0.92,0.8,12,VIOLET,MINT),(0.78,-0.55,0.7,14,PINK,BLUE),(-0.95,-0.15,0.8,-30,VIOLET,MINT),(0.18,0.45,0.7,28,PINK,BLUE)]
W,H=1600,1000
out=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">',DEFS]
for i,(x,y,s,r,a,b) in enumerate(items):
    cx=W/2+x*W/2*0.95; cy=H/2-y*H/2*0.95; R=62*s
    out.append(f'<g transform="rotate({r} {cx:.1f} {cy:.1f})">'+lolli(i,cx,cy,R,a,b)+'</g>')
out.append('</svg>')
open('/workspace/site-drop/assets/brand/lollipops-static.svg','w').write("\n".join(out))
# favicon: single bold lollipop on rounded blue tile? keep transparent, big disc
def mark(uid, tile=True):
    s=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="PIXELPOP"><title>PIXELPOP</title>',DEFS]
    if tile: s.append('<rect width="64" height="64" rx="16" fill="#2B7BFF"/>')
    s.append(lolli(uid,32,25,19,PINK,BLUE if not tile else "#FFC83D" ,stick=False))
    s.append('<rect x="28.6" y="40" width="6.8" height="20" rx="3.4" fill="url(#stk)"/>')
    s.append('</svg>')
    return "".join(s)


def fav():
    s=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="PIXELPOP"><title>PIXELPOP</title>',DEFS,
       '<rect width="64" height="64" rx="16" fill="#2B7BFF"/>',
       '<rect x="28.3" y="38" width="7.4" height="22" rx="3.7" fill="url(#stk)"/>']
    cx,cy,R=32,26,21
    s.append(f'<clipPath id="fc"><circle cx="{cx}" cy="{cy}" r="{R}"/></clipPath><circle cx="{cx}" cy="{cy}" r="{R}" fill="#FFFDFA"/>')
    s.append(f'<g clip-path="url(#fc)" fill="none"><path d="{spiral(cx,cy,R,1.8,0.4)}" stroke="{PINK}" stroke-width="3.4"/><path d="{spiral(cx,cy,R,1.8,0.4+math.pi)}" stroke="{ORANGE}" stroke-width="3.4"/></g>')
    s.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="url(#vol)"/><ellipse cx="23.5" cy="16.5" rx="6" ry="2.6" transform="rotate(-35 23.5 16.5)" fill="#fff" opacity=".85"/></svg>')
    return "".join(s)
if __name__=="__main__":
    open('/workspace/site-drop/assets/brand/favicon.svg','w').write(fav())
    open('/workspace/site-drop/assets/brand/pixelpop-favicon.svg','w').write(fav())
