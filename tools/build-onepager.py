"""Builds public/Mark-Gomez-One-Pager.pdf (landscape A4) with the same visual DNA as the CV (fonts, header art, logos).
Usage: node --experimental-strip-types --no-warnings tools/export-onepager-data.mjs > /tmp/onepager-data.json
       python3 tools/build-onepager.py /tmp/onepager-data.json public/Mark-Gomez-One-Pager.pdf
Requires: pip install reportlab pillow. Assets live in tools/onepager-assets/.
"""
import json, sys, io, os
from PIL import Image
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.colors import HexColor, white
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph, Frame
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "onepager-assets")
for n, f in [("PF", "playfair-display-latin-600-normal"), ("SG", "space-grotesk-latin-700-normal"), ("SGM", "space-grotesk-latin-500-normal"), ("DM", "dm-sans-latin-400-normal"), ("DMB", "dm-sans-latin-700-normal"), ("DMI", "dm-sans-latin-400-italic")]:
    pdfmetrics.registerFont(TTFont(n, os.path.join(A, f + ".ttf")))
pdfmetrics.registerFontFamily("DM", normal="DM", bold="DMB", italic="DMI", boldItalic="DMB")

E = lambda t: t.replace("&", "&amp;")
d = json.load(open(sys.argv[1])); out = sys.argv[2]
r = d["recruiter"]; site = d["site"]
# Achievement-led overrides (one-pager only; the site Recruiter View data is unchanged)
r["profile"] = [
 {"who": "Aldar", "what": "Delivered the results below within an AED 30M+ platforms portfolio; created a reusable smart city blueprint."},
 {"who": "Disrupt-X", "what": "Promoted to Product Manager in six months; grew platform adoption ~15%."},
 {"who": "Terminus", "what": "Defined AIoT and digital twin products for large GCC portfolios; framed Miral POC paths."},
 {"who": "Samsung Electro-Mechanics", "what": "Promoted to Manager; earned three awards."}]
r["projects"] = [
 {"name": "Smart City Solution Blueprint", "org": "Aldar", "status": "Delivered", "what": "Seven evaluation criteria, vendor checklist and scoring matrix, applied across three developments to replace vendor-led selection."},
 {"name": "Project Nexus Command & Control Centre", "org": "Aldar", "status": "Delivered", "what": "Reviewed technical site surveys for 80+ assets across BMS, security, access control, CCTV and fire alarm for consultants."},
 {"name": "Enterprise IoT SaaS Platform", "org": "Disrupt-X", "status": "Delivered", "what": "Owned the roadmap across environmental, fleet, parking and energy modules in the UAE, Saudi Arabia and Oman; grew adoption ~15%."},
 {"name": "Smart Hospitality and Service Robotics", "org": "Terminus", "status": "Product and presales", "what": "Four-pillar AIoT hotel solution: guest room automation, delivery and concierge robots, building energy and a TacOS control tower. Projected 8-15% energy saving."},
 {"name": "Smart Community Advisory (500 to 800 units)", "org": "Terminus", "status": "Proposal", "what": "Planned residential community across 13 technology domains: architecture, interoperability, data governance and cost modelling."},
 {"name": "Strategic Wastewater Tunnel Digital Twin", "org": "Terminus", "status": "Presales", "what": "Architecture and comparison of sensing technologies for structural health, hydraulic monitoring and predictive maintenance."},
 {"name": "Miral Smart Destination", "org": "Terminus", "status": "POC framing", "what": "Defined the full use-case scope; framed a predictive maintenance POC for ride assets with a projected 3 to 6 month ROI."},
 {"name": "CareerOS", "org": "Personal", "status": "Built", "what": "Local-first AI CV engine where the LLM can only select human-verified facts; the no-invention rule is enforced in the database."}]

