# Stereo's colours: orange and blue, magenta and teal, deep gold and a bluish violet; no red anywhere, also not on the way from one to the next.  python3 colours_stereo.py <in> <out>   (works on lab/blocks.js, lab/boot.js, src/06_scene.js, on a built page and on the page tp/mktest4.py makes; what a file does not have is skipped)
import sys
SW=[
 # the pairs
 ("[[0xff4a3a,0x4a78ff],[0xff9a1e,0x2c50ff],[0xff2ca8,0x10d0c8]]","[[0xff961e,0x2c5cff],[0xff2ca8,0x10d0c8],[0xeeb000,0x5a48ff]]"),
 # the warm one never goes straight across: it dips to a dim, nearly neutral white and comes up in the new colour
 ("return o.copy(R[(i+2)%3][k]).lerp(R[i%3][k],e)}","if(w===3&&k===0){const h=e<.5,u=h?1-e*2:e*2-1;return o.setRGB(.50,.45,.48).lerp(R[(h?i+2:i)%3][k],u*u*(3-2*u))}return o.copy(R[(i+2)%3][k]).lerp(R[i%3][k],e)}"),
 # the opening and the room before its first pair
 ("['#ff2a22','#4a70ff']","['#ff961e','#2c5cff']"),
 ("{fog:0x050608,bg:0x010101,hi:0xff4a3a,b:0xdfe8ff,a:'#ff3a2a'","{fog:0x050608,bg:0x010101,hi:0xff961e,b:0xdfe8ff,a:'#ff961e'"),
 ("const HARD=[0xff8436,0xff4ae0,0xff3a24,0xff3a2a,","const HARD=[0xff8436,0xff4ae0,0xff3a24,0xff961e,"),
 # quiet parts: the warm light on stage and on the glass is the colour of the solid blocks
 ("12+46*heat,wi===0||wi===3?SUN:cols[1],","12+46*heat,wi===0?SUN:wi===3?cols[0]:cols[1],"),
 ("C.copy(q?(wi===0||wi===3?SUN:rcols[0]):WHITE)","C.copy(q?(wi===0?SUN:rcols[0]):WHITE)")]
def patch(s,say=0):
    n=0
    for a,b in SW:
        if b in s and a not in s:n+=1;continue
        if s.count(a)==1:s=s.replace(a,b);n+=1
        elif say:print('not here:',a[:60])
    assert n,'nothing of Stereo found';return s
if __name__=='__main__':
    t=patch(open(sys.argv[1],encoding='utf8').read(),1);open(sys.argv[2],'w',encoding='utf8').write(t);print('Stereo colours ok')
