# Remplace {{nom}} par la photo en base64 (1000 px de large, JPEG 80) -> fichier unique
import base64,io,re,sys
from PIL import Image
src,dst,photos=sys.argv[1:4]
html=open(src,encoding='utf-8').read()
def data(n):
    im=Image.open(f'{photos}/{n}.jpg')  # pleine résolution (1286 px)
    b=io.BytesIO();im.save(b,'JPEG',quality=84,progressive=True,optimize=True)
    return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
cache={}
html=re.sub(r'\{\{([a-z-]+)\}\}',lambda m:cache.setdefault(m[1],data(m[1])),html)
assert '{{' not in html
open(dst,'w',encoding='utf-8').write(html)
print(dst,len(html)//1024,'Ko')
