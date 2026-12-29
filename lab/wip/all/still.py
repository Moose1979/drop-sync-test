from PIL import Image,ImageDraw
import glob
G=sorted(glob.glob('raw/m1/*.jpg'));print(len(G))
o=Image.new('RGB',(2400,2280));D=ImageDraw.Draw(o)
for r,b in enumerate((582,2790,3860)):
  for i in range(8):
    k=(b-550)//32+i*2+(4 if i==7 else 0);k=min(k,len(G)-1);m=Image.open(G[k]).crop((80,170,780,614));o.paste(m.resize((600,380),1),((i%4)*600,(r*2+i//4)*380));D.text(((i%4)*600+10,(r*2+i//4)*380+8),f'{k*32+550} ms',fill='white')
o.save('merge_stills.png')
Q=sorted(glob.glob('raw/p1/*.jpg'));Image.open(Q[24]).save('play_still.png')
o=Image.new('RGB',(1900,740))


