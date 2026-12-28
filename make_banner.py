from PIL import Image, ImageDraw, ImageFont
W,H=1280,640
img=Image.new('RGB',(W,H),(13,15,18)); d=ImageDraw.Draw(img)
for y in range(H):
    t=y/H; d.line([(0,y),(W,y)],fill=(int(23-10*t),int(26-11*t),int(32-14*t)))
# droplet
cx,cy,r=210,300,95
d.polygon([(cx,cy-170),(cx-78,cy+30),(cx+78,cy+30)],fill=(229,72,77))
d.ellipse([cx-r,cy-45,cx+r,cy+145],fill=(229,72,77))
d.ellipse([cx-38,cy+18,cx+6,cy+88],fill=(255,138,142))
def font(sz,bold=True):
    paths=["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
    for p in paths:
        try: return ImageFont.truetype(p,sz)
        except: pass
    return ImageFont.load_default()
d.text((380,190),"blood-playground",font=font(68),fill=(232,234,237))
d.text((384,292),"Try the Blood programming language in your browser",font=font(29,False),fill=(154,163,175))
d.text((384,342),"Verified examples · shareable links · no server",font=font(27,False),fill=(154,163,175))
d.rounded_rectangle([384,420,1150,486],radius=33,fill=(27,31,38),outline=(229,72,77),width=2)
d.text((420,438),"sachin-ai-tech.github.io/blood-playground",font=font(25),fill=(255,179,182))
img.save('/home/hatch/workspace/blood-playground/assets/banner.png')
print('saved')
