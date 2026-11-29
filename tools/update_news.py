#!/usr/bin/env python3
"""Daily AI news updater. Standard library only: no API key and no cost.

A story counts as big when at least two different outlets cover it. At most two new stories are added a day.
Only the outlet's own headline and links are shown: nothing is summarised or rewritten.
It writes news-auto.js; the hand-written items in news-data.js are never touched.

  python tools/update_news.py            update news-auto.js
  python tools/update_news.py --dry-run  show what would be picked, and write nothing
"""
import html, json, math, os, re, sys, time, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from urllib.parse import urlsplit, urlunsplit
from zoneinfo import ZoneInfo

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "news-auto.js")
HIDE = os.path.join(ROOT, "tools", "news-hide.txt")

# (name shown on the site, feed address, the only domain its links may point to)
FEEDS = [
    ("TechCrunch", "https://techcrunch.com/category/artificial-intelligence/feed/", "techcrunch.com"),
    ("The Verge", "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", "theverge.com"),
    ("Ars Technica", "https://arstechnica.com/ai/feed/", "arstechnica.com"),
    ("MIT Technology Review", "https://www.technologyreview.com/topic/artificial-intelligence/feed", "technologyreview.com"),
    ("BBC", "https://feeds.bbci.co.uk/news/technology/rss.xml", "bbc.com bbc.co.uk"),
    ("The Guardian", "https://www.theguardian.com/technology/artificialintelligenceai/rss", "theguardian.com"),
    ("CNBC", "https://www.cnbc.com/id/19854910/device/rss/rss.html", "cnbc.com"),
    ("WIRED", "https://www.wired.com/feed/tag/ai/latest/rss", "wired.com"),
]

PER_DAY, KEEP, WINDOW_HOURS = 2, 12, 60      # new stories a day, stories kept, how many hours back to look
THRESHOLD = 0.28                             # how alike two headlines must be; raise it if unrelated stories get paired

ABOUT_AI = re.compile(r"\b(AI|A\.I\.|artificial intelligence|OpenAI|Anthropic|Claude|ChatGPT|Gemini|DeepMind|LLMs?|chatbots?|Copilot|Mistral|xAI|Grok)\b", re.I)
# rumour, gossip, opinion and shopping pieces stay off a club website
SKIP = re.compile(r"\b(rumou?r\w*|reportedly|allegedly|sources say|affair|sex\w*|opinion|op-ed|review|how to|deals?|discount|podcast|newsletter|the download|black friday|cyber monday|gift guide)\b|\?\s*$", re.I)

STOP = set("""a an and are as at be been but by can could for from get gets has have how in into is it its just more most new now of on or
our out over says said say than that the their this to up was what when why will with would you your after about against amid all also
ai artificial intelligence model models company companies tech technology week day year first big latest here there they them who
make makes making use used using users may might not no one two""".split())


# different wordings outlets use for the same event
SAME_WORD = [(re.compile(p), w) for p, w in (
    (r"\bcounter[- ]?(?:sues|sued|suing|suit|sue)\b", "countersuit"),
    (r"\b(?:sues|sued|suing|lawsuit)\b", "lawsuit"),
    (r"\b(?:acquires|acquired|acquisition|buys|buying)\b", "acquire"),
    (r"\b(?:launches|launched|unveils|unveiled|announces|announced|releases|released)\b", "launch"),
)]


def tokens(text):
    out = set()
    text = text.lower().replace("\u2019s", "").replace("'s", "")
    for pattern, word in SAME_WORD:
        text = pattern.sub(word, text)
    for w in re.findall(r"[a-z0-9]+(?:\.[0-9]+)?", text):
        if len(w) > 4 and w.endswith("s") and not w.endswith("ss"):
            w = w[:-1]
        if len(w) > 1 and w not in STOP:
            out.add(w)
    return out


def clean(text):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]*>", " ", text or ""))).strip()


def safe_url(url, domains):
    u = urlsplit((url or "").strip())
    host = (u.hostname or "").lower()
    if u.scheme != "https" or not any(host == d or host.endswith("." + d) for d in domains.split()):
        return ""
    return urlunsplit((u.scheme, u.netloc, u.path, "", ""))     # drops tracking parameters


def when(text):
    try:
        d = parsedate_to_datetime(text)
    except (TypeError, ValueError):
        try:
            d = datetime.fromisoformat(text.strip().replace("Z", "+00:00"))
        except (AttributeError, ValueError):
            return None
    return d if d.tzinfo else d.replace(tzinfo=timezone.utc)


def read_feed(name, url, domains):
    req = urllib.request.Request(url, headers={"User-Agent": "news-feed-reader/1.0"})
    with urllib.request.urlopen(req, timeout=25) as r:
        raw = r.read(3_000_000)
    if b"<!DOCTYPE" in raw[:2000] or b"<!ENTITY" in raw:
        raise ValueError("feed declares XML entities")
    items = []
    for node in ET.fromstring(raw).iter():
        if node.tag.split("}")[-1] not in ("item", "entry"):
            continue
        f = {}
        for child in node:
            tag = child.tag.split("}")[-1]
            if tag == "link":
                if child.get("rel", "alternate") == "alternate":
                    f.setdefault("link", child.get("href") or child.text)
            else:
                f.setdefault(tag, child.text)
        title = clean(f.get("title"))
        link = safe_url(f.get("link"), domains)
        date = when(f.get("pubDate") or f.get("published") or f.get("updated") or f.get("date") or "")
        if title and link and date:
            items.append({"summary": clean(f.get("description") or f.get("summary") or f.get("content")), "outlet": name, "title": title[:180], "url": link, "date": date})
    return items


