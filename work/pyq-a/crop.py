import fitz
d=fitz.open(r"c:\Users\Microsoft\Desktop\sans\sources\official\pyq-scans\up-tgt-2021-sanskrit-TG03-seriesC-adda247-scan.pdf")
for i in range(4,18):
    p=d[i]; r=p.rect; W=r.width; H=r.height
    for ci,(x0,x1) in enumerate([(0,W*0.56),(W*0.44,W)]):
        for ri,(y0,y1) in enumerate([(H*0.08,H*0.52),(H*0.46,H*0.95)]):
            p.get_pixmap(dpi=220,clip=fitz.Rect(x0,y0,x1,y1)).save(f"c{i+1:02d}_{'LR'[ci]}{ri}.png")
