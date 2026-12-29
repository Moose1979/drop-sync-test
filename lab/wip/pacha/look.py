# look.py dir frame : today, first, now; two pieces of the board enlarged
import sys
from PIL import Image
d,k=sys.argv[1],int(sys.argv[2]);o=Image.new('RGB',(2100,1200))
for i,g in enumerate(('../pacha_a/raw/T8','../pacha_a/raw/F8','raw/'+d)):
    m=Image.open(f'{g}/{k:04d}.jpg');h=m.size[1]
    for j,x in enumerate((0,340)):o.paste(m.crop((x,h-800,x+440,h-423)).resize((700,600),Image.LANCZOS),(i*700,j*600))
o.save('raw/look.png')
