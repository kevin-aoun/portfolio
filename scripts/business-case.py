"""The sample GPU business case: writes the workbook and the numbers the page's chip calculator shows.

  python3 scripts/business-case.py            build public/gpu-business-case.xlsx and src/data/chips.json
  python3 scripts/business-case.py --check    recalculate every toggle combination in LibreOffice and compare

Needs xlsxwriter and openpyxl, and LibreOffice to fill in the stored results. solve() below works the
same model out in plain Python, apart from the sheet's formulas, so the two check each other.
"""
import itertools, json, math, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import openpyxl, xlsxwriter
from xlsxwriter.utility import xl_col_to_name as L

ROOT = Path(__file__).resolve().parent.parent
OUT, CHIPS = ROOT / 'public/gpu-business-case.xlsx', ROOT / 'src/data/chips.json'
NONE = 10**12  # stands for "this GPU cannot do it"
SIZES = [1, 2, 4, 8]  # GPUs working together on one copy of the model

# --- what goes in -------------------------------------------------------------------------------------------
NV, HF = 'https://www.nvidia.com/en-us/data-center/', 'https://huggingface.co/'
RUNPOD, ITCT = 'https://www.runpod.io/pricing', 'https://itctshop.com/how-to-buy-an-ai-server/'
# name, memory GB, bandwidth GB/s, watts, rent $/h, card price $, datasheet, note on the price
GPUS = [
    ('L40S', 48, 864, 350, 1.09, 16800, NV + 'l40s/', 'One reseller, Oct 2026'),
    ('RTX PRO 6000', 96, 1597, 600, 2.69, 18744, NV + 'rtx-pro-6000-blackwell-server-edition/', 'SabrePC via Thunder Compute, Dec 2026'),
    ('H100', 80, 3350, 700, 4.39, 49600, NV + 'h100/', 'One reseller, Oct 2026. PCIe card; the specs are the SXM version'),
    ('H200', 141, 4800, 700, 5.29, 55200, NV + 'h200/', 'One reseller, Oct 2026. PCIe card; the specs are the SXM version'),
]
# name, parameters, layers, KV heads, head size, config
MODELS = [
    ('Small: Llama 3.1 8B', 8030261248, 32, 8, 128, HF + 'unsloth/Meta-Llama-3.1-8B-Instruct'),
    ('Medium: Qwen3 32B', 32762123264, 64, 8, 128, HF + 'Qwen/Qwen3-32B'),
    ('Large: Llama 3.3 70B', 70553706496, 80, 8, 128, HF + 'unsloth/Llama-3.3-70B-Instruct'),
]
PRECISIONS = [('16-bit', 2), ('8-bit', 1), ('4-bit', 0.5)]
# key, name, unit, low-cost case, expected, high-cost case, why, number format
ASSUME = [
    ('share', 'People using it at the same moment', '% of people', .05, .10, .15, 'Peak hour. Replace with your own logs if you have them', '0%'),
    ('spare', 'Extra room on top of the peak', '%', .10, .20, .30, 'So one busy day does not slow everyone down', '0%'),
    ('speed', 'Writing speed each person gets', 'tokens / s', 10, 15, 20, 'About 10 words a second at 15, faster than most people read', '0'),
    ('ctx', 'Length of a conversation', 'tokens', 2000, 4000, 6000, 'Question, documents and answer together', '#,##0'),
    ('eff', 'Memory speed reached in practice', '% of datasheet', .70, .60, .50, 'Published tests land around 60 to 70%', '0%'),
    ('read', 'Time spent reading prompts', '% of time', .10, .20, .30, 'Not available for writing answers', '0%'),
    ('multi', 'Efficiency when GPUs share a model', '%', .95, .85, .75, 'They lose time talking to each other', '0%'),
    ('keep', 'Memory kept free on each GPU', 'GB', 1, 2, 4, 'Room for the software itself', '0'),
    ('hours', 'Hours rented each month', 'hours', 300, 730, 730, '730 is day and night. 300 is switching it off outside work', '#,##0'),
    ('rentd', 'Rental price against today', '%', -.20, 0, .30, 'Listed prices differ a lot between providers', '+0%;-0%;0%'),
    ('buyd', 'Card price against the quote', '%', -.25, 0, .25, 'Resellers disagree. Ask for real quotes', '+0%;-0%;0%'),
    ('box', 'Server without GPUs, holds 8', '$ each', 56000, 72000, 80000, 'One reseller\'s list, Oct 2026', '$#,##0'),
    ('pue', 'Power for cooling and losses (PUE)', '× GPU power', 1.3, 1.5, 1.8, 'Depends on your server room', '0.0'),
    ('care', 'Support and repairs', '% of price / year', .05, .10, .15, 'Typical shape of a support contract', '0%'),
    ('staff', 'Extra staff cost if you own it', '$ / month', 500, 1500, 4000, 'Someone has to look after the machine', '$#,##0'),
]
FACTS = {'util': ('GPU memory the software may use', '% of memory', .92, 'vLLM default, https://docs.vllm.ai/en/stable/configuration/engine_args.html', '0%'),
         'kwh': ('Electricity, US commercial average', '$ / kWh', .1427, 'EIA, Sep 2026 (preliminary), https://www.eia.gov/electricity/monthly/', '$0.0000'),
         'kvb': ('Bytes per stored value', 'bytes', 2, '16-bit conversation memory', '0'),
         'month': ('Hours in a month', 'hours', 730, '8,760 hours in a year / 12', '#,##0')}
