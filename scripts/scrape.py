#!/usr/bin/env python3
"""PolitiFact scraper — outputs data/politifact_scraped.csv (500 rows)"""

import requests
from bs4 import BeautifulSoup
import pandas as pd
import time
import random
from pathlib import Path

OUT = Path(__file__).parent.parent / "data" / "politifact_scraped.csv"
BASE = "https://www.politifact.com"
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
VALID = {"true", "mostly-true", "half-true", "barely-true", "false", "pants-fire", "full-flop", "half-flip"}
MAP = {"pants-on-fire": "pants-fire", "pants on fire": "pants-fire"}


def scrape_page(page: int) -> list:
    try:
        r = requests.get(f"{BASE}/factchecks/list/?page={page}", headers=HEADERS, timeout=10)
        r.raise_for_status()
    except Exception as e:
        print(f"  page {page} error: {e}")
        return []
    soup = BeautifulSoup(r.text, "html.parser")
    rows = []
    for item in soup.select("li.o-listicle__item"):
        try:
            claim = item.select_one(".m-statement__quote")
            verdict_el = item.select_one(".m-statement__meter img")
            speaker = item.select_one(".m-statement__name")
            date_el = item.select_one(".m-statement__desc")
            link = item.select_one("a.m-statement__quote")
            subj = item.select_one(".m-statement__subject")
            if not claim or not verdict_el:
                continue
            raw = verdict_el.get("alt", "").strip().lower().replace(" ", "-")
            verdict = MAP.get(raw, raw)
            if verdict not in VALID:
                continue
            rows.append({
                "claim": claim.get_text(strip=True),
                "verdict": verdict,
                "speaker": speaker.get_text(strip=True) if speaker else "Unknown",
                "date": date_el.get_text(strip=True)[:40] if date_el else "",
                "url": BASE + link["href"] if link else "",
                "subject": subj.get_text(strip=True) if subj else "",
            })
        except Exception:
            continue
    return rows


def run():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    rows, page = [], 1
    print("Scraping PolitiFact...")
    while len(rows) < 500:
        batch = scrape_page(page)
        if not batch:
            break
        rows.extend(batch)
        print(f"  Page {page}: +{len(batch)} -> {len(rows)} total")
        page += 1
        time.sleep(random.uniform(0.5, 1.2))
    df = pd.DataFrame(rows[:500])
    df.to_csv(OUT, index=False, encoding="utf-8")
    print(f"\nSaved {len(df)} rows to {OUT}")
    print(df["verdict"].value_counts().to_string())


if __name__ == "__main__":
    run()
