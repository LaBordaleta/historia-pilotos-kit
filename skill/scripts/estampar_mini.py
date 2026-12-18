"""Pone los logos del mono de Ferrari sobre mini_fer_a y mini_fer_b, con las sombras de la tela. Coordenadas sobre 1500 px de ancho."""
import json,glob
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
n=json.load(open('numeros.json'))
import os
_c=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','config.local.json'),encoding='utf8'))
R=os.path.join(os.path.dirname(_c['motor']),'logos')+'/'
def rec(i): return i.crop(i.getbbox())
hp=rec(Image.open(R+'patro_hp.png').convert('RGBA'));s=hp.size[0]
disc=Image.new('RGBA',(int(s*1.1),)*2,(0,0,0,0));ImageDraw.Draw(disc).ellipse((0,0,disc.size[0]-1,disc.size[1]-1),fill='white');disc.alpha_composite(hp,(int(s*.05),)*2)
shell=rec(Image.open(R+'patro_shell.png').convert('RGBA'))
bw=shell.resize((shell.width,shell.height))
uni=rec(Image.open(R+'patro_unicredit.png').convert('RGBA'));a=np.asarray(uni).copy()
osc=a[...,:3].max(-1)<90;a[osc,:3]=255;
rojo=(a[...,0]>150)&(a[...,1]<90);a2=a.copy();a2[rojo,:3]=(255,255,255);a2[(a[...,1]>180)&(a[...,0]>180)&~osc,:3]=(214,35,38);uni=Image.fromarray(a2)
esc=rec(Image.open(R+'ferrari_escudo.png').convert('RGBA'))
L={'hp':disc,'shell':shell,'uni':uni,'esc':esc}
P={'mini_fer_a':[('hp',385,408,62,-3),('shell',386,474,56,-3),('esc',572,428,60,3),('uni',566,497,96,3),('hp',494,600,108,0),('esc',330,580,36,-14)],
   'mini_fer_b':[('hp',318,402,62,-3),('shell',318,468,56,-3),('esc',487,412,60,3),('uni',483,482,96,3),('hp',396,596,112,0),('esc',590,572,36,12)]}
for k,l in P.items():
    im=Image.open(glob.glob(f'imagenes/{n[k]:04d}.*')[0]).convert('RGB');W=im.width;f=W/1500
    for (lo,x,y,w,g) in l:
        g_=L[lo];w=int(w*f);q=g_.resize((w,int(w*g_.height/g_.width)),Image.LANCZOS)
        B=int(6*f);c=Image.new('RGBA',(q.width+2*B,q.height+2*B),(0,0,0,0));c.paste(q,(B,B),q)
        if lo in('hp','esc','shell'):
            al=c.split()[3].filter(ImageFilter.MaxFilter(2*int(1.1*f)+1));b=Image.new('RGBA',c.size,(28,16,18,255));b.putalpha(al);b.alpha_composite(c);c=b
        c=c.rotate(-g,expand=True,resample=Image.BICUBIC)
        X,Y=int(x*f-c.width/2),int(y*f-c.height/2)
        z=np.asarray(im.crop((X,Y,X+c.width,Y+c.height))).astype(float)
        lum=z.max(-1);som=np.clip(lum/np.percentile(lum,60),.45,1.08)
        som=np.asarray(Image.fromarray((som*200).clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6)))/200.
        c=np.asarray(c).astype(float);al=c[...,3:]/255
        out=z*(1-al)+(c[...,:3]*som[...,None]).clip(0,255)*al
        im.paste(Image.fromarray(out.clip(0,255).astype('uint8')),(X,Y))
    im.resize((1920,1080),Image.LANCZOS).save(f'publico/img/{k}.jpg',quality=94)
