import json
import os
import sys
import time

from scholar_profile import fetch_profile
from scholar_snapshot import SITE_SNAPSHOT, sync_site_snapshot


def main():
    current = json.loads(SITE_SNAPSHOT.read_text(encoding="utf-8"))
    scholar_id = os.environ.get("GOOGLE_SCHOLAR_ID") or current["scholar_id"]

    def confirm():
        print("Rechecking citation decrease against a second profile response.", flush=True)
        time.sleep(3)
        return fetch_profile(scholar_id)

    snapshot = sync_site_snapshot(fetch_profile(scholar_id), confirm=confirm)
    print(f"Google Scholar profile citations: {snapshot['citedby']}.")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"Scholar refresh failed: {error}", file=sys.stderr)
        sys.exit(1)
