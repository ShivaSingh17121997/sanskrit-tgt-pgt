import json
d=json.load(open('stripped.json',encoding='utf8'))
ans="""0 2 1 3 2 0 0 1 2 0
3 1 3 1 0 2 3 1 0 2
3 1 0 2 1 3 2 0 3 1
0 2 1 3 0 2 2 1 3 0
3 1 2 3 1 0 2 3 0 1
3 0 2 2 1 2 0 1 3 0
2 1 3 0 0 0 1 3 2 0
1 3 0 2 3 1 1 3 0 2
2 3 0 1 3 0 1 2 3 1
2 0 3 1 2 0
0 1 2 3 1 2 0 3 1 2
3 0 2 1 3 1 2 0 3 1
0 2 3 1 2 3 0 1 2 0
1 2 3 2 1 0 2 1 0 3
2 1 0 3 2 2 0 3 0 1 3 1""".split()
ans=[int(x) for x in ans]
assert len(ans)==len(d),(len(ans),len(d))
notes={
'SKT-BA-0003':'Henry Sweet vs others for samanvaya theory; recall uncertain',
'SKT-BA-0007':'Flawed: both Sanskrit (0) and Greek (1) are antarmukhi inflecting languages',
'SKT-BA-0024':'asura degradation is arthapakarsha; no such option; arthadesha closest',
'SKT-BA-0030':'fisherman speaks Magadhi per tradition; some editions differ',
'SKT-BA-0074':'ambiguous: nashchapadantasya jhali also yields nasal context; parasavarna chosen',
'SKT-BA-0073':'vaa padantasya also relevant to parasavarna option; chose mo anusvaarah',
'SKT-BA-0061':'Flawed: both vriddhirechi and etyedhatyuthsu apply; apavada etyedhatyuthsu chosen',
'SKT-BA-0043':None,
'SKT-BA-0072':'sh to chh also via shashchho ati; stuna shchuna precedes',
'SKT-PA-0030':'dhanikah via than; ok',
'SKT-PA-0047':'kumari: vayasi prathame ngip; some texts ngish',
'SKT-PA-0046':'nartaki via shid-gaura-adibhyash ca (ngish) assumed',
'SKT-PA-0031':'tva vs tal; question asks for tva',
'SKT-BA-0005':'terminology: agglutinative = ashlisht yogatmak assumed',
'SKT-BA-0021':'could be metathesis vs assimilation debate',
'SKT-BA-0050':None,
}
low={'SKT-BA-0003','SKT-BA-0007','SKT-BA-0024','SKT-BA-0030','SKT-BA-0074','SKT-BA-0073','SKT-BA-0061','SKT-BA-0072','SKT-PA-0047','SKT-PA-0046','SKT-PA-0031','SKT-BA-0021'}
out={}
for q,a in zip(d,ans):
    i=q['id']; e={'answer':a,'confidence':'low' if i in low else 'high'}
    if notes.get(i): e['note']=notes[i]
    out[i]=e
json.dump(out,open('answers.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
print(len(out),sum(v['confidence']=='low' for v in out.values()))
