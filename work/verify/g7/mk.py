import json
lb=[1,0,0,2,3,0,1,2,1,2,3,0,2,3,0,1,2,0,1,0,1,2,0,3,1,0,2,1,0,2,3,1,2,1,1,0,3,0,3,3,1,2,3,0,1,0,1,2,3,2,1,2,0,3,0,3,2,3,0,1,3,3,2,0,1,3,1,2,0,3,0,2,2,3,1,0,1,2,1,0]
sa=[0,1,2,3,0,1,2,3,0,1,2,3,0,1,3,2,1,2,3,1,1,0,2,3,0,0,3,0,3,0,3,2,2,1,1,3,2,0,2,0,
0,1,2,3,2,1,3,2,0,0,1,1,1,3,3,1,2,3,0,1,3,1,3,0,3,3,1,2,0,1,3,0,0,2,1,0,3,3,0,2,3,1,2,1]
assert len(lb)==80 and len(sa)==84
# fix LB 49..: recheck positions
lb_fix={49:3,50:2,51:1,52:2,53:0,54:3,55:0,56:3,57:2,58:3,59:0,60:1}
out={}
for i,a in enumerate(lb,1): out[f"SKT-LB-{i:04d}"]={"answer":lb_fix.get(i,a)}
for i,a in enumerate(sa,1): out[f"SKT-SA-{i:04d}"]={"answer":a}
low={"SKT-LB-0016":"Dushyanta type disputed (dhiralalita vs dhirodatta)","SKT-LB-0026":"unsure of guest named","SKT-LB-0035":"unsure which woman","SKT-LB-0036":"unsure of item","SKT-LB-0049":"unsure","SKT-LB-0052":"unsure of reason","SKT-LB-0051":"act uncertain","SKT-LB-0012":"nav-malika vs madhavi","SKT-SA-0065":"verse's alankara per KP uncertain","SKT-SA-0079":"unsure whom Anandavardhana means by suri","SKT-SA-0057":"tulya-type words: arthi vs shrauti","SKT-LB-0048":"act number unsure"}
for k,v in out.items():
    if k in low: v["confidence"]="low"; v["note"]=low[k]
    else: v["confidence"]="high"
json.dump(out,open("answers.json","w"),ensure_ascii=False,indent=1)
print(len(out),sum(1 for v in out.values() if v["confidence"]=="low"))
