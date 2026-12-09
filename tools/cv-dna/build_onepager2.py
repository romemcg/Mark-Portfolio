import html, subprocess, re
src=open('build_pdf2.py').read()
head=src.split("LOGO=")[0]
exec(head)
css+=f'''
@page{{size:A4;margin:0}}@page:first{{margin:0}}
body{{font-size:7.9pt;line-height:1.26}}
.body{{padding:3.2mm 14mm 0}}
h2{{margin:2.6mm 0 1.3mm;font-size:8.6pt}}
.tiles{{display:flex;gap:2mm;margin-top:1.8mm}}.tiles div{{flex:1;border:1px solid {LINE};border-top:1.2mm solid {ACC};background:{TINT};border-radius:1.6mm;padding:1.2mm 2mm}}
.tiles b{{display:block;font-family:SG;font-size:12pt;color:{ACC};line-height:1.1}}.tiles span{{font-size:6.8pt;color:{SOFT};line-height:1.15;display:block}}.tiles i{{font-style:normal;font-family:SG;font-weight:700;font-size:6.4pt;color:{INK};letter-spacing:.6px}}
.job{{margin-top:1.8mm}}
.sm{{margin-top:.6mm}}
'''
LOGO={'Terminus Group':('terminus.png',True),'Aldar Properties PJSC':('aldar.png',False),'Disrupt-X DMCC':('disruptx.png',False),'Samsung Electro-Mechanics':('samsung.png',False)}
J=d.EXPERIENCE
NB={'Terminus Group':1,'Aldar Properties PJSC':2,'Disrupt-X DMCC':1,'Samsung Electro-Mechanics':1}
def job(j):
    f,dk=LOGO[j['company']]
    n=f'<div class="jn">{b(j["note"])}</div>' if j["note"] else ''
    li=''.join(f'<li>{b(x)}</li>' for x in j['bullets'][:NB[j['company']]])
    return (f'<div class="job"><div class="jt0"><div class="logo{" dk" if dk else ""}"><img src="img/{f}" alt="{b(j["company"])} logo"></div>'
      f'<div class="jx"><div class="jh"><div class="co">{b(j["company"].upper())} <span>| {b(j["place"])}</span></div><div class="dt">{b(j["dates"])}</div></div>'
      f'<div class="jt">{b(j["title"])}</div>{n}</div></div><ul>{li}</ul></div>')
tiles='<div class="tiles">'+''.join(f'<div><b>{v}</b><span>{b(l)}</span><i>{w.upper()}</i></div>' for v,l,w in d.RESULTS)+'</div><p class="note">Figures are approximate, shared outcomes delivered with cross-functional teams and vendors.</p>'
work=[('blueprint','Aldar','Smart City Solution Blueprint'),('alwasl','Disrupt-X','Al Wasl Residence'),('golf','Disrupt-X','Emirates Golf Club'),('ghurair','Disrupt-X','Al Ghurair Centre')]
strip=''.join(f'<figure><img src="img/{i}.jpg" alt="{b(c)}"><figcaption><b>{o}</b> | {b(c)}</figcaption></figure>' for i,o,c in work)
pimg={'CareerOS':'careeros-cv','Smart City Intelligence Hub':'hub-home','LIFE OS and LIKARO':'lifeos-today'}
proj=''.join(f'<div class="proj"><img src="img/{pimg[k]}.jpg" alt="{b(k)} screenshot"><p><b>{b(k)}.</b> {b(v)}</p></div>' for k,v in d.PROJECTS[:2])
edl={'Master of Business Administration, with Distinction':'pcu.png','Bachelor of Science in Electronics Engineering':'ub.png'}
ed=''.join(f'<div class="ed"><div class="logo"><img src="img/{edl[a]}" alt="{b(s)} logo"></div><div><b>{b(a)}</b><br><span>{b(s)} | {b(y)}</span></div></div>' for a,s,y in d.EDUCATION)
lic=''.join(f'<li>{b(x)}</li>' for x in d.LICENCES);cert=''.join(f'<li>{b(x)}</li>' for x in d.CERTS)
cert3=''.join(f'<li>{b(x)}</li>' for x in d.CERTS[:2]+d.CERTS[4:])
comp=''.join(f'<div><b>{b(k)}:</b> {b(v)}</div>' for k,v in d.COMPETENCIES[:2])
ind=f'<div class="job"><div class="jh"><div class="co" style="font-size:8.4pt">{b(d.INDEPENDENT[0])}</div><div class="dt">{d.INDEPENDENT[1]}</div></div></div>'
doc=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{d.NAME} One-Pager</title><style>{css}</style></head><body>
<div class="hdr"><div class="art" role="img" aria-label="Digital twin platform illustration"></div><div class="top"><img class="ph" src="photo.jpg" alt="Portrait of {d.NAME}"><div><h1>{d.NAME}</h1><div class="rule"></div><div class="ttl">{b(d.HEADLINE)}</div><div class="sub">{b(d.SUBLINE)}</div><div class="pills">{''.join('<span>'+b(x.strip())+'</span>' for x in d.CREDS.split('·'))}</div></div></div><div class="bar">{' &nbsp;|&nbsp; '.join(b(c) for c in d.CONTACT)}</div></div>
<div class="body"><h2 style="margin-top:0">Professional Summary</h2><p>{b(d.SUMMARY)}</p>{tiles}
<h2>Experience Highlights</h2>{''.join(job(x) for x in J)}{ind}
<h2>Selected Client Work</h2><div class="strip">{strip}</div>
<h2>Selected Projects and AI Builds (personal, not employment)</h2>{proj}
<div class="row"><div><h2>Education</h2>{ed}</div><div><h2>Licences and Certifications</h2><ul class="sm">{lic}{cert3}</ul></div></div>
</div></body></html>'''
open('op2.html','w').write(doc)
subprocess.run(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--no-pdf-header-footer','--export-tagged-pdf','--allow-file-access-from-files','--print-to-pdf=op2.pdf','file:///home/claude/work/op2.html'],check=True,capture_output=True)
