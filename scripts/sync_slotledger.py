"""Render the public session data from a sibling SlotLedger checkout.

Run python3 scripts/sync_slotledger.py --write after editing the lab. Without
--write this compares both repositories without touching either working tree.
"""
import argparse
import json
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "_data/roadmap_sessions.json"


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def render(repo):
    calendar = load(ROOT / "_data/six_week_roadmap.json")
    start = date.fromisoformat(calendar["startDate"])
    weeks = load(repo / "lab/weeks.json")
    days = load(repo / "lab/guide.json")
    if len(days) != 42 or len(weeks) != 6 or len(calendar["weeks"]) != 6:
        raise ValueError("Expected six weeks and 42 calendar entries")
    for index, week in enumerate(weeks):
        schedule = calendar["weeks"][index]
        if schedule["number"] != index + 1 or len(schedule["readingList"]) != 5:
            raise ValueError(f"Expected five reading links for week {index + 1}")
        week["sessions"] = []
        for key in ("reading", "reference"):
            if not (repo / week[key]).is_file():
                raise ValueError(week[key])
        senior = week.get("senior")
        if not isinstance(senior, dict):
            raise ValueError(f"Missing senior check for week {index + 1}")
        for key in ("title", "proves", "command", "suite"):
            if not isinstance(senior.get(key), str) or not senior[key].strip():
                raise ValueError(f"Missing senior.{key} for week {index + 1}")
        expected_command = f"npm run test:senior -- week-{index + 1}"
        if senior["command"] != expected_command:
            raise ValueError(
                f"Unexpected senior command for week {index + 1}: {senior['command']}"
            )
        suite = senior["suite"]
        if not suite.startswith(f"tests/senior/week-{index + 1}/") or not (repo / suite).is_file():
            raise ValueError(f"Missing senior suite for week {index + 1}: {suite}")
    number = 0
    for offset, day in enumerate(sorted(days, key=lambda item: item["date"])):
        stamp = start + timedelta(days=offset)
        index = offset // 7
        week_start = start + timedelta(days=index * 7)
        review_day = max(
            week_start + timedelta(days=i)
            for i in range(7)
            if (week_start + timedelta(days=i)).weekday() != 6
        )
        kind = "rest" if stamp.weekday() == 6 else "review" if stamp == review_day else "build"
        if day["date"] != stamp.isoformat() or day["kind"] != kind or day["week"] != index + 1:
            raise ValueError(f"Unexpected calendar entry for {stamp}")
        if kind == "rest":
            continue
        number += 1
        session = {key: day[key] for key in ("date", "kind", "title", "steps", "lab")}
        session.update(number=number, checks=day["tests"])
        if not day["lab"]["inspect"] or not day["tests"]:
            raise ValueError(f"Missing comparison or check in S{number}")
        reference = day["lab"].get("reference", weeks[index]["reference"])
        if not (repo / reference).is_file():
            raise ValueError(f"Missing reference for S{number}: {reference}")
        if kind == "build":
            reading = calendar["weeks"][index]["readingList"][len(weeks[index]["sessions"])]
            # Reading links must never override the lab's title, tests or session ID.
            session["chapter"] = reading["chapter"]
            if "problem" in reading:
                session["problem"] = reading["problem"]
        weeks[index]["sessions"].append(session)
    if number != 36 or any(len(w["sessions"]) != 6 for w in weeks):
        raise ValueError("Expected five builds and a review every week")
    return json.dumps(weeks, indent=2, ensure_ascii=False) + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--slotledger", type=Path, default=ROOT.parent / "slotledger")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    data = render(args.slotledger)
    if args.write:
        OUTPUT.write_text(data, encoding="utf-8")
    elif data != OUTPUT.read_text(encoding="utf-8"):
        raise SystemExit("Roadmap differs from the lab. Review changes and rerun with --write.")
    print("36 sessions and six reviews matched the SlotLedger calendar.")
