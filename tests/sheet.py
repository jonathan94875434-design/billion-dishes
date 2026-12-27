import sys
from PIL import Image
o,*n=sys.argv[1:]; W=900; im=[Image.open(f'shots/{x}') for x in n]; h=int(W*im[0].height/im[0].width); S=Image.new('RGB',(W*2,h*((len(im)+1)//2)))
for i,x in enumerate(im): S.paste(x.convert('RGB').resize((W,h)),((i%2)*W,(i//2)*h))
S.save(f'shots/{o}.jpg',quality=86)