SUMMARY = 'Technical product professional with six years across enterprise SaaS, IoT and AIoT platforms, digital twins and smart city programmes. Takes ownership from discovery through requirements, presales and multi-vendor delivery, and steps in early on integration, governance and adoption risks. Brings an electronics engineering foundation (licensed Electronics Engineer), an MBA with Distinction and Certified Scrum Product Owner credentials, and builds AI-assisted products alongside client work. Available immediately.'
ACH={
'Terminus Group':["Defined AIoT and digital twin products for GCC real estate and infrastructure, and developed the Smart Home PDD v1, a 15-use-case library and a market map of 50+ property developers.",
 "Supported the smart hospitality and robotics solution and a smart city advisory proposal for a planned 500 to 800 unit community; framed Al Wasl Smart Home, Miral and wastewater digital twin pursuits."],
'Aldar Properties PJSC':["Drove the results above by using platform and operational data to prioritise monitoring, failure-response and energy improvements within an AED 30M+ digital platforms portfolio.",
 "Coordinated Siemens, ID Cube, Parkonic, consultants and operations teams through design, integration, testing and acceptance across IoT devices, BMS and enterprise platforms."],
'Disrupt-X DMCC':["Earned promotion to Product Manager within six months, then grew platform adoption by improving onboarding and sharpening product-market fit across the UAE, Saudi Arabia and Oman.",
 "Held UAT acceptance above 95% (reported) and delivered requirements for Masdar City, Emirates Golf Club and Al Ghurair Centre; represented the company at GITEX Dubai."],
'Samsung Electro-Mechanics':["Earned promotion to Product Development Manager and three awards (Best Practitioner, Most Outstanding Employee, Most Improved Process).",
 "Drove component development from concept validation to production ramp-up and traced defect root causes with R&D, production, quality and Samsung headquarters in South Korea."]}
NAVY, BLUE, SKY, INK, SOFT, LINE, TINT = HexColor("#070E1C"), HexColor("#185CD6"), HexColor("#60A5FA"), HexColor("#0D1628"), HexColor("#4A566C"), HexColor("#C9D3E6"), HexColor("#EDF1F8")
W, H = landscape(A4); M = 30
c = canvas.Canvas(out, pagesize=(W, H))
c.setTitle("Mark Jerome Castillo Gomez | Professional One-Pager"); c.setAuthor("Mark Jerome Castillo Gomez"); c.setSubject(r["headline"])
domain = site["url"].replace("https://", "")

def S(name, **k):
    base = dict(fontName="DM", fontSize=8.6, leading=11.4, textColor=INK, alignment=TA_LEFT); base.update(k); return ParagraphStyle(name, **base)
bul = S("bl", leftIndent=9, bulletIndent=0, spaceAfter=2.6)
def img(name): return ImageReader(os.path.join(A, name))

# header band, same DNA as the CV
bandH = 104; barH = 21
c.setFillColor(NAVY); c.rect(0, H - bandH, W, bandH, stroke=0, fill=1)
c.saveState(); p = c.beginPath(); p.rect(0, H - bandH, W, bandH); c.clipPath(p, stroke=0, fill=0)
c.setFillColor(HexColor("#0B2250")); c.setFillAlpha(.55); c.circle(W - 110, H - 40, 190, stroke=0, fill=1); c.setFillAlpha(1)
c.drawImage(img("art-fade.png"), W - 300, H - bandH + 4, 300, 150, mask="auto"); c.restoreState()
c.setFillColor(HexColor("#050B16")); c.setFillAlpha(.6); c.rect(0, H - bandH, W, barH, stroke=0, fill=1); c.setFillAlpha(1)
c.setStrokeColor(HexColor("#2F5FB3")); c.setLineWidth(.5); c.line(0, H - bandH + barH, W, H - bandH + barH)
c.setFillColor(BLUE); c.rect(0, H - bandH - 3, W, 3, stroke=0, fill=1)
ps = 62; px = M; py = H - bandH + barH + (bandH - barH - ps) / 2
c.saveState(); p = c.beginPath(); p.circle(px + ps / 2, py + ps / 2, ps / 2); c.clipPath(p, stroke=0, fill=0)
c.drawImage(img("photo.jpg"), px, py, ps, ps); c.restoreState()
c.setStrokeColor(SKY); c.setLineWidth(1.4); c.circle(px + ps / 2, py + ps / 2, ps / 2, stroke=1, fill=0)
tx = M + ps + 16; top_y = H - 30
c.setFillColor(white); c.setFont("PF", 22); c.drawString(tx, top_y, "Mark Jerome Castillo Gomez")
c.setFillColor(SKY); c.rect(tx, top_y - 8, 30, 1.8, stroke=0, fill=1)
c.setFillColor(white); c.setFont("SG", 11); c.drawString(tx, top_y - 20, r["headline"].upper())
c.setFillColor(SKY); c.setFont("SGM", 7.6); c.drawString(tx, top_y - 31, "AI, IoT & Digital Platforms  |  Enterprise Systems Integration  |  Digital Transformation")
xx = tx
for t in ["MBA", "CSPO", "Licensed Electronics Engineer"]:
    w = c.stringWidth(t, "DM", 7) + 12
    c.setFillColor(HexColor("#14305F")); c.setStrokeColor(HexColor("#3B6FD0")); c.setLineWidth(.7); c.roundRect(xx, top_y - 50, w, 13, 6.5, stroke=1, fill=1)
    c.setFillColor(HexColor("#DCE8FB")); c.setFont("DM", 7); c.drawString(xx + 6, top_y - 46.2, t); xx += w + 5
