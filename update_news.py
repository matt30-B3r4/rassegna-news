import datetime
import html
import json
import os
import re
import urllib.request
from zoneinfo import ZoneInfo

import feedparser
from google import genai
from google.genai import types

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NEWS_PATH = os.path.join(ROOT_DIR, "news.json")
MODEL_NAME = "gemini-2.5-flash"
MAX_PER_FEED = 8

FEEDS = {
    "Italia / Cronaca / Politica": [
        "https://www.ansa.it/sito/ansait_rss.xml",
        "https://tg24.sky.it/rss/sky_tg24_cronaca.xml",
        "https://tg24.sky.it/rss/sky_tg24_politica.xml",
    ],
    "Esteri e Geopolitica": [
        "https://tg24.sky.it/rss/sky_tg24_mondo.xml",
        "https://feeds.bbci.co.uk/news/world/rss.xml",
    ],
    "Economia e Finanza": [
        "https://www.ansa.it/sito/notizie/economia/economia_rss.xml",
        "https://tg24.sky.it/rss/sky_tg24_economia.xml",
    ],
    "Scienza e Tecnologia": [
        "https://www.ansa.it/sito/notizie/tecnologia/tecnologia_rss.xml",
        "https://feeds.arstechnica.com/arstechnica/index",
    ],
    "Sport": [
        "https://sport.sky.it/rss/sky_sport_calcio.xml",
        "https://sport.sky.it/rss/sky_sport_formula1.xml",
        "https://sport.sky.it/rss/sky_sport_tennis.xml",
        "https://www.ansa.it/sito/notizie/sport/sport_rss.xml",
    ],
}


def clean_text(text: str) -> str:
    text = html.unescape(text or "")
    text = re.sub(r"<[^>]+>", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def fetch_feed(url: str) -> list[dict]:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0 (compatible; RassegnaUpdater/1.0)"},
    )
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = resp.read()
        parsed = feedparser.parse(data)
    except Exception as exc:
        print(f"[Warn] Impossibile leggere {url}: {exc}")
        return []

    source = clean_text(parsed.feed.get("title", url))
    items = []
    for entry in parsed.entries[:MAX_PER_FEED]:
        items.append(
            {
                "source": source,
                "title": clean_text(entry.get("title", "")),
                "summary": clean_text(entry.get("summary", ""))[:400],
                "link": entry.get("link", ""),
                "published": clean_text(entry.get("published", "")),
            }
        )
    return items


def collect_raw_news() -> str:
    blocks = []
    for group, urls in FEEDS.items():
        blocks.append(f"## GRUPPO: {group}")
        for url in urls:
            for item in fetch_feed(url):
                if not item["title"]:
                    continue
                blocks.append(
                    f"- [{item['source']}] {item['title']}\n"
                    f"  Sommario: {item['summary']}\n"
                    f"  Link: {item['link']}"
                )
    return "\n".join(blocks)


def main() -> None:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY non impostata nei Secrets.")

    with open(NEWS_PATH, "r", encoding="utf-8") as f:
        existing = json.load(f)

    raw_news = collect_raw_news()
    if not raw_news.strip():
        print("Nessuna notizia raccolta dai feed.")
        return

    now_rome = datetime.datetime.now(ZoneInfo("Europe/Rome"))
    edition_label = now_rome.strftime("Aggiornato %d/%m/%Y • %H:%M")

    prompt = f"""
Sei il caporedattore di Rassegna. Oggi è {now_rome.strftime('%d/%m/%Y %H:%M')} (Europe/Rome).
Usa ESCLUSIVAMENTE le notizie reali fornite qui sotto per generare l'array JSON `articles` (22-28 notizie totali, ben distribuite su tutte le categorie).

Categorie ammesse (`category`):
- "politica"
- "esteri"
- "cronaca"
- "economia"
- "scienza-tech"
- "sport" (obbligatorio `subCategory`: "generale", "calcio", "tennis" oppure "formula1")

Regole editoriali:
1. `isShocking`: true SOLO per eventi davvero clamorosi/eccezionali (es. dimissioni storiche, crolli di mercato, guerre/crisi improvvise, rilasci AI storici, grandi catastrofi). Massimo 3-5 articoli.
2. `importance`: intero da 50 a 100 (le notizie più importanti hanno punteggio più alto).
3. In `sport` -> `calcio`: includi SOLO partite, risultati, classifiche e tornei (niente gossip o politica federale). In `sport` -> `generale`: includi sci, basket, boxe, nuoto, atletica.
4. Per ogni articolo in `esteri`, includi `location`: {{"name": "Città, Paese", "lat": float, "lon": float}}.
5. Scrivi tutto in italiano chiaro e giornalistico. Includi `id` univoco kebab-case, `title`, `summary` (2 righe), `details` (3-4 righe), `keyPoints` (array di 2-3 punti per gli articoli principali), `readTime` ("2 min"), `source`, `publishedAt` (es. "14 Dic • 22:30"), `url`.
6. Restituisci SOLO JSON valido con struttura: {{"articles": [...]}}.

NOTIZIE GREZZE:
{raw_news}
"""

    client = genai.Client(api_key=api_key)
    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.2,
        ),
    )

    parsed = json.loads(response.text)
    articles = parsed.get("articles", [])
    if not articles:
        raise RuntimeError("Gemini ha restituito 0 articoli.")

    updated_payload = {
        "updatedAt": now_rome.isoformat(),
        "editionLabel": edition_label,
        "sportCenter": existing.get("sportCenter", {}),
        "articles": articles,
    }

    with open(NEWS_PATH, "w", encoding="utf-8") as f:
        json.dump(updated_payload, f, ensure_ascii=False, indent=2)

    print(f"Aggiornati {len(articles)} articoli in {NEWS_PATH}")


if __name__ == "__main__":
    main()
