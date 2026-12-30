from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
RAW=ROOT/'data'/'raw';TMP=ROOT/'data'/'build';OUT=ROOT/'workbooks'
for p in(RAW,TMP,OUT):p.mkdir(parents=True,exist_ok=True)
