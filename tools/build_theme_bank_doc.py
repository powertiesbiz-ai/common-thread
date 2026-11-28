#!/usr/bin/env python3
"""The Common Thread — Theme Bank review document.
Plain-language styled builder in Keith's standing report style.
Reads the bank from /tmp/ct-bank.json, dumped from the game's real
data file (src/lib/bank.ts) so the document can never drift from
what the game deals. No em dashes or en dashes in the body text.
"""
import json

from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

BANK = json.load(open("/tmp/ct-bank.json"))
SETS = BANK["sets"]
ACTIVE = BANK["activeSeason"]

OUT = "/home/hatch/workspace/your_files/Common-Thread-Theme-Bank.docx"
TITLE = "The Common Thread: Theme Bank (Season 2026)"

INK = RGBColor(0x1A, 0x1A, 0x1A)
GOLD = RGBColor(0x8A, 0x6D, 0x1F)
MUTED = RGBColor(0x55, 0x55, 0x55)

doc = Document()
for s in doc.sections:
    s.top_margin = s.bottom_margin = Inches(0.8)
    s.left_margin = s.right_margin = Inches(0.85)
st = doc.styles["Normal"]
st.font.name = "Calibri"
st.font.size = Pt(11)
st.font.color.rgb = INK
st.paragraph_format.space_after = Pt(7)
st.paragraph_format.line_spacing = Pt(15)


def shade(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:fill"), hexcolor)
    tcPr.append(shd)


def para(text, size=11, bold=False, italic=False, align=None, color=None,
         space_after=7, space_before=0):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.space_before = Pt(space_before)
    if align is not None:
        p.alignment = align
    r = p.add_run(text)
    r.font.size = Pt(size)
    r.bold = bold
    r.italic = italic
    if color is not None:
        r.font.color.rgb = color
    return p


def heading(text, size=15, page_break=False):
    if page_break:
        doc.add_page_break()
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(14)
    p.paragraph_format.space_after = Pt(5)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text)
    r.font.size = Pt(size)
    r.bold = True
    r.font.color.rgb = GOLD
    return p


def subhead(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text)
    r.font.size = Pt(12)
    r.bold = True
    return p


def callout(label, text, fill="F4F1EA"):
    t = doc.add_table(rows=1, cols=1)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = t.cell(0, 0)
    shade(cell, fill)
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run(label)
    r.bold = True
    r.font.size = Pt(10.5)
    p2 = cell.add_paragraph()
    p2.paragraph_format.space_after = Pt(2)
    r2 = p2.add_run(text)
    r2.font.size = Pt(10.5)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    return t


def bullet(text):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.space_after = Pt(3)
    r = p.add_run(text)
    r.font.size = Pt(11)
    return p


