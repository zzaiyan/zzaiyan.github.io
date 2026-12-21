"""Read one complete public profile. Never derive the profile total from its rows."""
from datetime import datetime, timezone
from urllib.parse import parse_qs, urlencode, urlsplit
from urllib.request import Request, urlopen

from bs4 import BeautifulSoup


def parse_profile(raw, author_id, observed):
    soup = BeautifulSoup(raw, "html.parser")
    more = soup.select_one("#gsc_bpf_more")
    if more is None or not more.has_attr("disabled"):
        raise ValueError("Incomplete profile or more than one page")
    total = soup.select_one("#gsc_rsb_st td.gsc_rsb_std")
    if not total or not total.get_text(strip=True).isdecimal():
        raise ValueError("Missing profile total")
    pubs = {}
    for row in soup.select("#gsc_a_b tr"):
        title = row.select_one("a.gsc_a_at[href]")
        count = row.select_one("a.gsc_a_ac[href]")
        if not title or not count:
            raise ValueError("Incomplete publication row")
        query = parse_qs(urlsplit(title["href"]).query)
        key = query.get("citation_for_view", [""])[0]
        if not key.startswith(author_id + ":") or key in pubs:
            raise ValueError("Foreign or duplicate publication ID")
        value = count.get_text(strip=True)
        # Scholar renders an empty link for an uncited paper. Missing cells are errors.
        if not value and not count["href"]:
            value = "0"
        if not value.isdecimal():
            raise ValueError("Invalid publication count")
        pubs[key] = {"num_citations": int(value)}
    return {"scholar_id": author_id, "citedby": int(total.get_text(strip=True)),
            "citedby_source": "profile", "updated": observed, "publications": pubs}


def fetch_profile(author_id):
    query = urlencode({"user": author_id, "hl": "en", "pagesize": 100})
    request = Request("https://scholar.google.com/citations?" + query,
                      headers={"Cache-Control": "no-cache"})
    with urlopen(request, timeout=15) as response:
        raw = response.read()
    return parse_profile(raw, author_id, datetime.now(timezone.utc).isoformat())
