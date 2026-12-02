import json
KA=[2,1,0,1,3,2,0,1,0,1,3,2,0,2,1,3,3,0,2,1,1,2,3,2,0,3,0,2,2,0,1,3,2,1,2,1,0,2,1,0,3,1,3,0,1,2,0,1,0,3,3,2,1,2,3,1,0,3,1,0,3,1,2,3,2,1,0,2,3,0,1,2,3,2,0,3]
KA=[2,1,0,1,3,2,0,1,0,1, 3,2,0,2,1,3,3,0,2,1, 1,2,3,2,0,3,0,2,2,0, 1,3,2,2,1,0,2,1,0,3, 1,3,0,1,2,0,1,0,3,2, 3,2,1,2,3,1,0,3,1,0, 3,1,2,3,2,1,0,2,3,0, 1,2,3,2,0,3]
KB=[2,0,3,0,1,3,0,2,2,0, 3,1,1,3,0,2,2,0,3,1, 1,3,0,2,2,0,3,1,1,3, 0,2,2,0,3,1,1,3,0,2, 2,0,3,1,1,3,0,2,2,0, 3,1,1,3,0,2,2,0,3,1, 1,3,0,2,3,0,3,1,1,3, 2,2,2,0,3,1,1,3,0,2, 2,0,3,1,1,3,0,2,2,0, 3,1,1,3,0,2]
assert len(KA)==76 and len(KB)==96,(len(KA),len(KB))
q=json.load(open('stripped.json',encoding='utf-8'))
low={"SKT-KA-0006":"recall 'दारुणो लक्ष्मीमदः'","SKT-KA-0016":"unsure of text","SKT-KA-0017":"unsure","SKT-KA-0018":"unsure","SKT-KA-0050":"minister identity unsure","SKT-KA-0051":"story detail unclear; question possibly flawed","SKT-KA-0062":"कदम्ब=समूह; 'वृक्षविशेषः' also plausible","SKT-KB-0011":"unsure","SKT-KB-0017":"unsure whether यम=twins","SKT-KB-0018":"source unsure","SKT-KB-0035":"Anasuya vs Priyamvada","SKT-KB-0065":"Rama vs Tamasa","SKT-KB-0074":"unsure","SKT-KB-0076":"Bhagirathi vs Tamasa","SKT-KB-0083":"Tamasa accompanies Sita; Vasanti is with Rama; wording odd","SKT-KB-0008":"mallinatha gloss; option 3 correct-ish","SKT-KB-0013":"वर्णी=ब्रह्मचारी"}
vals={}
for p,L in(("KA",KA),("KB",KB)):
    for i,v in enumerate(L,1): vals["SKT-%s-%04d"%(p,i)]=v
out={}
for it in q:
    d={"answer":vals[it["id"]],"confidence":"high"}
    if it["id"] in low: d["confidence"]="low"; d["note"]=low[it["id"]]
    out[it["id"]]=d
json.dump(out,open('answers.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(len(out),sum(1 for v in out.values() if v["confidence"]=="low"))