LIFE = 36
PEOPLE = [100, 500, 5000]
SCEN = ['Low cost', 'Expected', 'High cost']
AUTO = 'Cheapest that works'
DEFAULT = dict(model=MODELS[1][0], people=500, precision='8-bit', gpu=AUTO, deal='Rent', scen='Expected')


# --- the model in plain Python ------------------------------------------------------------------------------
def size_and_cost(g, m, bytes_, people, a):
    _, mem, bw, watts, rent, price, *_ = g
    weights = m[1] * bytes_ / 1e9
    talk = 2 * m[2] * m[3] * m[4] * 2 / 1e9 * a['ctx']
    need = math.ceil(round(people * a['share'] * (1 + a['spare']), 6))
    best = NONE
    for n in SIZES:
        fit = (n * (mem * .92 - a['keep']) - weights) / talk
        fast = (n * bw * (1 if n == 1 else a['multi']) * a['eff'] * (1 - a['read']) / a['speed'] - weights) / talk
        each = math.floor(max(0, min(fit, fast)))
        if each >= 1:
            best = min(best, n * math.ceil(need / each))
    if best == NONE:
        return dict(gpus=NONE, rent=NONE, buy=NONE, upfront=NONE, run=NONE)
    rent_m = best * rent * (1 + a['rentd']) * a['hours']
    upfront = best * price * (1 + a['buyd']) + math.ceil(best / 8) * a['box']
    run = best * watts / 1000 * a['pue'] * 730 * .1427 + upfront * a['care'] / 12 + a['staff']
    return dict(gpus=best, rent=rent_m * LIFE, buy=upfront + run * LIFE, upfront=upfront, run=run)


def solve(t):
    m = next(x for x in MODELS if x[0] == t['model'])
    b = dict(PRECISIONS)[t['precision']]
    key = t['deal'].lower()
    at = lambda i: {x[0]: x[3 + i] for x in ASSUME}
    allg = [size_and_cost(g, m, b, t['people'], at(SCEN.index(t['scen']))) for g in GPUS]
    i = min(range(4), key=lambda j: allg[j][key]) if t['gpu'] == AUTO else [g[0] for g in GPUS].index(t['gpu'])
    total = allg[i][key]
    # The range: the expected case with one assumption at a time moved to its low-cost or high-cost value.
    one = [size_and_cost(GPUS[i], m, b, t['people'], {**at(1), x[0]: x[j]})[key] for x in ASSUME for j in (3, 5)]
    lo, hi = min(one), max(one)
    return dict(gpu=GPUS[i][0], gpus=allg[i]['gpus'], total=total, monthly=total / LIFE if total < NONE else NONE, low=lo, high=hi)


