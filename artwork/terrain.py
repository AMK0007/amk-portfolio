from PIL import Image,ImageDraw,ImageFilter
import math
from pathlib import Path
import numpy as np
w,h=1150,825
im=Image.new('RGB',(w,h),'#121715')
d=ImageDraw.Draw(im)
for y in range(0,h,34):
    for x in range(0,w,34):
        d.point((x,y),fill='#414a41')
def point(x,y):
    ridge = (1.8*np.exp(-((x+.36)**2/.52+(y-.05)**2/.81))+
             1.42*np.exp(-((x-.55)**2/.20+(y+.10)**2/.52))+
             .6*np.exp(-((x+.06)**2/.18+(y+.76)**2/.25)))
    ridge*=1+.105*np.sin(6.6*x+2.7*y)+.06*np.cos(10.2*y-3*x)+.035*np.sin(15*x+5*y)
    return ((x-y*.67)*208+565,(.26*x+.51*y-ridge*.85)*234+538,ridge)
steps=104
for k in range(steps):
    y=-1.53+k*3.06/steps
    coords=[point(-1.58+j*3.16/115,y) for j in range(116)]
    y2=y+3.06/steps
    coords2=[point(-1.58+j*3.16/115,y2) for j in range(116)]
    for j in range(115):
        a,b,c,e=coords[j],coords[j+1],coords2[j+1],coords2[j]
        light=max(0,min(1,(a[2]+.12)/2))
        face=(int(17+19*light),int(25+24*light),int(20+8*light))
        d.polygon([v[:2] for v in [a,b,c,e]],fill=face)
        line=(int(78+140*light),int(97+144*light),int(66+75*light))
        d.line([e[:2],c[:2]],fill=line,width=2)
        if j%4==0:d.line([a[:2],e[:2]],fill=tuple(int(v*.65) for v in line),width=1)
p=Path(__file__).resolve().parents[1]/'dist';im.save(p/'terrain.webp',quality=94)
