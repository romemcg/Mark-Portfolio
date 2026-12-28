import os, html, subprocess, cvdata as d
b=html.escape
INK="#0D1628";ACC="#185CD6";SOFT="#4A566C";TINT="#EDF1F8";BG="#070E1C";LINE="#C9D3E6"
css=f'''
@font-face{{font-family:SG;src:url(fonts/space-grotesk-latin-700-normal.woff2);font-weight:700}}
@font-face{{font-family:SG;src:url(fonts/space-grotesk-latin-500-normal.woff2);font-weight:500}}
@font-face{{font-family:PF;src:url(fonts/playfair-display-latin-600-normal.woff2);font-weight:600}}
@font-face{{font-family:DM;src:url(fonts/dm-sans-latin-400-normal.woff2);font-weight:400}}
@font-face{{font-family:DM;src:url(fonts/dm-sans-latin-500-normal.woff2);font-weight:500}}
@font-face{{font-family:DM;src:url(fonts/dm-sans-latin-700-normal.woff2);font-weight:700}}
@font-face{{font-family:DM;src:url(fonts/dm-sans-latin-400-italic.woff2);font-weight:400;font-style:italic}}
@page{{size:A4;margin:12mm 0 12mm 0}}@page:first{{margin:0 0 12mm 0}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:DM,sans-serif;font-size:8.25pt;line-height:1.28;color:{INK};-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.hdr{{position:relative;overflow:hidden;background:radial-gradient(ellipse at 85% 40%,#0B2250 0,#070E1C 62%);color:#E8F0FC;border-bottom:1.2mm solid {ACC}}}
.hdr .top{{display:flex;gap:5mm;align-items:center;padding:6mm 0 4mm 14mm;height:36mm;width:74%;position:relative;z-index:2}}
.hdr .art{{position:absolute;right:0;top:0;bottom:0;width:100mm;background:url(img/art.png) right 2mm center/auto 92%  no-repeat;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 38%),linear-gradient(180deg,transparent 0,#000 18%,#000 70%,transparent 100%);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,transparent 0,#000 38%),linear-gradient(180deg,transparent 0,#000 18%,#000 70%,transparent 100%);mask-composite:intersect;opacity:.9}}
.hdr img.ph{{width:22mm;height:22mm;border-radius:50%;object-fit:cover;border:1.5px solid #60A5FA;flex:none}}
.hdr h1{{font-family:PF,serif;font-weight:600;font-size:17.5pt;line-height:1.1;white-space:nowrap}}
.hdr .rule{{width:11mm;height:.7mm;background:#60A5FA;margin:1.6mm 0 1.6mm}}
.hdr .ttl{{font-family:SG,sans-serif;font-weight:700;font-size:10.6pt;letter-spacing:.5px;text-transform:uppercase;color:#fff;line-height:1.15}}
.hdr .sub{{font-family:SG,sans-serif;font-weight:500;font-size:7pt;color:#60A5FA;margin-top:1.1mm;letter-spacing:.1px}}
.pills{{display:flex;gap:1.6mm;margin-top:1.8mm}}.pills span{{border:1px solid #3B6FD0;background:rgba(20,48,95,.55);border-radius:3mm;padding:.5mm 2.4mm;font-size:7pt;color:#DCE8FB}}
.hdr .bar{{position:relative;z-index:2;background:linear-gradient(90deg,rgba(7,14,28,.55),rgba(7,14,28,.15));border-top:1px solid rgba(96,165,250,.28);padding:1.9mm 14mm;font-size:8pt;color:#E8F0FC}}
.body{{padding:4mm 14mm 0}}
h2{{break-after:avoid;font-family:SG,sans-serif;font-weight:700;font-size:9pt;letter-spacing:1.1px;text-transform:uppercase;color:{ACC};border-bottom:1px solid {LINE};padding-bottom:.8mm;margin:3.2mm 0 1.6mm}}
p,li{{text-align:justify;hyphens:none}}
.res{{border:1px solid {LINE};background:{TINT};border-radius:2mm;padding:2mm 3mm;margin-top:2.4mm;font-size:8.6pt}}.res b{{font-family:SG;color:{ACC};font-size:9.4pt}}
.note{{font-size:7.1pt;color:{SOFT};margin-top:1.2mm;font-style:italic}}
.comp div{{margin-bottom:.9mm;text-align:justify}}.comp b{{font-family:SG;font-weight:700;color:{INK}}}
.job{{margin-top:2.2mm}}.keep{{break-inside:avoid}}
.jt0{{display:flex;gap:3mm;align-items:center;break-after:avoid}}
.logo{{width:13mm;height:10mm;flex:none;border:1px solid {LINE};border-radius:1.6mm;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden}}
.logo img{{max-width:11.4mm;max-height:8.4mm;object-fit:contain}}.logo.dk{{background:#0B1B3A}}
.jh{{display:flex;justify-content:space-between;align-items:baseline}}.jx{{flex:1}}
.jh .co{{font-family:SG;font-weight:700;font-size:9.6pt;color:{INK}}}.jh .co span{{font-family:DM;font-weight:400;color:{SOFT};font-size:8pt}}
.jh .dt{{font-family:SG;font-weight:500;font-size:8.4pt;color:{ACC}}}
.jt{{font-weight:700;color:{ACC};font-size:8.7pt}}.jn{{font-style:italic;color:{SOFT};font-size:7.7pt}}
ul{{list-style:none;margin-top:1mm}}li{{break-inside:avoid;position:relative;padding-left:3.4mm;margin-bottom:.7mm}}
li:before{{content:"";position:absolute;left:.6mm;top:1.5mm;width:1.2mm;height:1.2mm;background:{ACC};border-radius:50%}}
.strip{{display:flex;gap:3mm;margin-top:1mm}}.strip figure{{flex:1}}.strip img{{width:100%;height:8mm;object-fit:cover;border-radius:1.6mm;border:1px solid {LINE};display:block}}
figcaption{{font-size:7.1pt;color:{SOFT};margin-top:.8mm;line-height:1.2}}figcaption b{{color:{INK}}}
.proj{{display:flex;gap:3mm;margin-bottom:1.4mm;break-inside:avoid}}.proj img{{width:21mm;height:12.5mm;object-fit:cover;border-radius:1.6mm;border:1px solid {LINE};flex:none}}.proj p{{font-size:8.2pt}}
.kv{{margin-bottom:.9mm;text-align:justify}}.kv b{{font-family:SG;font-weight:700;color:{INK}}}
.ed{{display:flex;gap:3mm;align-items:center;margin-bottom:1.6mm;break-inside:avoid}}.ed .logo{{width:11mm;height:11mm}}.ed .logo img{{max-width:9.4mm;max-height:9.4mm}}.ed b{{color:{INK}}}.ed span{{color:{SOFT}}}
.row{{display:flex;gap:6mm}}.row>div{{flex:1}}.sm li{{margin-bottom:.4mm}}
'''
LOGO={'Terminus Group':('terminus.png',True),'Aldar Properties PJSC':('aldar.png',False),'Disrupt-X DMCC':('disruptx.png',False),'Samsung Electro-Mechanics':('samsung.png',False)}
def job(j):
    f,dk=LOGO[j['company']]
    n=f'<div class="jn">{b(j["note"])}</div>' if j["note"] else ''
    first=f'<ul><li>{b(j["bullets"][0])}</li></ul>'
    li=''.join(f'<li>{b(x)}</li>' for x in j['bullets'][1:])
    return (f'<div class="job"><div class="keep"><div class="jt0"><div class="logo{" dk" if dk else ""}"><img src="img/{f}" alt="{b(j["company"])} logo"></div>'
      f'<div class="jx"><div class="jh"><div class="co">{b(j["company"].upper())} <span>| {b(j["place"])}</span></div><div class="dt">{b(j["dates"])}</div></div>'
      f'<div class="jt">{b(j["title"])}</div>{n}</div></div>{first}</div><ul style="margin-top:0">{li}</ul></div>')