# contact strip
items = [("Dubai, UAE", None), ("+971 55 844 3157", "tel:+971558443157"), ("mjerome.gomez@gmail.com", "mailto:mjerome.gomez@gmail.com"), ("linkedin.com/in/markgomezco", "https://www.linkedin.com/in/markgomezco"), (domain, site["url"])]
c.setFont("DM", 8); xx = M; cy = H - bandH + 7
for i, (t, link) in enumerate(items):
    c.setFillColor(HexColor("#E8F0FC")); c.drawString(xx, cy, t); w = c.stringWidth(t, "DM", 8)
    if link: c.linkURL(link, (xx, cy - 2, xx + w, cy + 9), relative=0)
    xx += w
    if i < len(items) - 1: c.setFillColor(SKY); c.drawString(xx + 7, cy, "|"); xx += 18

top = H - bandH - 18
LW = 420; RX = M + LW + 22; RW = W - M - RX
c.setStrokeColor(LINE); c.setLineWidth(.8); c.line(M + LW + 11, top, M + LW + 11, 44)

def heading(x, y, w, title):
    c.setFillColor(BLUE); c.rect(x, y - 7, 5, 5, stroke=0, fill=1)
    c.setFont("SG", 9); c.drawString(x + 11, y - 8, title.upper())
    c.setStrokeColor(LINE); c.setLineWidth(.8); c.line(x, y - 12, x + w, y - 12)

def section(x, y, w, title, flow):
    heading(x, y, w, title)
    hh = sum(p.wrap(w, 900)[1] + p.style.spaceAfter for p in flow)
    Frame(x, y - 16 - hh, w, hh + 1, leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0).addFromList(flow, c)
    return y - 16 - hh - 8

def tile(x, y, w, h, name, dark=False):
    c.setFillColor(HexColor("#0B1B3A") if dark else white); c.setStrokeColor(LINE); c.setLineWidth(.7); c.roundRect(x, y, w, h, 3.5, stroke=1, fill=1)
    im = Image.open(os.path.join(A, name)); iw, ih = im.size; sc = min((w - 6) / iw, (h - 6) / ih)
    c.drawImage(img(name), x + (w - iw * sc) / 2, y + (h - ih * sc) / 2, iw * sc, ih * sc, mask="auto")

y = top
y = section(M, y, LW, "Professional summary", [Paragraph(E(SUMMARY), S("sm", fontSize=7.9, leading=10, alignment=4))])
heading(M, y, LW, "Key achievements by role"); y -= 19
ROLES = [("terminus.png", True, "Terminus Group", "Product & Presales Manager, AIoT & Smart City Platforms", "Oct 2025 - Aug 2026", "Terminus Group"), ("aldar.png", False, "Aldar Properties", "Product Owner & Smart City Lead", "Oct 2024 - Oct 2025", "Aldar Properties PJSC"), ("disruptx.png", False, "Disrupt-X", "Product Manager, IoT SaaS & City Operations Platforms", "Mar 2023 - Oct 2024", "Disrupt-X DMCC"), ("samsung.png", False, "Samsung Electro-Mechanics", "Product Development Manager", "Jul 2020 - Feb 2023", "Samsung Electro-Mechanics")]
bs = S("ab", fontSize=7.6, leading=9.4, leftIndent=8, bulletIndent=0, spaceAfter=.8, alignment=4)
for name, dark, co, role, dt, key in ROLES:
    tile(M, y - 21, 26, 21, name, dark)
    c.setFillColor(INK); c.setFont("SG", 8.8); c.drawString(M + 33, y - 8, co.upper()); c.setFillColor(BLUE); c.setFont("SGM", 7.4); c.drawRightString(M + LW, y - 8, dt)
    c.setFillColor(BLUE); c.setFont("DMB", 7.8); c.drawString(M + 33, y - 18, role); y -= 22
    fl = [Paragraph(E(t), bs, bulletText="\u2022") for t in ACH[key]]
    hh = sum(q.wrap(LW - 4, 900)[1] + q.style.spaceAfter for q in fl)
    Frame(M + 33 - 6, y - hh, LW - 27, hh + 1, leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0).addFromList(fl, c); y -= hh + 3
