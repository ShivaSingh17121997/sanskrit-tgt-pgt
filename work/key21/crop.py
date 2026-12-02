import fitz
d = fitz.open("sources/official/answer-keys/t21b.pdf")
p = d[2]
W, H = p.rect.width, p.rect.height
p.get_pixmap(dpi=220, clip=fitz.Rect(W*0.14, H*0.08, W*0.44, H*0.97)).save("work/key21/c2L.png")
p.get_pixmap(dpi=220, clip=fitz.Rect(W*0.55, H*0.08, W*0.85, H*0.97)).save("work/key21/c2R.png")
