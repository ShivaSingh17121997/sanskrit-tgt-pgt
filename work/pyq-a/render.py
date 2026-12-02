import fitz, sys
d=fitz.open(r"c:\Users\Microsoft\Desktop\sans\sources\official\pyq-scans\up-tgt-2021-sanskrit-TG03-seriesC-adda247-scan.pdf")
print(len(d))
for i,p in enumerate(d):
    print(i, p.rect)
    p.get_pixmap(dpi=110).save(f"p{i+1:02d}.png")
