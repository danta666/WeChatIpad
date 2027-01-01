"""Search fictional video pages locally. Requires Python 3.9+."""
import json
import sys
from pathlib import Path


PAGES = Path(__file__).resolve().parents[1] / "fixtures" / "pages.json"


def search(pages, keyword):
    """Keep the first match per clip and reject broken pagination."""
    if not isinstance(keyword, str) or not keyword.strip():
        raise ValueError("Please supply a non-blank keyword")
    term = keyword.strip().casefold()
    seen_pages = set()
    results = {}
    cursor = "first"

    while cursor is not None:
        if not isinstance(cursor, str) or cursor not in pages:
            raise ValueError("Unknown page")
        if cursor in seen_pages:
            raise ValueError("Repeated page")
        seen_pages.add(cursor)
        page = pages[cursor]
        for clip in page["items"]:
            if term in clip["title"].casefold():
                results.setdefault(clip["id"], clip)
        cursor = page["next"]
    return list(results.values())


def main():
    keyword = sys.argv[1] if len(sys.argv) > 1 else "春茶"
    try:
        results = search(json.loads(PAGES.read_text(encoding="utf-8")), keyword)
    except (ValueError, OSError, KeyError, TypeError) as error:
        raise SystemExit(f"Cannot read demo catalog: {error}") from error
    for clip in results:
        print(f"{clip['id']}  {clip['title']}  /  {clip['author']}")
    print(f"clips={len(results)}")


if __name__ == "__main__":
    main()
