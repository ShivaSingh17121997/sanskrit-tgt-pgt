import fitz
d=fitz.open(r"c:\Users\Microsoft\Desktop\sans\sources\official\pyq-scans\up-tgt-2021-sanskrit-TG03-seriesC-adda247-scan.pdf")
print(len(d))
for i in range(len(d)):
    p=d[i];print(i+1,p.rect,len(p.get_text()))
    p.get_pixmap(dpi=130).save(f"p{i+1}.png")
