"""Build the two-page CV with ReportLab, the site profile and Windows fonts."""
from pathlib import Path
from xml.sax.saxutils import escape
import json
import os

from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

root = Path(__file__).resolve().parents[1]
data = root / "src" / "data"
p = json.loads((data / "profile.json").read_text(encoding="utf-8"))
fonts = Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts"
for name, file in [("Body", "calibri"), ("Bold","calibrib"), ("Head","georgiab")]:
    pdfmetrics.registerFont(TTFont(name, str(fonts / (file+".ttf"))))
out = data / "Esrat-Jahan-Elora-CV.pdf"
c = Canvas(str(out), pagesize=A4, pageCompression=1)
c.setTitle(p["name"]+" | Curriculum Vitae")
c.setAuthor(p["name"])
w,h = A4
left,right = 40,w-40
width=right-left
plum="#402942"
mulberry="#83476F"
teal="#23655C"
ink="#302D39"
muted="#5B5767"
rule="#DBD1DB"

def label(text,x,y,size=10,font="Body",color=ink,align="left",link=None):
    size_px=pdfmetrics.stringWidth(text,font,size)
    if align=="right":
        x-=size_px
    c.setFont(font,size)
    c.setFillColor(HexColor(color))
    c.drawString(x,h-y,text)
    if link:
        c.linkURL(link,(x,h-y-2,x+size_px,h-y+size-1),relative=0,thickness=0)
    return size_px

def line(y,x1=left,x2=right,color=rule):
    c.setStrokeColor(HexColor(color))
    c.setLineWidth(.72)
    c.line(x1,h-y,x2,h-y)

def para(text,y,x=left,span=width,size=11.2,leading=14.8,color=ink,font="Body"):
    style=ParagraphStyle("Body",fontName=font,fontSize=size,leading=leading,
                         textColor=HexColor(color),spaceBefore=0,spaceAfter=0,splitLongWords=0)
    q=Paragraph(escape(text),style)
    _,height=q.wrap(span,h)
    q.drawOn(c,x,h-y-height)
    return y+height

def section(title,y):
    extent=label(title,left,y+14,14,"Head",plum)
    line(y+10,left+extent+12)
    return y+28

def entry(item,y,detail=False,education=False):
    note=item.get("note")
    loc=item.get("location")
    extent=label(item["when"],right,y+10,10,"Bold",teal,"right")
    y=para(item["place"],y,span=width-extent-12,size=12,leading=15.0,color=plum,font="Bold")
    y=para(item["role"],y+1.5,span=width-(125 if loc else 0),size=11.1,leading=14.7)
    if loc:
        label(loc,right,y-3,9.9,"Body",muted,"right")
    if note:
        y=para(note,y+1.1,color=mulberry if education else muted,size=10.9,leading=13.6)
    for text in item.get("details",[]):
        label("•",left+1,y+11,11,"Bold",mulberry)
        y=para(text,y+1,x=left+12,span=width-12,size=10.9,leading=13.8)
    return y+(11 if detail or education else 10)

def footer(page,y):
    print("Page",page,"content ends",round(y,1),"footer at",round(h-40,1))
    if y>h-42:
        raise ValueError("CV text too long for the page")
    line(h-40)
    label(p["name"],left,h-24,9.2,"Bold",muted)
    label("CURRICULUM VITAE     /     "+str(page)+" OF 2",right,h-24,8.6,"Bold",muted,"right")
    c.showPage()

def cap():
    c.setFillColor(HexColor(mulberry))
    c.rect(left,h-29,30,3.6,stroke=0,fill=1)
    c.setFillColor(HexColor(teal))
    c.rect(left+34,h-29,12,3.6,stroke=0,fill=1)

cap()
c.drawImage(str(root/"src"/"art"/"elora.jpg"),right-67,h-111,67,86,preserveAspectRatio=True)
label(p["name"],left,60,26,"Head",plum)
label(p["role"]+"   /   "+p["field"],left,81,11.8,"Bold",teal)
x=left
for text,href in [(p["phone"],"tel:"+p["phone"]),(p["email"],"mailto:"+p["email"]),
                  ("LinkedIn / elora25",p["linkedin"]),(p["location"],None)]:
    x+=label(text,x,103,10.4,"Body",mulberry if href else muted,link=href)
    if href:
        label("·",x+6,103,12,"Bold",muted)
        x+=16
y=section("Objective",119)
y=para("BPharm graduate (summa cum laude) with in-plant training at Beximco Pharmaceuticals and research experience. "+p["objective"],y)
y=section("Experience",y+14)
for item in p["experience"]:
    y=entry(item,y,detail=True)
y=section("Education",y+3)
for item in p["education"]:
    y=entry(item,y,education=True)
y=section("Skills & languages",y+4)
for group in p["skills"]:
    label(group["title"],left,y+10,10.3,"Bold",teal)
    y=para("  ·  ".join(group["items"]),y,x=left+110,span=width-110,size=10.6,leading=14)+6
footer(1,y)

cap()
label(p["name"],left,56,18,"Head",plum)
label("RESEARCH & ACTIVITIES",right,54,9.6,"Bold",teal,"right")
y=section("Publications",75)
for item in p["publications"]:
    y=para(item["name"],y,size=12,leading=15.3,color=plum,font="Bold")
    y=para(item["journal"]+"  ·  "+item["year"]+"  ·  "+item["authorship"],y+1,size=10.5,color=muted)
    label("doi.org/"+item["doi"],left,y+11,10.2,"Bold",teal,link="https://doi.org/"+item["doi"])
    y+=29
y=section("Research projects",y+3)
for item in p["projects"]:
    extent=label(item["when"],right,y+10,10,"Bold",teal,"right")
    y=para(item["name"],y,span=width-extent-12,size=11.9,leading=15.0,color=plum,font="Bold")
    if "note" in item:
        y=para(item["note"],y+2,size=10.6)
    y+=10
y=section("Honors & awards",y+4)
for item in p["honors"]:
    y=entry(item,y)
y=section("Volunteer experience",y+4)
for item in p["activities"]:
    y=entry(item,y)
y=section("Certification",y+4)
for item in p["certifications"]:
    y=entry(item,y)
footer(2,y)
c.save()
