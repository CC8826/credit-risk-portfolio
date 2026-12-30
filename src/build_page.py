"""Put the summary numbers and the 30,000 packed accounts into the page template and write index.html."""
import base64, json
import numpy as np, pandas as pd
from paths import ROOT, TMP

d = pd.read_csv(ROOT / "app" / "cards.csv")
late = d.s6.clip(0, 3); limit = pd.cut(d.lim, [0, 50000, 100000, 200000, 300000, 9e9], labels=False).astype(int); used = d.bal / d.lim
use = np.select([d.bal.isna(), used <= 0, used <= .3, used <= .6, used <= .9], [0, 0, 1, 2, 3], 4)
dots = (late * 50 + limit * 10 + use * 2 + d.y).astype("uint8").values                 # one byte per account
page = (ROOT / "src" / "page_template.html").read_text(encoding="utf-8")
for tag, text in {"/*CUBE*/": (TMP / "cube.json").read_text(), "/*SCORE*/": (TMP / "score.json").read_text(), "/*DOTS*/": json.dumps(base64.b64encode(dots.tobytes()).decode()), "/*NA*/": json.dumps([int(i) for i in np.flatnonzero(d.bal.isna())])}.items():
    page = page.replace(tag, text)
(ROOT / "index.html").write_text(page, encoding="utf-8")
