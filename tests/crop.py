import sys
from PIL import Image
n,x,y,w,h,o=sys.argv[1:]; x,y,w,h=map(int,(x,y,w,h)); im=Image.open(f'shots/{n}').convert('RGB').crop((x,y,x+w,y+h)); k=min(3,max(1,1500//w)); im.resize((w*k,h*k)).save(f'shots/{o}.jpg',quality=88)
