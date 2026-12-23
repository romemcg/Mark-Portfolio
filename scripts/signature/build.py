import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import draw, json
# baseline 200, capitals reach 40, small letters 115
def S(d,**o): return (d,o)
# ---- C "Margin note": large handwritten M and G, small editorial letters seated inside them.
C = [
 ("M",[S("M 10 170 C 2 204 40 214 56 168 C 74 116 90 70 112 30",h=2.6,t=8,t0=30), S("M 112 30 C 104 90 106 150 118 196",t=23), S("M 118 196 C 130 146 160 76 204 28",h=2.8), S("M 204 28 C 190 84 182 150 188 182 C 194 206 214 200 228 184",t=30,t1=22)]),
 ("a",[ "M 246 134 C 262 116 302 116 298 152 L 298 198", "M 298 158 C 258 158 234 166 236 182 C 238 206 276 204 298 184"]),
 ("r",[ "M 334 122 L 334 198", S("M 334 148 C 344 122 362 118 376 128",t1=6)]),
 ("k",[ "M 408 60 L 408 198", S("M 452 122 L 412 164",h=3.4), "M 428 150 C 440 170 448 190 466 198"]),
 ("G",[S("M 662 52 C 672 18 602 14 564 70 C 520 134 522 198 568 200 C 604 202 632 166 646 126",t=19), S("M 602 130 C 622 120 648 120 668 116",h=2.8), S("M 646 126 C 634 182 614 238 578 244 C 544 248 548 214 598 214",h=2.6,t=9)]),
 ("o",[ S("M 706 120 C 680 120 674 142 674 160 C 674 184 688 199 706 199",t0=0,t1=0), S("M 706 120 C 732 120 738 142 738 160 C 738 184 724 199 706 199",t0=0,t1=0)]),
 ("m",[ "M 772 120 L 772 198", "M 772 144 C 784 118 814 112 814 146 L 814 198", "M 814 144 C 826 118 856 112 856 146 L 856 198"]),
 ("e",[S("M 888 156 L 942 156",h=3.4), "M 942 156 C 942 134 930 120 914 120 C 894 120 884 140 884 162 C 884 188 900 199 918 199", S("M 918 199 C 932 199 942 192 950 180",h=4,t1=10)]),
 ("z",[S("M 972 124 L 1020 124",h=9), S("M 1020 124 L 972 196",h=3.2), S("M 972 196 L 1024 196",h=9)]),
]

FLOURISH=[S("M 598 214 C 700 214 840 240 1000 214",h=2.6,t=9,t1=240)]
def build(scale,thick_scale):
    def widen(st):
        d,o=(st,{}) if isinstance(st,str) else st
        o=dict(o); o['h']=o.get('h',4.6)*scale; o['t']=o.get('t',17)*thick_scale
        if 't0' not in o: o['t0']=14
        if 't1' not in o: o['t1']=14
        return (d,o)
    def paths(strokes):
        draw.glyph([widen(s) for s in strokes],4.6*scale,17*thick_scale); return list(draw.PARTS)
    return {"letters":[paths(s) for _,s in C],"flourish":paths(FLOURISH)}
data={"small":build(1.7,1.12),"large":build(1.0,1.0)}
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','lib','signature-paths.json')
json.dump(data,open(out,'w'),separators=(',',':'))
