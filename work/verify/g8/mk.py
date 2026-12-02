import json
A={1:1,2:3,3:0,4:2,5:2,6:0,7:3,8:1,9:0,10:2,11:1,12:3,13:2,14:0,15:3,16:1,17:3,18:1,19:0,20:2,
21:0,22:2,23:1,24:3,25:3,26:1,27:2,28:0,29:1,30:3,31:0,32:2,33:2,34:0,35:3,36:1,37:0,38:2,39:1,40:3,
41:3,42:0,43:2,44:1,45:1,46:3,47:0,48:2,49:1,50:3,51:0,52:2,53:0,54:2,55:3,56:1,57:3,58:1,59:2,60:0,
61:2,62:0,63:3,64:1,65:1,66:3,67:2,68:0,69:0,70:2,71:3,72:1,73:0,74:3,75:1,76:2,77:2,78:0,79:1,80:3,
81:3,82:1,83:0,84:2,85:1,86:2,87:0,88:3,89:2,90:0,91:3,92:1,93:2,94:1,95:0,96:3,97:3,98:1,99:2,100:0,
101:1,102:0,103:2,104:3,105:0,106:3,107:1,108:2,109:1,110:3,111:0,112:2}
low={8:"लेट् vs लट् form; vah subjunctive",33:"हिमवन्तः: वतुप् and मतुप् both defensible (मतुप् with म->व)",
55:"खच्/ड/खश् for दूरङ्गम unsure",25:"ऋषि traditionally हिरण्यगर्भः प्राजापत्यः; परमेष्ठी also sometimes cited",
44:"शम्बर in 40th year (RV 2.12.11)",18:"त्रिभिः pada vs त्रेधा phrasing",22:"उरुगाय meaning gloss varies",
103:"Atharvaveda has no Aranyaka; ok but question wording",57:"option 0 is a different image from option 3"}
out={}
for i in range(1,113):
    k="SKT-VA-%04d"%i
    d={"answer":A[i],"confidence":"low" if i in low else "high"}
    if i in low:d["note"]=low[i]
    out[k]=d
json.dump(out,open("answers.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
print(len(out))
