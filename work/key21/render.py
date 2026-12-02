import sys, fitz
d = fitz.open(sys.argv[1])
print("pages", d.page_count)
for i in range(d.page_count):
    p = d[i]
    print(i, p.rect, len(p.get_text()))
    p.get_pixmap(dpi=130).save(f"{sys.argv[2]}/p{i}.png")
