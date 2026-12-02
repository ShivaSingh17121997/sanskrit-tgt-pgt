import json
la="""1:0 2:2 3:1 4:3 5:1 6:0 7:2 8:1 9:3 10:3 11:3 12:2 13:1 14:2 15:0 16:0 17:3 18:2 19:0 20:2
21:1 22:2 23:0 24:0 25:3 26:2 27:1 28:3 29:0 31:1 32:2 33:1 34:0 35:2 36:3 37:1 38:0 39:2 40:3
41:1 42:0 43:2 44:1 45:3 46:2 47:0 48:3 49:1 50:2 51:3 52:0 53:1 54:2 55:0 56:3 57:2 58:0 59:3 60:1
61:0 62:2 63:3 64:1 65:0 66:2 67:3 68:1 69:1 70:0 71:2 72:3 73:1 74:0 75:2 76:3 77:0 78:2 79:1 80:2
81:3 82:0 83:2 84:1 85:3 86:1 87:2 88:0 89:1 90:3 91:3 92:0"""
lc="""1:2 2:3 3:2 4:0 5:2 6:1 7:2 8:3 9:0 10:1 11:3 12:1 13:2 14:2 15:0 16:1 17:2 18:3 19:3 20:0
21:0 24:1 25:0 27:2 28:0 29:0 30:0 31:1 32:1 33:1 34:2 35:3 36:1 37:3 38:0 39:2 40:1
41:0 42:3 43:0 44:2 45:1 46:3 47:2 48:0 49:3 50:1 51:1 52:2 53:3 54:0 55:2 56:1 57:3 58:0 59:1 60:3
61:1 62:0"""
low={"SKT-LA-0032":"श्लेष vs other; moderately sure","SKT-LA-0039":"mangala type debatable (vastunirdesha vs ashirvada)","SKT-LA-0051":"recalled from text, unsure","SKT-LA-0029":"verse identity recalled, fairly sure","SKT-LC-0059":"attribution to Rajashekhara recalled","SKT-LC-0028":"dating range","SKT-LC-0032":"tradition Shrimala vs others","SKT-LA-0043":"stated order tejas→sharira→puman→Narada; ok"}
A={}
for p,s in (("SKT-LA",la),("SKT-LC",lc)):
    for t in s.split():
        n,a=t.split(":"); k=f"{p}-{int(n):04d}"
        A[k]={"answer":int(a),"confidence":"high"}
for k,v in low.items():
    if k!="SKT-LA-0043": A[k]["confidence"]="low"; A[k]["note"]=v
json.dump(A,open("answers.json","w",encoding="utf8"),ensure_ascii=False,indent=1)
ids=[x["id"] for x in json.load(open("stripped.json",encoding="utf8"))]
print(len(A),len(ids),set(ids)-set(A),set(A)-set(ids))
