from PIL import Image
import glob,sys;import numpy as np
for D in sys.argv[1:]:
 for k,g in enumerate(sorted(glob.glob(D+'/*.jpg'))):
  a=np.asarray(Image.open(g).convert('L')).astype(float)[250:560,40:200].mean(1);d=np.minimum(a[:-2]-a[1:-1],a[2:]-a[1:-1]);y=d.argmax()
  if d[y]>25:print(D,k,y+251,round(d[y]))
