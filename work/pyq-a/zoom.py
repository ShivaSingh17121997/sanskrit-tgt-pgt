import fitz, sys
d=fitz.open(r"c:\Users\Microsoft\Desktop\sans\sources\official\pyq-scans\up-tgt-2021-sanskrit-TG03-seriesC-adda247-scan.pdf")
pg,x0,y0,x1,y1,out=int(sys.argv[1]),*map(float,sys.argv[2:6]),sys.argv[6]
dpi=int(sys.argv[7]) if len(sys.argv)>7 else 350
p=d[pg-1]; r=p.rect
p.get_pixmap(dpi=dpi,clip=fitz.Rect(x0*r.width,y0*r.height,x1*r.width,y1*r.height)).save(out)
