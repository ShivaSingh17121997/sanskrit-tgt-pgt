import json,glob
src=""
for f in ["a5","a6","a7","a8","a9","a10","a11","a12","a13","a14","a15"]:
    src+=open(f"parts/{f}.py",encoding="utf8").read()+"\n"
src=src.replace('Q=[]\n','',1) if False else src
g={}
exec(open("parts/a5.py",encoding="utf8").read(),g)
for f in ["a6","a7","a8","a9","a10","a11","a12","a13","a14","a15"]:
    exec(open(f"parts/{f}.py",encoding="utf8").read(),g)
Q=g["Q"]
# Q10, Q14: verse set apart
for d in Q:
    if d["qno"]==10:
        d["quote"]="महौजसो मानधना धनार्चिता\nधनुर्भृतः संयति लब्धकीर्तयः।"; d["question"]="इत्यत्र ‘संयति’ पदे किं रूपम् ?"
    if d["qno"]==14:
        d["quote"]="“आशाबन्धः कुसुमसदृशं प्रायशो ह्यङ्गनानां\nसद्यःपाति प्रणयिहृदयं विप्रयोगे रुणद्धि॥”"; d["question"]="इतीयं सूक्तिर्विद्यते"
Q.sort(key=lambda d:d["qno"])
# reorder keys
out=[]
for d in Q:
    o={"qno":d["qno"]}
    if "quote" in d:o["quote"]=d["quote"]
    o["question"]=d["question"];o["options"]=d["options"]
    if "unclear" in d:o["unclear"]=d["unclear"]
    out.append(o)
nos=[d["qno"] for d in out]
print(len(out),sorted(set(range(1,126))-set(nos)),[n for n in nos if nos.count(n)>1])
print([d["qno"] for d in out if "unclear" in d],[d["qno"] for d in out if len(d["options"])!=4])
json.dump(out,open("paper.json","w",encoding="utf8"),ensure_ascii=False,indent=1)