comp=''.join(f'<div><b>{b(k)}:</b> {b(v)}</div>' for k,v in d.COMPETENCIES)
res='<p class="res"><strong>Selected results:</strong> '+'; '.join(f'<b>{v}</b> {b(l)} ({w})' for v,l,w in d.RESULTS)+'. Figures are approximate, shared outcomes delivered with cross-functional teams and vendors.</p>'
work=[('blueprint','Aldar','Smart City Solution Blueprint'),('alwasl','Disrupt-X','Al Wasl Residence, environmental monitoring'),('golf','Disrupt-X','Emirates Golf Club, monitoring and asset tracking'),('ghurair','Disrupt-X','Al Ghurair Centre, monitoring and asset tracking')]
strip=''.join(f'<figure><img src="img/{i}.jpg" alt="{b(c)}"><figcaption><b>{o}</b> | {b(c)}</figcaption></figure>' for i,o,c in work)
pimg={'CareerOS':'careeros-cv','Smart City Intelligence Hub':'hub-home','LIFE OS and LIKARO':'lifeos-today'}
proj=''.join(f'<div class="proj"><img src="img/{pimg[k]}.jpg" alt="{b(k)} screenshot"><p><b>{b(k)}.</b> {b(v)}</p></div>' for k,v in d.PROJECTS)
sk=''.join(f'<div class="kv"><b>{b(k)}:</b> {b(v)}</div>' for k,v in d.SKILLS)
edl={'Master of Business Administration, with Distinction':'pcu.png','Bachelor of Science in Electronics Engineering':'ub.png'}
ed=''.join(f'<div class="ed"><div class="logo"><img src="img/{edl[a]}" alt="{b(s)} logo"></div><div><b>{b(a)}</b><br><span>{b(s)} | {b(y)}</span></div></div>' for a,s,y in d.EDUCATION)
lic=''.join(f'<li>{b(x)}</li>' for x in d.LICENCES);cert=''.join(f'<li>{b(x)}</li>' for x in d.CERTS);dev=''.join(f'<li>{b(x)}</li>' for x in d.DEVELOPMENT)
J=d.EXPERIENCE
ind=f'<div class="job"><div class="jh"><div class="co" style="font-size:8.8pt">{b(d.INDEPENDENT[0])}</div><div class="dt">{d.INDEPENDENT[1]}</div></div></div>'
doc=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{d.NAME} CV</title><style>{css}</style></head><body>
<div class="hdr"><div class="art" role="img" aria-label="Digital twin platform illustration"></div><div class="top"><img class="ph" src="photo.jpg" alt="Portrait of {d.NAME}"><div><h1>{d.NAME}</h1><div class="rule"></div><div class="ttl">{b(d.HEADLINE)}</div><div class="sub">{b(d.SUBLINE)}</div><div class="pills">{''.join('<span>'+b(x.strip())+'</span>' for x in d.CREDS.split('·'))}</div></div></div><div class="bar">{' &nbsp;|&nbsp; '.join(b(c) for c in d.CONTACT)}</div></div>
<div class="body"><h2 style="margin-top:0">Professional Summary</h2><p>{b(d.SUMMARY)}</p>{res}
<h2>Core Competencies</h2><div class="comp">{comp}</div>
<h2>Professional Experience</h2>{job(J[0])}{job(J[1])}{job(J[2])}{job(J[3])}{ind}
<h2>Selected Client Work</h2><div class="strip">{strip}</div>
<h2>Selected Projects and AI Builds (personal, not employment)</h2>{proj}
<h2>Technical Skills and Platforms</h2>{sk}
<div class="row"><div><h2>Education</h2>{ed}<h2>Licences</h2><ul class="sm">{lic}</ul></div><div><h2>Certifications</h2><ul class="sm">{cert}</ul><h2>Awards and Recognition</h2><p>{b(d.AWARDS)}</p></div></div>
<h2>Professional Development</h2><ul class="sm">{dev}</ul>
</div></body></html>'''
open('cv2.html','w').write(doc)
subprocess.run(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--no-pdf-header-footer','--export-tagged-pdf','--allow-file-access-from-files','--print-to-pdf=cv_visual.pdf','file://'+os.getcwd()+'/cv2.html'],check=True,capture_output=True)
