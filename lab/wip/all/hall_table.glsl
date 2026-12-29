precision highp float;out vec4 o;uniform float uT2;
// the crown of an eclipse all the way round, worked out once a frame for all of them (256 x 16): 8 moments, for small and for large ones
float h1(vec2 v){v=fract(v*vec2(.1031,.1030));v+=dot(v,v.yx+33.33);return fract((v.x+v.y)*v.x);}float nz(vec2 v){v+=64.;vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
void main(){vec2 f=gl_FragCoord.xy;float T=uT2,row=floor(f.y),v=mod(row,8.),big=row>7.?1.:0.,t=(f.x-.5)/64.-1.;vec2 e=t<=1.?vec2(1.-abs(t),t):vec2(abs(t-2.)-1.,2.-t);e=normalize(e);float sd=v*1.37,ta=T*.34*(mod(v,2.)<.5?1.:-1.)+sd,c=cos(ta),s=sin(ta);e=vec2(c*e.x-s*e.y,s*e.x+c*e.y);
 float b1=nz(e*1.7+vec2(T*.95,sd*5.)),b2=nz(e*4.6+vec2(-T*1.1,T*.7)+sd*3.),b3=nz(e*mix(8.,15.,big)+vec2(T*1.3,-T)),st=smoothstep(.36,.8145,b1*.60+b2*.60);
 o=vec4(sqrt((.034+mix(.30,.36,big)*st*st)*2.),(.18+.30*b2+1.25*b3*b3*(.4+st))/2.2,0.,1.);}