# --- the workbook -------------------------------------------------------------------------------------------
def build(path, t, stored=None):
    wb = xlsxwriter.Workbook(str(path))
    wb.set_calc_mode('auto')
    ch, co, ca = wb.add_worksheet('Charts'), wb.add_worksheet('Constants'), wb.add_worksheet('Calculations')
    FONT = dict(font_name='Arial', font_size=10, valign='vcenter')
    F = lambda **k: wb.add_format({**FONT, **k})
    BLUE, RED, GREEN = '#1F4FBF', '#C0272D', '#1E7B3A'
    line = dict(bottom=1, bottom_color='#E3E3E3')
    title, sub, head = F(bold=True, font_size=18), F(font_color='#555555'), F(bold=True, bottom=2, text_wrap=True, valign='bottom')
    headi = F(bold=True, bottom=2, text_wrap=True, valign='bottom', indent=1)
    headr, sec = F(bold=True, bottom=2, align='right', text_wrap=True, valign='bottom'), F(bold=True, font_size=13)
    text, grey = F(**line), F(font_color='#666666', indent=1, **line)
    cache = {}
    num = lambda color, nf: cache.setdefault((color, nf), F(font_color=color, num_format=nf, align='right', **line))
    kind = {c: F(font_color=c, indent=1, **line) for c in (BLUE, RED, GREEN)}
    def f(ws, cell, formula, fmt):
        ws.write_formula(cell, formula, fmt, (stored or {}).get((ws.name, cell), '' if stored else 0))  # a blank result reads back as nothing
    for ws in (ch, co, ca):
        ws.hide_gridlines(2)
    SAMPLE = 'Sample with an invented company. Rent is at public list prices; card prices are what resellers advertise, not quotes.'

    # Constants
    co.set_column('A:A', 38); co.set_column('B:B', 14); co.set_column('C:C', 18); co.set_column('D:D', 12)
    co.set_column('E:G', 13); co.set_column('H:H', 125)
    co.write('A1', 'Constants', title); co.write('A2', SAMPLE, sub)
    co.write('A3', 'Blue = fact, with its source', F(font_color=BLUE, bold=True))
    co.write('B3', 'Red = assumption, change it', F(font_color=RED, bold=True))
    co.write('E3', 'Green = calculated', F(font_color=GREEN, bold=True))
    co.set_row(4, 30)
    for c, h in zip('ABCDEFGH', ['Assumptions', 'Used now', 'Unit', 'Type', 'Low cost', 'Expected', 'High cost', 'Why']):
        co.write(f'{c}5', h, headr if c in 'BEFG' else head if c == 'A' else headi)
    A = {}
    for r, (k, name, unit, lo, ex, hi, why, nf) in enumerate(ASSUME, 6):
        A[k] = r
        co.write(f'A{r}', name, text); f(co, f'B{r}', f'=INDEX(E{r}:G{r},Charts!$C$11)', num(GREEN, nf))
        co.write(f'C{r}', unit, grey); co.write(f'D{r}', 'Assumption', kind[RED])
        for c, v in zip('EFG', (lo, ex, hi)): co.write(f'{c}{r}', v, num(RED, nf))
        co.write(f'H{r}', why, grey)
    r = 6 + len(ASSUME)
    co.write(f'A{r}', 'Length of the comparison', text); co.write(f'B{r}', LIFE, num(RED, '0')); co.write(f'C{r}', 'months', grey)
    co.write(f'D{r}', 'Assumption', kind[RED])
    for c in 'EFG': co.write_blank(f'{c}{r}', None, text)
    co.write(f'H{r}', 'Three years is a common life for this hardware', grey)
    life = f'Constants!$B${r}'
    r += 2
    for c, h in zip('ABCDEFGH', ['Facts', 'Value', 'Unit', 'Type', '', '', '', 'Source']): co.write(f'{c}{r}', h, headr if c == 'B' else head if c == 'A' else headi)
    X = {}
    for k, (name, unit, v, src, nf) in FACTS.items():
        r += 1; X[k] = f'Constants!$B${r}'
        co.write(f'A{r}', name, text); co.write(f'B{r}', v, num(BLUE, nf)); co.write(f'C{r}', unit, grey); co.write(f'D{r}', 'Fact', kind[BLUE])
        for c in 'EFG': co.write_blank(f'{c}{r}', None, text)
        co.write_string(f'H{r}', src, grey)
    r += 2; co.set_row(r - 1, 30)
    for c, h in zip('ABCDEFGH', ['GPUs', 'Memory, GB', 'Memory speed, GB/s', 'Power, W', 'Rent, $ / hour', 'Card price, $', '', 'Source']): co.write(f'{c}{r}', h, head if c == 'A' else headi if c == 'H' else headr)
    g0 = r + 1
    for g in GPUS:
        r += 1; co.write(f'A{r}', g[0], text)
        for c, v, nf in zip('BCDE', g[1:5], ['0', '#,##0', '0', '$0.00']): co.write(f'{c}{r}', v, num(BLUE, nf))
        co.write(f'F{r}', g[5], num(RED, '$#,##0')); co.write_blank(f'G{r}', None, text)
        co.write_string(f'H{r}', f'Specs: {g[6]}  Rent: Runpod, 11 Dec 2026.  Card: {g[7]}', grey)
    g1 = r
    r += 1; co.write(f'A{r}', f'Rent: {RUNPOD}   Card prices (assumptions, not quotes): {ITCT} and https://www.thundercompute.com/blog/nvidia-rtx-pro-6000-pricing', sub)
    r += 2
    for c, h in zip('ABCDEFGH', ['Models', 'Parameters', 'Layers', 'KV heads', 'Head size', '', '', 'Source']): co.write(f'{c}{r}', h, head if c == 'A' else headi if c == 'H' else headr)
    m0 = r + 1
    for m in MODELS:
        r += 1; co.write(f'A{r}', m[0], text)
        for c, v, nf in zip('BCDE', m[1:5], ['#,##0', '0', '0', '0']): co.write(f'{c}{r}', v, num(BLUE, nf))
        for c in 'FG': co.write_blank(f'{c}{r}', None, text)
        co.write_string(f'H{r}', m[5], grey)
    m1 = r
    r += 2; co.write(f'A{r}', 'Precision', head); co.write(f'B{r}', 'Bytes', headr); co.write(f'C{r}', '', head)
    p0 = r + 1
    for n, b in PRECISIONS:
        r += 1; co.write(f'A{r}', n, text); co.write(f'B{r}', b, num(BLUE, '0.0')); co.write(f'C{r}', 'per parameter', grey)
    p1 = r
    co.freeze_panes(5, 1)

    # Calculations: one formula per row, copied across. D:G are the four GPUs, I onwards the chosen one under other assumptions.
    cases = [('Expected', None, 'F')] + [(x[1], x[0], c) for x in ASSUME for c in 'EG']
    cols = [(L(3 + i), 'gpu', i) for i in range(4)] + [(L(8 + i), 'case', i) for i in range(len(cases))]
    last = cols[-1][0]
    ca.set_column('A:A', 44); ca.set_column('B:B', 14); ca.set_column('C:C', 2); ca.set_column('D:G', 15); ca.set_column('H:H', 2); ca.set_column(f'I:{last}', 15)
    ca.write('A1', 'Calculations', title); ca.write('A2', 'Nothing is typed in here. Each row is one formula, copied across. Read it top to bottom.', sub)
    ca.write('D4', 'The four GPUs, with the chosen scenario', sec); ca.write('I4', 'The chosen GPU, changing one assumption at a time', sec)
    ca.set_row(4, 44); ca.write('A5', 'Step', head); ca.write('B5', 'Unit', head)
    row, R = 5, {}
    def step(key, name, unit, fn, nf='#,##0'):
        nonlocal row
        row += 1; R[key] = row
        ca.write(f'A{row}', name, text); ca.write(f'B{row}', unit, grey)
        for c, kd, i in cols: f(ca, f'{c}{row}', '=' + fn(c, kd, i), num(GREEN, nf))
    def section(name):
        nonlocal row
        row += 2; ca.write(f'A{row}', name, sec)
    for c, kd, i in cols:
        if kd == 'gpu': f(ca, f'{c}5', f'=Constants!$A${g0 + i}', headr)
        else: ca.write(f'{c}5', cases[i][0] + ('' if cases[i][1] is None else {'E': ', low', 'G': ', high'}[cases[i][2]]), headr)
    row = 5
    section('1. What goes in')
    pick = 'Calculations!$B$PICK'  # replaced below, once the row is known
    gcol = lambda k: (lambda c, kd, i: f'Constants!${k}${g0 + i}' if kd == 'gpu' else f'INDEX(Constants!${k}${g0}:${k}${g1},{pick_cell})')
    pick_cell = '$D$4000'
    body_start = row
    # The chosen GPU's row sits under the totals; its place is fixed first so the rows above can point to it.
    n_rows = 5 + 1 + len(ASSUME) + 2 + 1 + 3 + 2 + len(SIZES) * 2 + 1 + 2 + 7 + 2
    pick_row = body_start + n_rows - 1
    pick_cell = f'$D${pick_row}'
    for k, name, unit, c_, nf in [('mem', 'GPU memory', 'GB', 'B', '0'), ('bw', 'Memory speed', 'GB/s', 'C', '#,##0'), ('watt', 'Power', 'W', 'D', '0'), ('rate', 'Rent today', '$ / hour', 'E', '$0.00'), ('card', 'Card price', '$', 'F', '$#,##0')]:
        step(k, name, unit, gcol(c_), nf)
    for x in ASSUME:
        def live(c, kd, i, k=x[0]):
            return f'Constants!$B${A[k]}' if kd == 'gpu' else f"Constants!${cases[i][2] if cases[i][1] in (None, k) else 'F'}${A[k]}"
        step(x[0], x[1], x[2], live, x[7])
    section('2. How much the model needs')
    mod = lambda k: f'INDEX(Constants!${k}${m0}:${k}${m1},Charts!$C$6)'
    step('weights', 'Memory for the model', 'GB', lambda c, *_: f'{mod("B")}*INDEX(Constants!$B${p0}:$B${p1},Charts!$C$8)/10^9', '#,##0.0')
    step('talk', 'Memory for one conversation', 'GB', lambda c, *_: f'2*{mod("C")}*{mod("D")}*{mod("E")}*{X["kvb"]}/10^9*{c}{R["ctx"]}', '0.00')
    step('need', 'Conversations at the same time', 'people', lambda c, *_: f'ROUNDUP(ROUND(Charts!$B$7*{c}{R["share"]}*(1+{c}{R["spare"]}),6),0)')
    section('3. How many GPUs')
    for n in SIZES:
        w = 'one GPU' if n == 1 else f'{n} GPUs together'
        step(f'cap{n}', f'Conversations {w} can hold', 'people', lambda c, *_: (
            f'INT(MAX(0,MIN(({n}*({c}{R["mem"]}*{X["util"]}-{c}{R["keep"]})-{c}{R["weights"]})/{c}{R["talk"]},'
            f'({n}*{c}{R["bw"]}*{"1" if n == 1 else c + str(R["multi"])}*{c}{R["eff"]}*(1-{c}{R["read"]})/{c}{R["speed"]}-{c}{R["weights"]})/{c}{R["talk"]})))'))
        step(f'tot{n}', f'GPUs needed, using {w}', 'GPUs', lambda c, *_: f'IF({c}{R[f"cap{n}"]}<1,10^12,{n}*ROUNDUP({c}{R["need"]}/{c}{R[f"cap{n}"]},0))', '[>=100000000000]"too slow";#,##0')
    BIG = '[>=100000000000]"can\'t do it";$#,##0'
    step('gpus', 'GPUs to get', 'GPUs', lambda c, *_: 'MIN(' + ','.join(f'{c}{R[f"tot{n}"]}' for n in SIZES) + ')', '[>=100000000000]"can\'t do it";#,##0')
    section('4. What it costs')
    no = lambda c, x: f'IF({c}{R["gpus"]}>=10^12,10^12,{x})'
    step('rentm', 'Rent each month', '$', lambda c, *_: no(c, f'{c}{R["gpus"]}*{c}{R["rate"]}*(1+{c}{R["rentd"]})*{c}{R["hours"]}'), BIG)
    step('up', 'Buying: cards and servers', '$', lambda c, *_: no(c, f'{c}{R["gpus"]}*{c}{R["card"]}*(1+{c}{R["buyd"]})+ROUNDUP({c}{R["gpus"]}/8,0)*{c}{R["box"]}'), BIG)
    step('power', 'Buying: electricity each month', '$', lambda c, *_: no(c, f'{c}{R["gpus"]}*{c}{R["watt"]}/1000*{c}{R["pue"]}*{X["month"]}*{X["kwh"]}'), BIG)
    step('run', 'Buying: all running costs each month', '$', lambda c, *_: no(c, f'{c}{R["power"]}+{c}{R["up"]}*{c}{R["care"]}/12+{c}{R["staff"]}'), BIG)
    step('rent', 'Renting, whole period', '$', lambda c, *_: no(c, f'{c}{R["rentm"]}*{life}'), BIG)
    step('buy', 'Buying, whole period', '$', lambda c, *_: no(c, f'{c}{R["up"]}+{c}{R["run"]}*{life}'), BIG)
    step('cost', 'Total for the chosen deal', '$', lambda c, *_: f'IF(Charts!$B$10="Rent",{c}{R["rent"]},{c}{R["buy"]})', BIG)
    section('5. The answer')
    row += 1; assert row == pick_row, (row, pick_row)
    one = lambda name, unit, formula, nf, r_: (ca.write(f'A{r_}', name, text), ca.write(f'B{r_}', unit, grey), f(ca, f'D{r_}', '=' + formula, num(GREEN, nf)))
    costs = f'$D${R["cost"]}:$G${R["cost"]}'
    one('Chosen GPU, its place in the list', 'number', f'IF(Charts!$C$9=1,MATCH(MIN({costs}),{costs},0),Charts!$C$9-1)', '0', row)
    at = lambda k: f'INDEX($D${R[k]}:$G${R[k]},{pick_cell})'
    P = {}
    for k, name, unit, fm, nf in [('name', 'Chosen GPU', '', f'INDEX($D$5:$G$5,{pick_cell})', '@'), ('n', 'How many', 'GPUs', at('gpus'), '[>=100000000000]"can\'t do it";#,##0'),
                                  ('total', 'Total, whole period', '$', at('cost'), BIG), ('month', 'Per month, on average', '$', f'IF(D{row + 3}>=10^12,10^12,D{row + 3}/{life})', BIG),
                                  ('even', 'Buying is cheaper after', 'months', f'IF(OR({at("gpus")}>=10^12,{at("rentm")}<={at("run")}),"never",{at("up")}/({at("rentm")}-{at("run")}))', '0.0')]:
        row += 1; P[k] = f'Calculations!$D${row}'; one(name, unit, fm, nf, row)
    # Chart data
    row += 2; ca.write(f'A{row}', '6. Data behind the charts', sec)
    row += 1
    for c, h in zip('ADEFG', ['What moves the price most', 'Low', 'High', 'Swing', 'Rank']): ca.write(f'{c}{row}', h, head if c == 'A' else headr)
    t0 = row + 1
    base = f'$I${R["cost"]}'
    for j, x in enumerate(ASSUME):
        row += 1; lo, hi = L(9 + 2 * j), L(10 + 2 * j)
        ca.write(f'A{row}', x[1], text)
        for c, s in (('D', lo), ('E', hi)): f(ca, f'{c}{row}', f'=IF(OR({s}{R["cost"]}>=10^12,{base}>=10^12),0,{s}{R["cost"]}-{base})', num(GREEN, '$#,##0;-$#,##0'))
        f(ca, f'F{row}', f'=ABS(D{row})+ABS(E{row})+ROW()/10^6', num(GREEN, '$#,##0'))
        f(ca, f'G{row}', f'=RANK(F{row},$F${t0}:$F${t0 + len(ASSUME) - 1})', num(GREEN, '0'))
    t1 = row; row += 2
    for c, h in zip('ADE', ['The eight biggest, in order', 'Low', 'High']): ca.write(f'{c}{row}', h, head if c == 'A' else headr)
    s0 = row + 1
    for j in range(8):
        row += 1
        f(ca, f'A{row}', f'=IF(INDEX($F${t0}:$F${t1},MATCH({j + 1},$G${t0}:$G${t1},0))<1,"",INDEX($A${t0}:$A${t1},MATCH({j + 1},$G${t0}:$G${t1},0)))', text)  # no label for one that changes nothing
        for c in 'DE': f(ca, f'{c}{row}', f'=INDEX({c}${t0}:{c}${t1},MATCH({j + 1},$G${t0}:$G${t1},0))', num(GREEN, '$#,##0;-$#,##0'))
    s1 = row; row += 2
    for c, h in zip('ADE', ['Cost of each GPU, whole period', 'Rent', 'Buy']): ca.write(f'{c}{row}', h, head if c == 'A' else headr)
    b0 = row + 1
    for i in range(4):
        row += 1; c_ = L(3 + i)
        f(ca, f'A{row}', f'=IF({c_}{R["gpus"]}>=10^12,{c_}5&" (can\'t do it)",{c_}{R["gpus"]}&" × "&{c_}5)', text)
        for c, k in (('D', 'rent'), ('E', 'buy')): f(ca, f'{c}{row}', f'=IF({c_}{R[k]}>=10^12,0,{c_}{R[k]})', num(GREEN, '$#,##0'))
    b1 = row; row += 2
    for c, h in zip('ADE', ['Money spent by month', 'Rent', 'Buy']): ca.write(f'{c}{row}', h, head if c == 'A' else headr)
    l0 = row + 1
    for mth in range(0, LIFE + 1, 3):
        row += 1; ca.write(f'A{row}', mth, F(align='left', font_color=GREEN, **line))
        f(ca, f'D{row}', f'=IF({at("gpus")}>=10^12,0,{at("rentm")}*$A{row})', num(GREEN, '$#,##0'))
        f(ca, f'E{row}', f'=IF({at("gpus")}>=10^12,0,{at("up")}+{at("run")}*$A{row})', num(GREEN, '$#,##0'))
    l1 = row
    ca.freeze_panes(5, 2)

    # Charts: the toggles, the answer, the pictures.
    ch.set_column('A:A', 22); ch.set_column('B:B', 26); ch.set_column('C:C', 3); ch.set_column('D:D', 31); ch.set_column('E:L', 12)
    ch.write('A1', 'Which GPU, how many, and what does it cost?', title)
    ch.write('A2', 'A 500-person law firm wants a private AI assistant on its own GPUs. ' + SAMPLE, sub)
    ch.write('A4', 'Change these', sec); ch.write('D4', 'The answer', sec)
    tog = F(bold=True, bg_color='#FFF4D6', border=1, border_color='#D9B44A', align='left')
    hid = F(font_color='#FFFFFF', font_size=8)
    lab = F()
    glist = [AUTO] + [g[0] for g in GPUS]
    ch.write('A5', 'Click a yellow cell, then its arrow', sub)
    for r_, name, v, opts in [(6, 'Model', t['model'], [m[0] for m in MODELS]), (7, 'People using it', t['people'], PEOPLE), (8, 'Precision', t['precision'], [p[0] for p in PRECISIONS]),
                              (9, 'GPU', t['gpu'], glist), (10, 'Rent or buy', t['deal'], ['Rent', 'Buy']), (11, 'Scenario', t['scen'], SCEN)]:
        ch.write(f'A{r_}', name, lab); ch.write(f'B{r_}', v, tog); ch.set_row(r_ - 1, 20)
        ch.data_validation(f'B{r_}', {'validate': 'list', 'source': opts})
        if r_ not in (7, 10):
            f(ch, f'C{r_}', f'=MATCH(B{r_},{{{",".join(chr(34) + o + chr(34) for o in opts)}}},0)', hid)
    big = F(bold=True, font_size=22, font_color=GREEN, align='left'); ch.set_row(5, 30)
    val = lambda nf: F(bold=True, font_color=GREEN, num_format=nf, align='left')
    f(ch, 'D6', f'=IF({P["n"]}>=10^12,"This GPU can\'t do it",{P["n"]}&" × "&{P["name"]})', big)
    ch.write('D7', 'Cost per month, on average', lab); f(ch, 'E7', f'={P["month"]}', val(BIG))
    ch.write('D8', 'Cost over 36 months', lab); f(ch, 'E8', f'={P["total"]}', val(BIG))
    ch.write('D9', 'Lowest, if one assumption is off', lab); f(ch, 'E9', f'=MIN(Calculations!$J${R["cost"]}:${last}${R["cost"]})', val(BIG))
    ch.write('D10', 'Highest, if one assumption is off', lab); f(ch, 'E10', f'=MAX(Calculations!$J${R["cost"]}:${last}${R["cost"]})', val(BIG))
    ch.write('D11', 'Buying beats renting after', lab); f(ch, 'E11', f'=IF(ISNUMBER({P["even"]}),IF({P["even"]}>{life},"not within "&{life}&" months",ROUND({P["even"]},0)&" months"),"never")', val('@'))
    fnt = dict(name='Arial', size=9, color='#444444'); ttl = lambda s: dict(name=s, name_font=dict(name='Arial', size=12, bold=True), overlay=False, layout=dict(x=.02, y=.03))
    ref = lambda c, a, b: f"=Calculations!${c}${a}:${c}${b}"
    grid = dict(visible=True, line=dict(color='#E6E6E6', width=.75))
    RENT, BUY, LOW, HIGH = '#2F6FDE', '#E0902F', '#2E9E5B', '#D6453D'
    def chart(kind_, name, series, size, **axes):
        c = wb.add_chart(kind_)
        for s in series: c.add_series(s)
        c.set_title(ttl(name)); c.set_size(size); c.set_chartarea(dict(border=dict(color='#DDDDDD')))
        c.set_legend(dict(position='top', font=fnt)); c.set_x_axis({**dict(num_font=fnt, line=dict(none=True)), **axes.get('x', {})}); c.set_y_axis({**dict(num_font=fnt, line=dict(none=True), major_gridlines=grid), **axes.get('y', {})})
        return c
    money = dict(num_format='[>=1000000]$0.0,,"M";[>=1000]$0,"k";$0')
    ch.insert_chart('A13', chart(dict(type='column'), 'Cost of each GPU over 36 months', [dict(name=n, categories=ref('A', b0, b1), values=ref(c, b0, b1), fill=dict(color=k), gap=80, overlap=-5) for n, c, k in (('Rent', 'D', RENT), ('Buy', 'E', BUY))], dict(width=560, height=330), y=money))
    ch.insert_chart('D13', chart(dict(type='line'), 'Rent or buy: money spent by month', [dict(name=n, categories=ref('A', l0, l1), values=ref(c, l0, l1), line=dict(color=k, width=2.5)) for n, c, k in (('Rent', 'D', RENT), ('Buy', 'E', BUY))], dict(width=560, height=330), y=money, x=dict(name='Months', name_font=fnt)), dict(x_offset=205))
    ch.insert_chart('A30', chart(dict(type='bar', subtype='stacked'), 'What moves the price most, against the expected case', [dict(name=n, categories=ref('A', s0, s1), values=ref(c, s0, s1), fill=dict(color=k), gap=45) for n, c, k in (('Low-cost case', 'D', LOW), ('High-cost case', 'E', HIGH))], dict(width=1140, height=380),
                    y=dict(reverse=True, label_position='low', major_gridlines=dict(visible=False)), x=dict(num_format='[>=1000]+$#,##0,"k";[<=-1000]-$#,##0,"k";$0', major_gridlines=grid, label_position='high')))
    for ws, wide in ((ch, 1), (co, 1), (ca, 2)):
        ws.set_landscape(); ws.set_paper(9); ws.fit_to_pages(wide, 1 if ws is ch else 0)
    ch.activate()
    wb.close()


