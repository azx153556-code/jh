from PIL import Image,ImageOps,ImageFilter,ImageEnhance
from pathlib import Path
import json,re
root=Path('../generated_images');out=Path('public/snowfall/photos')
sheets=[
('d0c43d5e-5885-4808-bd25-ac11b370a5d3',['exterior','lobby','corridor','room307']),
('e53e9630-3673-4618-be10-0e68cba58a0b',['desk','security','staff','restaurant']),
('ddc779d4-7623-4595-bade-c62ac7ec7f2c',['service','utility','suite','lounge']),
('385b0bc5-f232-4d54-b995-f230eaa6a7c7',['office','storage','backdoor','terrace']),
('bb2b8bc1-4404-4de1-a14a-360e570686b4',['meeting','stairs','police','dawn']),
('a5b409b1-5939-46fe-b33a-9e1ce44a53f5',['p1','p2','p3','p4']),
('f47057f6-dd69-4b93-80d4-6391d46167b1',['p5','p6','p7','p8']),
('266d8bd6-5180-4bda-b221-9f703aaa8c14',['p9','p10','p11','p12']),
('ad8ea563-e4d4-49ee-81d0-95be3392c2b7',['portrait-a','portrait-b','deskphone','evidence-table'])]
# Each generated panel is cropped independently, retaining its original framing.
raw={}
for uid,names in sheets:
 im=Image.open(root/('exec-'+uid+'.png')).convert('RGB');w,h=im.size
 for j,n in enumerate(names):
  x,y=j%2,j//2;pic=im.crop((x*w//2+2,y*h//2+2,(x+1)*w//2-2,(y+1)*h//2-2))
  # The background is intentionally defocused outside the original photograph. All interactive props
  # remain inside the original image, so no generated content is clipped or distorted.
  # For portraits, use an unmodified square as the character image.
  raw[n]=pic
  if re.fullmatch(r'p\d+|portrait-[ab]',n):
   pic.thumbnail((720,720));pic.save(out/(n+'.webp'),quality=87);continue
  canvas=ImageEnhance.Brightness(ImageOps.fit(pic,(1280,720)).filter(ImageFilter.GaussianBlur(28))).enhance(.4)
  fg=ImageOps.contain(pic,(1280,720),Image.Resampling.LANCZOS);left=(1280-fg.width)//2;top=(720-fg.height)//2;canvas.paste(fg,(left,top));canvas.save(out/(n+'.webp'),quality=88)
# Back door tile puzzle uses four real portions of the same photograph.
src=raw['backdoor'];w,h=src.size
for k,n in enumerate(['상단 창','문틀','바닥','매트']):
 x,y=k%2,k//2;im=src.crop((x*w//2,y*h//2,(x+1)*w//2,(y+1)*h//2));im.save(out/('tile-'+n+'.webp'),quality=87)
# Coordinates refer to the cropped source panel. Convert to exact display-canvas percentages.
regions={
'desk':[(45,79),(13,58),(88,71)],
'deskphone':[(73,74),(42,49),(24,73)],
'lobby':[(52,35),(72,61),(90,69)],
'corridor':[(90,67),(13,22),(17,73)],
'utility':[(20,39),(54,60),(81,76)],
'security':[(57,26),(43,79),(78,67)],
'restaurant':[(14,54),(72,75),(90,17)],
'lounge':[(20,72),(59,64),(87,75)],
'service':[(15,21),(19,43),(42,72)],
'backdoor':[(60,16),(61,82),(78,51)],
'office':[(35,76),(80,61),(83,43)],
'suite':[(29,79),(64,80),(78,49)],
'staff':[(72,27),(42,33),(70,51)],
'storage':[(80,48),(77,27),(35,66)],
'meeting':[(31,62),(71,62),(72,81)],
'evidence-table':[(21,53),(50,77),(83,52)]
}
mapping={}
for name,pts in regions.items():
 im=raw[name];w,h=im.size;ratio=min(1280/w,720/h);fw,fh=round(w*ratio),round(h*ratio);left,top=(1280-fw)/2,(720-fh)/2
 mapping[name]=[[round((left+fw*x/100)/1280*100,2),round((top+fh*y/100)/720*100,2)] for x,y in pts]
# save normalized positions used by content and crop each pin nearby for inspection.
Path('lib/snowfall-regions.ts').write_text('export const regions:Record<string,[number,number][]> = '+json.dumps(mapping,ensure_ascii=False)+'\n')
# Parse chapter A/B assignments in order without reading case identity.
s=Path('lib/snowfall-content.ts').read_text()
photos=re.findall(r'\b[AB]:\{photo:\x27([^\x27]+)\x27,docs:',s)
assert len(photos)==24,len(photos)
for i,name in enumerate(photos):
 scene=Image.open(out/(name+'.webp'));w,h=scene.size
 for k,(x,y) in enumerate(mapping[name]):
  cx,cy=x*w/100,y*h/100;bw,bh=w*.37,h*.42
  box=(max(0,int(cx-bw/2)),max(0,int(cy-bh/2)),min(w,int(cx+bw/2)),min(h,int(cy+bh/2)))
  crop=scene.crop(box);crop.save(out/(f'c{i//2+1}-{"ab"[i%2]}-{k+1}.webp'),quality=90)
print('Photo files',len(list(out.glob('*.webp'))),'calibrated role views',len(photos))
