# page.py final : the page's side: pool.js, its texture, one body where the light passes, the third kind a diamond, a softer rim in Pacha
import sys
f=sys.argv[1]+'/patch6.py';s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]);s=s.replace(a,b)
i=s.index("# ---- one program per room")
s=s[:i]+'''# ---- Pacha: fields
rep('function tile(x,y,s,o,cols,heat,a=1',open(D+'/../pool.js').read()+'function tile(x,y,s,o,cols,heat,a=1')
rep('  face();hearts(dF);','  face();hearts(dF);pool(dF);')
rep('&&!!grid[b*N+a].lit===!!o.lit;','&&(FACE.r===5&&o.c<2||!!grid[b*N+a].lit===!!o.lit);')
rep('life:1,h:grid[k].h,hm:grid[k].hm})','life:1,h:grid[k].h,hm:grid[k].hm,q:grid[k].q})')
'''+s[i:]
r("room,wd,...hh],tn++*FL)","room,wd,...(room===5&&s2>.5&&o.c<2?(o.q?o.q.h:H5):room===5&&o.c<2?[...poSeed(o),1,1,0,0]:hh)],tn++*FL)")
r("H0=[0,0,.5,9,0,0];","H0=[0,0,.5,9,0,0],H5=[0,0,1,1.8,0,0];")
r("if(f>0&&FACE.r>0){","if(f>0&&FACE.r>0&&!(FACE.r===5&&o.c<2)){")
r("gl.uniform1i(PR[4].uCube,2);","gl.uniform1i(PR[4].uCube,2);PR.fi=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,PR.fi);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,160,160,0,gl.RGBA,gl.FLOAT,null);for(const [k,v] of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0);gl.useProgram(PR[5].p);gl.uniform1i(PR[5].uFi,3);gl.uniform1i(PR[5].uFl,4);PR.fl=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,PR.fl);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,160,160,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.activeTexture(gl.TEXTURE0);PR.ff=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,PR.ff);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,PR.fl,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);")
r("'uBt','uCube']","'uBt','uCube','uFi','uFl']")
FLV="""#version 300 es
layout(location=0) in vec2 q;out vec2 v;void main(){v=q;gl_Position=vec4(q,0,1);}"""
# honey: big slow currents, bent by their own swirl. Repeats after 4 blocks, so it can be laid down anywhere
FLF="""#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform float uT2;float cur(vec2 v,out float g){float t=uT2;vec2 u=v*3.14159265;
 u+=.50*sin(u.yx+vec2(t*.50,-t*.41));
 float a=sin(u.x*2.+u.y-t*.45),b=sin(u.y*2.-u.x-t*.36),f=.5+.27*a+.23*b,w=.5+.5*sin(u.x+u.y+t*.60);g=w*w*w;return f;}
void main(){float g,h,f=cur(v,g),s=cur(v+vec2(.35,.94)*.012,h)-f;o=vec4(f,clamp(.5+s*7.,0.,1.),g*g,1.);}"""
json9=__import__('json').dumps
r("L.push(mk(`'''+CUBEV+'`,`'+CUBEF+'''`));","L.push(mk(`'''+CUBEV+'`,`'+CUBEF+'''`));L.push(mk("+json9(FLV).replace('\\','\\\\')+","+json9(FLF).replace('\\','\\\\')+"));")
r("  if(cube){const U=PR[6];","  if(RS.has(5)&&T2!==PR.ft){PR.ft=T2;const U=PR[7];gl.useProgram(U.p);gl.uniform1f(U.uT2,T2);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,PR.ff);gl.viewport(0,0,160,160);gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,PR.fl);gl.activeTexture(gl.TEXTURE0)}\n  if(cube){const U=PR[6];")
r("*sw*(F>0&&st>.5?.7-.6*h:.7)","*sw*(F==5&&st>.5?.10:F>0&&st>.5?.7-.6*h:.7)")
r("rep('shade=(ty<.5||st>.5)?.97:.8;',",'rep("o=vec4(rgb*al,in_*shade*al);}","o=vec4(rgb*al,in_*shade*(F==5&&st>.5?mix(al,1.,sr(al,.7,6.)):al));}") # a finished patch lets nothing through, so a pixel two blocks share is not drawn brighter\nrep(\'shade=(ty<.5||st>.5)?.97:.8;\',')
r("# ---- vertex shader: room","rep('step(max(abs(p.x),abs(p.y)),1.03)','(F==5?step(max(abs(p.x),abs(p.y)),1.004):step(max(abs(p.x),abs(p.y)),1.03))')\nrep('if(in_<=0.){o=vec4(0);return;}','if(in_<=0.&&(RM!=5||st<.5||ty>.5||max(abs(p.x),abs(p.y))>1.05)){o=vec4(0);return;} // the slopes of a finished patch are measured between neighbouring pixels, so those just past the edge are worked out too')\n# ---- vertex shader: room")
# the third kind: the diamond again, cut clean
r("rep(' if(ty<.5){ // solid: a speaker',' if(F>0&&ty<1.5){'+OBJ+' }else if(ty<.5||F>0){ // the third kind is the speaker of before, in every room. Solid: a speaker')","""rep(' if(ty<.5){ // solid: a speaker',' if(F>0&&ty<1.5){'+OBJ+''' }else if(F>0){ // the third kind: a diamond of light, cut in four faces
  float k=vX.x;vec2 pp=st>.5?(p*.5+vB.xy*k)/mix(.5,vB.z,k):p;float ht=st>.5?.42+.45*uK:heat,w1=px*.8*(st>.5?.5/vB.z:1.),dm=abs(pp.x)+abs(pp.y),R9=.80*(1.+.04*uK*(.3+ht)),e=R9-dm,bo=vY.w<.9?1.3:1.,fc=.80+.20*(pp.y<0.?1.:-1.)+.10*(pp.x<0.?1.:-1.);sp*=.3;
  col=c*(.07+.13*dif)+c*exp(min(e,0.)*7.)*(.22+.55*ht)*bo;
  vec3 dz=(c*(.55+.55*ht))*fc;dz=mix(dz,(c*.95+.13)*(.95+.70*ht)*(.88+.12*fc),smoothstep(.27-w1,.27+w1,e));dz+=vec3(.30)*smoothstep(.10,.0,dm)*(.4+ht);
  col=mix(col,dz*bo,smoothstep(-w1,w1,e));col+=(c*.7+.45)*smoothstep(.035+w1,.012,abs(e-.012))*(.45+.55*ht)*bo;
 }else if(ty<.5){ // solid: a speaker''')""")
open(f,'w').write(s)
f=sys.argv[1]+'/life.py';s=open(f).read()
a="float rim=exp(-abs(d+.045)*(27.-9.*uK));col+=(c*.85+.32)*rim*(.62+.6*uK)*(.4+.6*g_);";b="float rim=exp(-abs(d+.05)*(15.-7.*uK));col+=(c*.3+.8)*rim*(.45+.6*uK)*(.4+.6*g_);"
assert s.count(b)==1
s=s.replace(b,"float rim=exp(-abs(d+.045)*(27.-9.*uK));col+=(c*.85+.32)*rim*(F==5?(ty<.5?.42:.26)+.25*uK:(.62+.6*uK)*(.4+.6*g_));")
s=s.replace("if(st>1.5)col=col*1.12+c*c*.34","if(st>1.5&&F!=5)col=col*1.12+c*c*.34");open(f,'w').write(s)
