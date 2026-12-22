# joins pictures into one sheet: sheet.py out.jpg cols a.jpg b.jpg ...
import sys; from PIL import Image
o,c,*f=sys.argv[1:]; c=int(c); I=[Image.open(x).convert('RGB') for x in f]; w,h=I[0].size; r=-(-len(I)//c); S=Image.new('RGB',(w*c,h*r))
for i,m in enumerate(I): S.paste(m.resize((w,h)),(i%c*w,i//c*h))
S.save(o,quality=86)
