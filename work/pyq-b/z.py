import fitz,sys
d=fitz.open(r'c:\Users\Microsoft\Desktop\sans\sources\official\pyq-scans\up-tgt-2021-sanskrit-TG03-seriesC-adda247-scan.pdf')
pg,x0,y0,x1,y1,out=int(sys.argv[1]),*map(float,sys.argv[2:6]),sys.argv[6]
p=d[pg-1];r=p.rect
p.get_pixmap(dpi=300,clip=fitz.Rect(r.width*x0,r.height*y0,r.width*x1,r.height*y1)).save(out)
