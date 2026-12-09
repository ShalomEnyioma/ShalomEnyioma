# fx.py SK WORKDIR SRC OUT CONFIG.json : grade + captions (strip above head) + quick effects + synthesized SFX, one pass
import json,sys,subprocess
SK,W,src,out,cfgp=sys.argv[1:6]; cfg=json.load(open(cfgp))
sys.path.insert(0,SK); import render
caps=cfg.get('captions',True)   # false: SRC is an already rendered edit (reaction videos): effects + sound only
if caps:
    e=json.load(open(W+'/edl.json')); p=e['pieces'][0]; p['_dur']=p['out']-p['in']
    y=cfg.get('caption_y') or int(max(280,e['face']['head_top']-200))
    ass=W+'/caps.ass'; print('captions',render.captions([p],p['words'],y,"Inter Display",76,ass,540,chip=True),'y',y)
F=30; cx,cy=cfg['face_center']; grade=cfg.get('grade') or 'null'
fx=sorted(cfg['effects'],key=lambda f:f['from'])  # {kind: zoom|think, from: frame, to: frame or -1}
cuts=[0]
for f in fx: cuts+= [f['from'], f['to']]
segs=[]; prev=0
for f in fx:
    if f['from']>prev: segs.append((prev,f['from'],None))
    segs.append((f['from'],f['to'],f)); prev=f['to']
if prev!=-1: segs.append((prev,-1,None))
def zoom(i,o,k):
    w=int(1080/k)//2*2; h=int(1920/k)//2*2
    x=min(max(0,cx-w//2),1080-w); yy=min(max(0,cy-h//2),1920-h)
    return f"[{i}]crop={w}:{h}:{x}:{yy},scale=1080:1920:flags=lanczos,setsar=1[{o}]"
vf=[f"[0:v]{grade},split={len(segs)}"+"".join(f"[s{k}]" for k in range(len(segs)))]
for k,(a,b,f) in enumerate(segs):
    end=f":end_frame={b}" if b!=-1 else ""
    vf.append(f"[s{k}]trim=start_frame={a}{end},setpts=PTS-STARTPTS[t{k}]")
    if f is None: vf.append(f"[t{k}]null[v{k}]")
    elif f['kind']=='zoom': vf.append(zoom(f"t{k}",f"v{k}",f.get('scale',1.12)))
    else:
        vf.append(zoom(f"t{k}",f"u{k}",f.get('scale',1.06)))
        vf.append(f"[u{k}]hue=s=0,eq=contrast=1.15:brightness=-0.10,vignette=angle=PI/3.2[v{k}]")
vf.append("".join(f"[v{k}]" for k in range(len(segs)))+f"concat=n={len(segs)}:v=1:a=0,fps=30[vc]")
vf.append(f"[vc]subtitles={ass}:fontsdir=/usr/share/fonts[vout]" if caps else "[vc]null[vout]")
SFX={'whoosh':"anoisesrc=color=pink:d=0.45:a=1,highpass=f=400,lowpass=f=5000,afade=t=in:d=0.28:curve=exp,afade=t=out:st=0.28:d=0.17,volume=3.2",
     'boom':"aevalsrc='0.9*sin(2*PI*(42+70*exp(-t*18))*t)*exp(-t*3.5)':d=1.3:s=48000,volume=0.55",
     'chime':"aevalsrc='0.25*(sin(2*PI*1568*t)+0.6*sin(2*PI*2352*t)+0.3*sin(2*PI*3136*t))*exp(-t*4)':d=1.2:s=48000,volume=1.2"}
af=[];lab=[]
for k,s in enumerate(cfg['sfx']):   # {name, at: seconds}
    ms=int(s['at']*1000); af.append(f"{SFX[s['name']]},aresample=48000,adelay={ms},aformat=channel_layouts=stereo[x{k}]"); lab.append(f"[x{k}]")
af.append("[0:a]aresample=48000,aformat=channel_layouts=stereo[m]")
af.append("[m]"+"".join(lab)+f"amix=inputs={1+len(lab)}:duration=first:normalize=0,alimiter=limit=0.97[aout]")
subprocess.run(["ffmpeg","-nostdin","-v","error","-y","-i",src,"-filter_complex",";".join(vf+af),"-map","[vout]","-map","[aout]",
     "-c:v","libx264","-preset","slow","-crf","17","-profile:v","high","-pix_fmt","yuv420p","-r","30",
     "-c:a","aac","-b:a","192k","-movflags","+faststart",out],check=True)
