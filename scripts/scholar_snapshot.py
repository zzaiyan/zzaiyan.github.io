from datetime import datetime
import json
import os
from pathlib import Path
import tempfile


SITE_SNAPSHOT = Path(__file__).resolve().parent.parent / "_data" / "metrics" / "google_scholar.json"


def parse_updated(snapshot):
    # Python 3.10 requires an explicit UTC offset in place of the ISO Z suffix.
    stamp = snapshot["updated"]
    return datetime.fromisoformat(stamp[:-1] + "+00:00" if stamp.endswith("Z") else stamp)


def validate_author(author: dict) -> None:
    if not isinstance(author, dict):
        raise ValueError("Invalid Google Scholar snapshot")
    if not isinstance(author.get("scholar_id"), str) or not author["scholar_id"]:
        raise ValueError("Missing Google Scholar author ID")
    if author.get("citedby_source") != "profile":
        raise ValueError("Snapshot must use the profile citedby total; rerun data:refresh")
    if type(author.get("citedby")) is not int or author["citedby"] < 0:
        raise ValueError("Invalid total citation count")
    if not isinstance(author.get("updated"), str):
        raise ValueError("Missing snapshot update time")
    updated = parse_updated(author)
    if updated.tzinfo is None:
        raise ValueError("Snapshot update time must include a timezone")

    publications = author.get("publications")
    if not isinstance(publications, dict) or not publications:
        raise ValueError("Google Scholar returned no publications")
    prefix = author["scholar_id"] + ":"
    for publication_id, publication in publications.items():
        if (not isinstance(publication_id, str) or not publication_id.startswith(prefix)
                or len(publication_id) == len(prefix)):
            raise ValueError("Invalid publication ID")
        if not isinstance(publication, dict):
            raise ValueError(f"Invalid publication record: {publication_id}")
        citation_count = publication.get("num_citations")
        if type(citation_count) is not int or citation_count < 0:
            raise ValueError(f"Invalid publication citation count: {publication_id}")


def write_json_atomically(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    handle = tempfile.NamedTemporaryFile(
        mode="w",
        encoding="utf-8",
        dir=path.parent,
        prefix=f".{path.name}.",
        delete=False,
    )
    temporary_path = Path(handle.name)
    try:
        with handle:
            json.dump(data, handle, ensure_ascii=False, indent=2)
            handle.write("\n")
        os.replace(temporary_path, path)
    finally:
        temporary_path.unlink(missing_ok=True)


def check_successor(current, candidate):
    """Reject partial, stale or unrelated responses before any replacement."""
    validate_author(current)
    validate_author(candidate)
    if candidate["scholar_id"] != current["scholar_id"]:
        raise ValueError("Google Scholar author changed")
    if not current["publications"].keys() <= candidate["publications"].keys():
        raise ValueError("Incomplete publication coverage")
    if parse_updated(candidate) <= parse_updated(current):
        raise ValueError("Out-of-order Scholar snapshot")


def sync_site_snapshot(author, destination=SITE_SNAPSHOT, confirm=None):
    current = json.loads(destination.read_text(encoding="utf-8"))
    check_successor(current, author)
    decreased = author["citedby"] < current["citedby"] or any(
        author["publications"][key]["num_citations"] < old["num_citations"]
        for key, old in current["publications"].items()
    )
    if decreased:
        if not confirm:
            raise ValueError("Decrease needs confirmation")
        second = confirm()
        check_successor(author, second)
        if any(second[k] != author[k] for k in ("citedby", "publications")):
            raise ValueError("Could not confirm decreased citations")
        author = second
    write_json_atomically(destination, author)
    return author
