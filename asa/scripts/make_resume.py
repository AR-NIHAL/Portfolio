"""Rebuild the public portfolio CV with Python 3 and ReportLab."""

from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfgen.canvas import Canvas

OUTPUT = Path(__file__).resolve().parents[1] / "public" / "Ashikur-Rahman-Nihal-CV.pdf"
NAME = "Ashikur Rahman Nihal"
ROLE = "Software Implementation Engineer"
EMAIL = "arnihal.cs@gmail.com"
GITHUB = "https://github.com/AR-NIHAL"
LINKEDIN = "https://www.linkedin.com/in/arnihal/"

WIDTH, HEIGHT = A4
LEFT, RIGHT = 40, WIDTH - 40
INK = HexColor("#102128")
TEAL = HexColor("#06696D")
BODY = HexColor("#24383E")
MUTED = HexColor("#425960")
RULE = HexColor("#CBDAD9")
AMBER = HexColor("#EDA145")
REGULAR, BOLD = "Helvetica", "Helvetica-Bold"


def build():
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    c = Canvas(str(OUTPUT), pagesize=A4, invariant=True, lang="en")
    c.setAuthor(NAME)
    c.setTitle(f"{NAME} | {ROLE}")
    c.setSubject("Experience, skills, projects and education")

    # Positions are measured downwards from the top of the page in points.
    def line(start, end, y, color=RULE, weight=0.6):
        c.setStrokeColor(color)
        c.setLineWidth(weight)
        c.line(start, HEIGHT - y, end, HEIGHT - y)

    def text(x, y, value, size=10.5, color=BODY, font=REGULAR, right=False, url=None):
        w = stringWidth(value, font, size)
        if right:
            x -= w
        if x + w > RIGHT + 0.1 or y > HEIGHT - 28:
            raise ValueError(f"CV text outside margins at {y}: {value}")
        c.setFont(font, size)
        c.setFillColor(color)
        c.drawString(x, HEIGHT - y, value)
        if url:
            line(x, x + w, y + 2, TEAL, 0.45)
            c.linkURL(url, (x, HEIGHT - y - 4, x + w, HEIGHT - y + size), relative=0)
        return x + w

    def paragraph(y, value, bullet=False):
        x = LEFT
        if bullet:
            c.setFillColor(TEAL)
            c.circle(LEFT + 3, HEIGHT - y + 3.2, 1.45, fill=1, stroke=0)
            x += 13
        for row in simpleSplit(value, REGULAR, 10.5, RIGHT - x):
            text(x, y, row)
            y += 14
        return y

    def section(y, title):
        end = text(LEFT, y, title.upper(), 11.3, TEAL, BOLD)
        line(end + 13, RIGHT, y - 3.6)
        return y + 25

    def entry(y, title, dates, subtitle, repo=None):
        end = text(LEFT, y, title, 12.1, INK, BOLD)
        if repo:
            text(end + 12, y, "GitHub", 9.5, TEAL, url=f"{GITHUB}/{repo}")
        text(RIGHT, y, dates, 9.8, MUTED, right=True)
        text(LEFT, y + 16, subtitle, 10.5, TEAL)
        return y + 35

    line(LEFT, LEFT + 49, 35, AMBER, 3)
    text(LEFT, 72, NAME, 31, INK, BOLD)
    text(LEFT, 94, ROLE, 14, TEAL, BOLD)
    x = LEFT
    for label, link in (
        (EMAIL, f"mailto:{EMAIL}"),
        ("linkedin.com/in/arnihal", LINKEDIN),
        ("github.com/AR-NIHAL", GITHUB),
    ):
        end = text(x, 117, label, 9.8, TEAL, url=link)
        c.setFillColor(MUTED)
        c.circle(end + 10, HEIGHT - 114, 1, stroke=0, fill=1)
        x = end + 20
    text(x, 117, "Dhaka, Bangladesh", 9.8, MUTED)
    y = paragraph(147, "Computer science graduate with over a year of experience deploying PHP applications, "
                       "troubleshooting client issues and coordinating fixes with development teams.")

    y = section(y + 18, "Experience")
    y = entry(y, "SpaGreen Creative", "Apr 2025 - Oct 2026", f"{ROLE}  /  Dhaka")
    for item in (
        "Gathered requirements from clients and helped them install and configure PHP applications for "
        "WhatsApp marketing automation, social media marketing and point-of-sale systems.",
        "Assisted clients with VPS setup, server configuration and application deployment.",
        "Sent developers bug reports with error logs, affected files and steps to reproduce each issue.",
        "Tracked client requests, escalated technical issues and followed up through resolution.",
    ):
        y = paragraph(y, item, bullet=True) + 5
    y = entry(y + 8, "Bondstein Technologies Limited", "Nov 2024 - Jan 2025",
              "Mobile Application Developer Intern  /  Dhaka")
    y = paragraph(y, "Contributed to Android features and bug fixes in Kotlin. Worked with senior developers "
                     "to test and troubleshoot application workflows.", bullet=True)

    y = section(y + 19, "Skills")
    for key, value in (
        ("Deployment", "Linux, SSH, Nginx, VPS setup, SSL, domain configuration, cPanel, CloudPanel, aaPanel"),
        ("Development", "PHP, MySQL (basic), REST APIs, Kotlin, Dart"),
        ("Tools", "Git, GitHub, Postman, FileZilla, Chrome DevTools, phpMyAdmin, Teams, Jira (basic)"),
        ("Client support", "Onboarding, issue triage, log analysis, bug reproduction, technical documentation"),
    ):
        text(LEFT, y, key, 10.3, INK, BOLD)
        text(LEFT + 93, y, value, 10.1)
        y += 18

    y = section(y + 18, "Projects")
    y = entry(y, "Online Exam Evaluator", "Oct 2024", "HTML, CSS, JavaScript, PHP, MySQL",
              repo="Online-Exam-Evaluator")
    y = paragraph(y, "Developed a role-based web application to manage users, assessments and evaluations.")
    y = entry(y + 9, "BMI Buzz", "Dec 2024", "Kotlin, Jetpack Compose", repo="BmiCalculator")
    y = paragraph(y, "Built an Android app that calculates body mass index and displays the corresponding category.")

    y = section(y + 19, "Education")
    y = entry(y, "Green University of Bangladesh", "Feb 2021 - Feb 2025",
              "B.Sc. in Computer Science & Engineering")
    entry(y + 5, "Uttara High School & College", "2019", "Higher Secondary Certificate")
    c.showPage()
    c.save()


if __name__ == "__main__":
    build()
