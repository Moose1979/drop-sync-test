# Hi's room: the sound wave on its far screen in the warm colour of the blocks, and the ceiling in the colour of the open blocks.  python3 screen_hi.py <in> <out>   (works on lab/looks.js, on a built page and on the page tp/mktest4.py makes; in any order with Pacha's screen.py)
import re,sys
def patch(s):
    def one(rx,b):
        nonlocal s
        s,n=re.subn(rx,lambda m:b(m) if callable(b) else b,s,flags=re.S);assert n==1,(n,rx[:80])
    # the picture: three curves, the first bright, drawn as sharp as the screen allows
    one(r"uniform float v\[16\],pk\[16\],uK;(uniform vec3 cA,cB;)?","uniform float uK,uT;uniform vec3 cB;")
    one(r"float y=\(1\.-p\.y\)\*7\.,x=abs\(p\.x-\.5\)\*2\.,l=0\.;.*?c\+=col\*exp\(-max\(0\.,x-l\)\*9\.\)\*\.05;",
"""float y=p.y*2.-1.,x=p.x*2.-1.,aa=fwidth(y),am=.74+.18*sin(uT*.9)+.14*uK,en=.12+.88*sqrt(max(0.,1.-x*x)),y0=0.,y2=0.;vec3 l=vec3(0.),h=cB; // the sound wave: one bright line, two thinner ones after it, and a veil between them
     for(int i=0;i<3;i++){float f=float(i),a=p.x*10.-uT*2.6+f*1.15,b=p.x*19.-uT*4.1+f*2.3,m=am*en*(1.-.2*f),yy=m*(.70*sin(a)+.30*sin(b)),sl=m*(7.*cos(a)+5.7*cos(b))*.175,d=abs(y-yy)/sqrt(1.+sl*sl),th=i==0?.045:.020;
      if(i==0)y0=yy;if(i==2)y2=yy;l+=(i==0?h*1.25:cB*.95)*(1.-smoothstep(th,th+aa*1.2,d))+cB*exp(-max(d-th,0.)*(i==0?11.:22.))*(i==0?.40:.12);}
     float in9=clamp(min(y-min(y0,y2),max(y0,y2)-y)*14.,0.,1.);l+=cB*in9*.16;c+=cB*.010+l*(.90+.45*uK);""")
    one(r"U=\{(cA:\{value:new THREE\.Color\([^)]*\)\},)?(cB:\{value:new THREE\.Color\([^)]*\)\},)?v:\{value:new Float32Array\(16\)\},pk:\{value:new Float32Array\(16\)\},","U={cB:{value:new THREE.Color(.95,.10,2.)},uT:{value:0},")
    one(r"const E=MK\.eq,V=E\.U\.v\.value,.*?E\.U\.uK\.value=kick;.*?Pk\[k\]-dF\*\.38\)\}","const E=MK.eq;E.o.visible=false;E.U.uK.value=CALM?kick*.4:kick;E.U.uT.value=bt")
    one(r"if\(pairOn\(\)\)\{pairC\(1,[01],_pw\);MK\.eq\.U\.cA\.value.*?MK\.eq\.U\.cB\.value\.copy\(_pw\)\.multiplyScalar\([\d.]+\)\}","if(pairOn())MK.eq.U.cB.value.copy(pairC(1,0,_pw)).multiplyScalar(1.7);")
    # the ceiling: the very colour of the open blocks (its lamps were pink underneath, which turned every blue into violet)
    one(r"L\.m\.color\.set\(0xff6af0\)\.multiplyScalar\(q\?\.8:1\.5\);","L.m.color.set(pairOn()?0xffffff:0xff6af0).multiplyScalar(q?.8:1.5);")
    one(r"\(pairOn\(\)\?pairC\(1,[01],_lc\)\.lerp\(WHITE,[\d.]+\)(\.multiplyScalar\([\d.]+\))?:_lc\.setRGB\(1\.,\.5,\.9\)\)","(pairOn()?pairC(1,1,_lc).lerp(WHITE,.12).multiplyScalar(1.25):_lc.setRGB(1.,.5,.9))")
    return s
if __name__=='__main__':
    open(sys.argv[2],'w',encoding='utf8').write(patch(open(sys.argv[1],encoding='utf8').read()));print('Hi screen ok')
