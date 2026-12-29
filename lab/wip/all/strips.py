from PIL import Image
import glob
Q=sorted(glob.glob('raw/p2/*.jpg'));n0=len(Q);o=Image.new('RGB',(6*400,2*500))
for n in range(12):
  k=int(n0*.38+n*(n0*.62-1)/11);o.paste(Image.open(Q[k]).crop((0,520,780,1470)).resize((398,485)),(n%6*400,n//6*500))
o.save('play_strip.png')
G=sorted(glob.glob('raw/m1/*.jpg'));print(n0,len(G));o=Image.new('RGB',(6*400,3*254))
for n in range(min(18,len(G))):o.paste(Image.open(G[n]).crop((80,170,780,614)).resize((398,252),1),(n%6*400,n//6*254))
o.save('raw/m.png')