c.setFillColor(SOFT); c.setFont("DMI", 7.4); c.drawString(M, y - 6, "Independent consulting (freelance): northmark, Senior Consultant, AI & Digital Products, Oct 2026 to present")
print("left bottom", y - 4)

y = top
heading(RX, y, RW, "Selected projects (employment and personal)"); y -= 21
for pr in r["projects"]:
    head = Paragraph(f"<font name='SG' size='9'>{E(pr['name'])}</font> <font name='SG' color='#185CD6' size='6.4'>&nbsp;{E(pr['org']).upper()} \u00b7 {E(pr['status']).upper()}</font>", S("ph", fontSize=9, leading=11, spaceAfter=1))
    txt = Paragraph(E(pr["what"]), S("pt", fontSize=7.7, leading=9.4, textColor=SOFT))
    hh = head.wrap(RW - 10, 100)[1] + 1 + txt.wrap(RW - 10, 100)[1]
    c.setFillColor(BLUE); c.rect(RX, y - hh, 2.2, hh, stroke=0, fill=1)
    Frame(RX + 10, y - hh - 1, RW - 10, hh + 2, leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0).addFromList([head, txt], c)
    y -= hh + 5.5
y -= 1
heading(RX, y, RW, "Education and credentials"); y -= 19
for i, (name, l1, l2) in enumerate([("pcu.png", "MBA with Distinction", "Philippine Christian University | 2024 - 2025"), ("ub.png", "BS Electronics Engineering", "University of Batangas | 2015 - 2020")]):
    ex = RX + i * (RW / 2)
    tile(ex, y - 21, 26, 21, name)
    c.setFillColor(INK); c.setFont("DMB", 8.2); c.drawString(ex + 32, y - 8, l1); c.setFillColor(SOFT); c.setFont("DM", 6.8); c.drawString(ex + 32, y - 17, l2.split(" | ")[0]); c.drawString(ex + 32, y - 25, l2.split(" | ")[1])
y -= 35
c.setFillColor(INK); c.setFont("DM", 7.6); c.drawString(RX, y - 1, "Licensed Electronics Engineer (PRC, 2022)  |  CSPO, Scrum Alliance, 2026")
print("right bottom", y - 3)

tiles = r["impact"]; tg = 8; tw = (W - 2 * M - tg * (len(tiles) - 1)) / len(tiles); th = 48; ty = 44
c.setFillColor(BLUE); c.setFont("SG", 8); c.drawString(M, ty + th + 6, "SELECTED BUSINESS IMPACT")
c.setFillColor(SOFT); c.setFont("DM", 6.6); c.drawRightString(W - M, ty + th + 6, "~ marks approximate estimates, delivered with cross functional teams and vendors")
for i, o in enumerate(tiles):
    x0 = M + i * (tw + tg)
    c.setFillColor(TINT); c.setStrokeColor(LINE); c.roundRect(x0, ty, tw, th, 4, stroke=1, fill=1)
    c.setFillColor(BLUE); c.rect(x0, ty + th - 2.5, tw, 2.5, stroke=0, fill=1)
    c.setFont("SG", 14); c.drawString(x0 + 8, ty + th - 19, o["value"])
    pl = Paragraph(E(o["label"]), S("tl", fontSize=6.8, leading=8))
    w_, h_ = pl.wrap(tw - 16, 30); pl.drawOn(c, x0 + 8, ty + th - 21 - h_)
    c.setFillColor(INK); c.setFont("SG", 5.8); c.drawString(x0 + 8, ty + 4, o["where"].upper())
c.setStrokeColor(LINE); c.line(M, 38, W - M, 38)
c.setFillColor(SOFT); c.setFont("DM", 7); c.drawString(M, 26, f"Delivered, proposed and POC work is labelled as such. Full details in the CV and at {domain}")
c.drawRightString(W - M, 26, "Mark Jerome Castillo Gomez  \u00b7  Technical Product Manager | Product Owner")
c.save()
