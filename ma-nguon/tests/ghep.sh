# ghép nhiều ảnh cạnh nhau: ghep.sh ra.jpg a.jpg b.jpg …
python3 - "$@" <<'P'
import sys
from PIL import Image
o,*f=sys.argv[1:]; ims=[Image.open(x) for x in f]; h=min(i.height for i in ims); ims=[i.resize((round(i.width*h/i.height),h)) for i in ims]
s=min(1,2000/sum(i.width for i in ims)); W=Image.new('RGB',(sum(i.width for i in ims),h),'white'); x=0
for i in ims: W.paste(i,(x,0)); x+=i.width
W.resize((round(W.width*s),round(h*s))).save(o,quality=80)
P
