"""Download the two public datasets into data/raw. Needs git."""
import subprocess,tempfile,urllib.request
import pyreadr
from paths import RAW

print("Loans: LendingClub, as published by H2O.ai (17 MB)")
urllib.request.urlretrieve("https://raw.githubusercontent.com/h2oai/app-consumer-loan/master/data/loan.csv", RAW / "loans.csv")

print("Cards: UCI Default of Credit Card Clients, from the R package creditmodel")
with tempfile.TemporaryDirectory() as t:
    subprocess.run(["git", "clone", "-q", "--depth", "1", "https://github.com/cran/creditmodel", t], check=True)
    pyreadr.read_r(t + "/data/UCICreditCard.rda")["UCICreditCard"].to_csv(RAW / "cards.csv", index=False)