def numbered(n, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(3)
    r = p.add_run(f"{n}.  {text}")
    r.font.size = Pt(11)
    return p


def set_row_cant_split(row):
    trPr = row._tr.get_or_add_trPr()
    el = OxmlElement("w:cantSplit")
    trPr.append(el)


def bank_table(sets, show_window=False):
    headers = ["#", "Theme (the hidden answer)", "Clue words, in the order they appear",
               "Decoy themes"] + (["Window"] if show_window else [])
    t = doc.add_table(rows=1, cols=len(headers))
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    hdr = t.rows[0]
    # Repeat the header row on every page the table spans.
    trPr = hdr._tr.get_or_add_trPr()
    el = OxmlElement("w:tblHeader")
    el.set(qn("w:val"), "true")
    trPr.append(el)
    for i, h in enumerate(headers):
        cell = hdr.cells[i]
        shade(cell, "EFEBE3")
        p = cell.paragraphs[0]
        p.paragraph_format.space_after = Pt(1)
        r = p.add_run(h)
        r.bold = True
        r.font.size = Pt(9.5)
    for n, s in enumerate(sets, 1):
        row = t.add_row()
        set_row_cant_split(row)
        values = [
            str(n),
            s["theme"],
            "  ·  ".join(s["words"]),
            "  ·  ".join(s["decoys"]),
        ]
        if show_window:
            w = s["window"]
            values.append(f"{w['label']}: {w['start']} to {w['end']}")
        for i, v in enumerate(values):
            p = row.cells[i].paragraphs[0]
            p.paragraph_format.space_after = Pt(1)
            r = p.add_run(v)
            r.font.size = Pt(9.5)
    widths = [Inches(0.3), Inches(1.7), Inches(2.9), Inches(1.9)]
    if show_window:
        widths = [Inches(0.3), Inches(1.5), Inches(2.6), Inches(1.6), Inches(1.0)]
    for row in t.rows:
        for i, w in enumerate(widths):
            row.cells[i].width = w
    return t


def group(category, tier=None):
    out = [s for s in SETS if s["category"] == category]
    if tier is not None:
        out = [s for s in out if s["tier"] == tier]
    return out


# ═══════════ Title + Short Version ═══════════
para("THE COMMON THREAD", size=12, bold=True, color=GOLD, space_after=0)
para("Theme Bank: Season 2026", size=24, bold=True, space_after=2)
para("Every hidden theme the daily word game can deal, printed set by set for review.",
     italic=True, color=MUTED, space_after=12)

heading("THE SHORT VERSION", size=13)
para("The Common Thread is a free daily word game on the PowerTies apps page. Five clue words share one hidden theme. The words appear one at a time, hardest hint first, and the player calls the theme from four choices. The fewer words it takes, the better the score. The theme is never shown during play; it has to be found.")
para(f"This document is the whole bank for season {ACTIVE}: {len(SETS)} sets. {len(group('business'))} are business themes, {len(group('general'))} are general life and wordplay, and {len(group('seasonal'))} are holiday sets that deal inside their holiday windows. Business sets are the majority on purpose: the game's first audience is the small-business owner, and the themes are the ones an owner lives.")
callout("REMEMBER",
        "The bank is built to be replaced every year. Every set carries its season, the game deals only the active season, and swapping in a new year's bank is a data-only change. The swap procedure is in Section 4 of this document.")

heading("HOW TO READ THIS DOCUMENT", size=13)
bullet("Section 1 explains how a round plays, in plain terms.")
bullet("Section 2 explains how the game picks each day's set: tiers, holiday windows, and the no-repeat rotation.")
bullet("Section 3 is the bank itself, grouped so it can be reviewed a shelf at a time. Words are printed in the exact order the player sees them: hardest hint first, giveaway last.")
bullet("Section 4 is the yearly bank swap: how next year's bank goes in without touching the game's code.")

# ═══════════ Section 1 ═══════════
heading("1. HOW THE GAME PLAYS", page_break=True)
para("One round a day. The first clue word is on the table. The player chooses: take one more word, or call the theme. Calling it shows four themes: the real one and three decoys. A wrong call is not free: it forces the next word onto the table before another call can be made. The score is the number of words on the table when the theme is called: called it in 1 is a perfect read, called it in 5 took the whole table.")
para("If all five words are out and the call is still wrong, the round ends as not found and the theme is revealed. The day still counts toward the player's streak. There is no losing in this game, only finding the thread or learning it, the same no-lose rule as the other PowerTies daily games.")
para("After a round, the next one unlocks at the later of the next morning or 12 hours after the round ended. One scored round a day, so each day's theme gets time to settle before the next one lands.")
subhead("The three tiers")
bullet("Easy: a tight, concrete theme. The first word already points at it. Holiday sets are always Easy: they are meant to be obvious and fun.")
bullet("Standard: a clear theme that usually takes two or three words to be sure of.")
bullet("Hard: a looser association. A decoy theme genuinely fits the early words, and the giveaway word does the heavy lifting at the end.")
para("Each day's tier is dealt from a fixed rhythm (about 30 percent Easy, 45 percent Standard, 25 percent Hard, and never three Hard days in a row), so players cannot predict a hard day from the calendar.")

# ═══════════ Section 2 ═══════════
heading("2. HOW EACH DAY'S SET IS PICKED")
subhead("Holiday windows come first")
para("If a date falls inside a holiday window, that holiday's set deals that day, ahead of everything else. The windows are listed with the seasonal sets in Section 3. When a window holds more than one set (Christmas holds two), the sets rotate across the days of the window.")
subhead("The no-repeat rotation")
para("On an ordinary day, the game deals from the pool for that day's tier. The dealing order is a fixed shuffle of the whole pool, the same for every player, and it runs without repeats: a set cannot come up again until every set in its tier's pool has been dealt. When a pool runs out, a fresh shuffle of the same pool begins.")
callout("THE REPEAT HORIZON, IN PLAIN TERMS",
        "With 33 Easy, 48 Standard, and 27 Hard sets in the season 2026 bank, a daily player sees 112 days of unique play before the first repeat appears (the first repeat lands on day 113, measured against the game's real dealing code). That is the reason for the yearly swap in Section 4: a fresh bank each year keeps the game ahead of a good memory.")
subhead("Words to know")
bullet("Set: one hidden theme with its five clue words and three decoys.")
bullet("Pool: all the sets of one tier in the active season.")
bullet("Season: the bank year a set belongs to. Only the active season is dealt.")

# ═══════════ Section 3 ═══════════
heading("3. THE BANK, SET BY SET", page_break=True)
para("Words are in play order: hardest hint first, giveaway last. The three decoys are the wrong answers offered beside the real theme.", italic=True, color=MUTED)

for cat_label, category in [("Business", "business"), ("General life and wordplay", "general")]:
    for tier_label, tier in [("Easy", "easy"), ("Standard", "standard"), ("Hard", "hard")]:
        sets = group(category, tier)
        heading(f"{cat_label} · {tier_label} ({len(sets)} sets)", size=13)
        bank_table(sets)

heading(f"Holiday sets · Easy, dealt in-window ({len(group('seasonal'))} sets)", size=13)
bank_table(group("seasonal"), show_window=True)

# ═══════════ Section 4 ═══════════
heading("4. THE YEARLY BANK SWAP", page_break=True)
para("Players with good memories will remember repeated sets, so the bank is replaced every year. The swap is data-only: the game's code does not change. Everything happens in one file, src/lib/bank.ts in the common-thread repository, plus the game's own test run.")
numbered(1, "Write the new year's sets in the same shape as this document: a theme, five clue words ordered hardest hint first and giveaway last, three decoy themes, a tier, a category, and tags. Keep business sets the majority, and keep the tier pools near the current balance (about 33 Easy, 48 Standard, 27 Hard) so the repeat horizon stays long.")
numbered(2, "Set the season field on every new set to the new year (for example, season: 2027). Holiday sets also carry their window, the same windows as this year unless a holiday plan changes.")
numbered(3, "Put the new sets in src/lib/bank.ts. The old season's sets can stay in the file or be deleted; only the active season is ever dealt, so leaving them is harmless history.")
numbered(4, "Flip one line: ACTIVE_SEASON at the top of bank.ts, from the old year to the new year. That single line is the whole switch.")
numbered(5, "Run the game's tests (npm test). The suite checks the bank's integrity: five unique words per set, three unique decoys that differ from the theme, valid tiers and tags, a season on every set, business sets in the majority, and a holiday window on every seasonal set. It also re-measures the repeat horizon for the new bank.")
numbered(6, "Ship the app the normal way (push to the repository; the site redeploys itself) and play one round to confirm the new bank is live.")
numbered(7, "Print the new bank for review the same way this document was made: dump the bank from the data file and rebuild the review document, so the paper copy can never drift from what the game deals.")
callout("WATCH OUT",
        "Do not edit the dealing code to force a particular set onto a particular day. Holiday sets already deal themselves through their windows, and everything else belongs to the rotation. If a date must carry a special set, give it a seasonal window in the data file and let the window do the work.")

para("")
para("Prepared by Tank for Keith Tully, PowerTies Consulting Group · November 27, 2026",
     bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=0)

# ═══════════ Core properties ═══════════
cp = doc.core_properties
cp.author = "PowerTies Consulting Group"
cp.last_modified_by = "PowerTies Consulting Group"
cp.title = TITLE
cp.comments = ""
cp.keywords = ""
cp.category = ""

doc.save(OUT)
print("saved", OUT)
