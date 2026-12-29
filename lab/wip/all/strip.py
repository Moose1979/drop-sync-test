from PIL import Image,ImageDraw
import glob,sys
G=sorted(glob.glob('raw/m1/*.jpg'));print(len(G))
a=int(sys.argv[1]);st=int(sys.argv[2]);I=list(range(a,a+24*st,st))
o=Image.new('RGB',(8*350,3*222));D=ImageDraw.Draw(o)
for n,k in enumerate(I):
  if k<len(G):o.paste(Image.open(G[k]).crop((80,170,780,614)).resize((348,220),1),(n%8*350,n//8*222));D.text((n%8*350+4,n//8*222+4),str(550+32*k),fill='white')
o.save('raw/m.png')
