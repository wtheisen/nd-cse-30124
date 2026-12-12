# Writes the home page's network teaser: python3 scripts/teaser_svg.py src/_includes/teaser.svg
# index.njk inlines it, so its <style> can follow the site's theme toggle (html[data-theme]):
# the colours below are the light theme's, and the style block swaps ink and edges for gruvbox-dark.
# static/img/teaser.png is the light version rendered at 2x, for anything that wants a bitmap.
W, H = 554, 300
xs = [57, 131, 205, 276, 350, 424, 498]
sizes = [4, 4, 5, 7, 5, 3, 3]
R = 13
def ys(n):
    span = {3: 110, 4: 162, 5: 218, 7: 270}[n]
    top = H / 2 - span / 2
    return [top + i * span / (n - 1) for i in range(n)]
cols = [[(x, y) for y in ys(n)] for x, n in zip(xs, sizes)]
fill = lambda i: "#FFD45C" if i == 0 else "#F58C7C" if i == len(cols) - 1 else "#5BA8D0"
out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Arial, Helvetica, sans-serif" class="teaser-svg" role="img" aria-label="A fully connected neural network: inputs x1 to x4, five hidden layers, outputs y1 to y3">',
       '<style>html[data-theme="gruvbox-dark"] .teaser-svg line { stroke: #a89984; }'
       ' html[data-theme="gruvbox-dark"] .teaser-svg text { fill: #ebdbb2; }'
       ' html[data-theme="gruvbox-dark"] .teaser-svg circle { stroke: #1d2021; }</style>']
for a, b in zip(cols, cols[1:]):
    for (x1, y1) in a:
        for (x2, y2) in b:
            out.append(f'<line x1="{x1}" y1="{y1:.1f}" x2="{x2}" y2="{y2:.1f}" stroke="#333" stroke-width="0.8"/>')
for k, (x, y) in enumerate(cols[0]):
    out.append(f'<line x1="30" y1="{y:.1f}" x2="{x}" y2="{y:.1f}" stroke="#333" stroke-width="1"/>')
    out.append(f'<text x="22" y="{y + 5:.1f}" font-size="15" text-anchor="end" fill="#333">x{k + 1}</text>')
for k, (x, y) in enumerate(cols[-1]):
    out.append(f'<line x1="{x}" y1="{y:.1f}" x2="{W - 30}" y2="{y:.1f}" stroke="#333" stroke-width="1"/>')
    out.append(f'<text x="{W - 22}" y="{y + 5:.1f}" font-size="15" fill="#333">y{k + 1}</text>')
for i, col in enumerate(cols):
    for (x, y) in col:
        out.append(f'<circle cx="{x}" cy="{y:.1f}" r="{R}" fill="{fill(i)}" stroke="#444" stroke-width="1.2"/>')
out.append("</svg>")
open(__import__("sys").argv[1], "w").write("\n".join(out) + "\n")