# --- stored results and checks ------------------------------------------------------------------------------
def recalc(files, work, n=0):  # n: several LibreOffices can run at once, each with its own profile
    out = work / f'out{n}'; out.mkdir(exist_ok=True)
    for x in files:  # openpyxl saves formulas without results, so LibreOffice has to work them all out
        openpyxl.load_workbook(x).save(x)
    subprocess.run(['libreoffice', f'-env:UserInstallation=file://{work}/profile{n}', '--headless', '--convert-to', 'xlsx', '--outdir', str(out), *map(str, files)], check=True, capture_output=True)
    return [openpyxl.load_workbook(out / x.name, data_only=True) for x in files]


def main():
    # LibreOffice from a snap can only read visible folders under home.
    work = Path(tempfile.mkdtemp(prefix='business-case-', dir=Path.home()))
    try:
        first = work / 'first.xlsx'; build(first, DEFAULT)
        book = recalc([first], work)[0]
        stored = {(ws.title, c.coordinate): c.value for ws in book for row in ws.iter_rows() for c in row if c.value is not None}
        bad = {k: v for k, v in stored.items() if isinstance(v, str) and v.startswith('#')}
        assert not bad, bad
        assert stored[('Charts', 'E8')] > 0, 'LibreOffice did not recalculate'
        build(OUT, DEFAULT, stored)
        chips = []
        for m, p in itertools.product(MODELS, PEOPLE):
            s = solve({**DEFAULT, 'model': m[0], 'people': p})
            chips.append(dict(model=m[0], people=p, gpu=s['gpu'], gpus=s['gpus'], monthly=round(s['monthly']), low=round(s['low'] / LIFE), high=round(s['high'] / LIFE) if s['high'] < NONE else None))
        CHIPS.write_text(json.dumps(chips, indent=1) + '\n')
        for c in chips: print(c)
        if '--check' in sys.argv:
            combos = [dict(zip(DEFAULT, v)) for v in itertools.product([m[0] for m in MODELS], PEOPLE, [p[0] for p in PRECISIONS], [AUTO] + [g[0] for g in GPUS], ['Rent', 'Buy'], SCEN)]
            files = []
            for i, t in enumerate(combos): files.append(work / f'c{i}.xlsx'); build(files[-1], t)
            wrong = 0
            size = 45
            with ThreadPoolExecutor(6) as pool:
                books = pool.map(lambda k: recalc(files[k:k + size], work, k + 1), range(0, len(files), size))
                for t, b in zip(combos, itertools.chain.from_iterable(books)):
                    s, w = solve(t), b['Charts']
                    errs = [c.value for ws in b for row in ws.iter_rows() for c in row if isinstance(c.value, str) and c.value.startswith('#')]
                    name = w['D6'].value
                    ok = not errs and (name == f"{s['gpus']} × {s['gpu']}" if s['gpus'] < NONE else "can't" in name) and all(abs(w[c].value - s[q]) <= max(.01, 1e-9 * s[q]) for c, q in (('E7', 'monthly'), ('E8', 'total'), ('E9', 'low'), ('E10', 'high')))
                    if not ok: wrong += 1; print('MISMATCH', t, s, name, [w[f'E{q}'].value for q in range(7, 12)], errs[:3])
            print(f'{len(combos)} combinations, {wrong} wrong')
            sys.exit(bool(wrong))
    finally:
        shutil.rmtree(work)


main()
