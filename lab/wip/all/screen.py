# The room's far screen in Pacha: the honey of the gold block instead of the ceiling's hexagons.  python3 screen.py <in> <out>   (works on lab/looks.js, on a built page, and on the page tp/mktest4.py makes)
import re,sys
A="""#define HX (log(.06+max(abs(vU.y-.5)*8.4,abs(vU.y-.5)*4.2+abs(vU.x-.5)*26.)*.12)*.95+4.)"""
B="""#define PH (uF*.3)
// hexagons in hexagons, running outwards
vec3 tun("""
C="""void main(){vec3 c=tun(HX,PH);
 vec2 e=min(vU,1.-vU)*vec2(30.,8.4);float ed=min(e.x,e.y);gl_FragColor=vec4(c*uV*(.95+.25*uK)*smoothstep(.1,.25,ed)+vec3(.42,.5,1.)*(1.-smoothstep(.08,.14,ed))*(.35+.4*uK),1.);}`"""
NEW="""// honey: two currents that bend each other, and streams that fold along them. Slow, in its own time; only the outline takes the kick
void main(){vec2 v=(vU-.5)*vec2(30.,8.4),a=abs(v),u=v*vec2(.20,.30)+vec2(.10,-.05)*uF;float t=uF;
 u+=.62*sin(u.yx*1.3+vec2(t*.33,-t*.27));u+=.30*sin(u.yx*2.3+vec2(-t*.21,t*.29));
 float f=.5+.27*sin(u.x*2.+u.y-t*.30)+.23*sin(u.y*2.-u.x-t*.24),q=6.2832*(f*1.45-t*.19),s=.5+.5*cos(q),g=s*s*s;
 vec3 G=uG,P=mix(G,vec3(1.,.16,.62),.62);
 vec3 c=mix(uV2*vec3(.19,.14,.24),mix(G*G*vec3(.60,.48,.50),G*.80,g),smoothstep(.12,.70,s));c+=P*smoothstep(.55,1.,cos(q-1.75))*.13+(G+.10)*smoothstep(.93,1.,cos(q+1.0))*.26+uV2*smoothstep(.25,1.,cos(q-3.3))*.20;
 float d=max(a.y-3.95,a.x*.866+a.y*.5-12.75);gl_FragColor=vec4(c*uV*.80*smoothstep(-.22,-.42,d)+vec3(.42,.5,1.)*(1.-smoothstep(.04,.10,abs(d+.10)))*(.55+.4*uK)+vec3(.004,.004,.014),1.);}`"""
def patch(s):
    assert s.count(A)==1 and s.count(C)==1,(s.count(A),s.count(C))
    i=s.index(A);j=s.index(C);assert s[i+len(A)+1:].startswith(B) and 0<j-i<1500
    return s[:i]+NEW+s[j+len(C):]
if __name__=='__main__':
    open(sys.argv[2],'w',encoding='utf8').write(patch(open(sys.argv[1],encoding='utf8').read()));print('screen ok')