def read_with_retry(name, url, domains, waits=(5, 20)):
    """A feed that times out or errors gets two more tries before it is skipped."""
    for wait in waits:
        try:
            return read_feed(name, url, domains)
        except Exception as e:
            print("retrying", name, "in", wait, "s -", e)
            time.sleep(wait)
    return read_feed(name, url, domains)


def similar(a, b, idf):
    """Same story? Needs several shared words, weighted so that rare words (names, products) count most."""
    shared = a & b
    if len(shared) < 3:
        return 0.0
    weight = lambda s: math.sqrt(sum(idf.get(w, 4.0) ** 2 for w in s))
    return sum(idf.get(w, 4.0) ** 2 for w in shared) / (weight(a) * weight(b) or 1)


def load():
    try:
        s = open(OUT, encoding="utf-8").read()
        return json.loads(s[s.index("{"):s.rindex("}") + 1])
    except (OSError, ValueError):
        return {"checked": "", "items": []}


def main():
    dry = "--dry-run" in sys.argv
    now = datetime.now(timezone.utc)
    try:
        today = now.astimezone(ZoneInfo("America/Los_Angeles")).date().isoformat()
    except Exception:                                      # Windows without the tzdata package
        today = (now - timedelta(hours=8)).date().isoformat()

    articles, working = [], 0
    for name, url, domains in FEEDS:
        try:
            got = read_with_retry(name, url, domains)
            working += 1
            articles += got
        except Exception as e:                             # one broken feed must not stop the rest
            print("feed failed:", name, "-", e)
    if working < 4:
        sys.exit("Too few feeds answered; leaving the news as it is.")

    recent = [a for a in articles if timedelta(0) <= now - a["date"] <= timedelta(hours=WINDOW_HOURS)
              and ABOUT_AI.search(a["title"]) and not SKIP.search(a["title"])]
    for a in recent:
        a["t"] = tokens(a["title"])
    df = {}
    for a in articles:
        for w in tokens(a["title"]):
            df[w] = df.get(w, 0) + 1
    idf = {w: math.log((len(articles) + 1) / (n + 0.5)) for w, n in df.items()}

    clusters = []                                          # each new article is compared with the first one only, so unrelated stories cannot chain together
    for a in sorted(recent, key=lambda a: a["date"]):
        best = max(clusters, key=lambda c: similar(a["t"], c[0]["t"], idf), default=None)
        if best and similar(a["t"], best[0]["t"], idf) >= THRESHOLD:
            best.append(a)
        else:
            clusters.append([a])
    big = [c for c in clusters if len({a["outlet"] for a in c}) >= 2]
    big.sort(key=lambda c: (len({a["outlet"] for a in c}), max(a["date"] for a in c)), reverse=True)

    data = load()
    try:
        hidden = [l.strip().lower() for l in open(HIDE, encoding="utf-8") if l.strip() and not l.startswith("#")]
    except OSError:
        hidden = []
    is_hidden = lambda item: any(h in (item["title"] + " " + " ".join(s["url"] for s in item["sources"])).lower() for h in hidden)
    data["items"] = [i for i in data["items"] if not is_hidden(i)]

    hand = open(os.path.join(ROOT, "news-data.js"), encoding="utf-8").read()
    known_titles = [tokens(t) for t in re.findall(r'title:\s*"([^"]+)"', hand)]
    known_titles += [tokens(s["headline"]) for i in data["items"] for s in i["sources"]]
    known_urls = set(re.findall(r'https://[^"\s]+', hand)) | {s["url"] for i in data["items"] for s in i["sources"]}

    room = PER_DAY - sum(1 for i in data["items"] if i["added"] == today)
    added = []
    for c in big:
        if room <= 0:
            break
        sources, seen = [], set()
        for a in c:
            if a["outlet"] not in seen:
                seen.add(a["outlet"])
                sources.append({"name": a["outlet"], "url": a["url"], "headline": a["title"]})
        item = {"date": c[0]["date"].date().isoformat(), "added": today, "title": c[0]["title"], "sources": sources[:3]}
        if is_hidden(item) or any(a["url"] in known_urls for a in c):
            continue
        if any(similar(a["t"], k, idf) >= THRESHOLD for a in c for k in known_titles):
            continue
        added.append(item)
        known_titles += [a["t"] for a in c]
        room -= 1

    print(f"{working} of {len(FEEDS)} feeds, {len(recent)} recent AI headlines, {len(big)} covered by 2+ outlets, {len(added)} to add")
    if dry:
        for c in big:
            print(f"\n[{len({a['outlet'] for a in c})} outlets]")
            for a in c:
                print(f"  {similar(a['t'], c[0]['t'], idf):.2f}  {a['outlet']}: {a['title']}")
        return
    data["items"] = sorted(added + data["items"], key=lambda i: (i["added"], i["date"]), reverse=True)[:KEEP]
    data["checked"] = today
    body = json.dumps(data, indent=2, ensure_ascii=False).replace("<", "\\u003c").replace("\u2028", " ").replace("\u2029", " ")
    with open(OUT, "w", encoding="utf-8", newline="\n") as f:
        f.write("/* Written by tools/update_news.py. Do not edit: to remove a story, add a word or link to tools/news-hide.txt */\n")
        f.write("window.NEWS_AUTO = " + body + ";\n")


if __name__ == "__main__":
    main()
