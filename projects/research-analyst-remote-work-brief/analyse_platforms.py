"""Research Analyst Portfolio: AI-Training Job Market Snapshot.

Reproducible analysis behind brief.md. Input data (platforms.csv) was
transcribed from AITraining.jobs' PhD roles page as listed on
21 December 2026 (74 open PhD roles across 17 platforms; the eight
platforms with published counts and pay are analysed here).

Run:
    python analyse_platforms.py
"""

import csv
import pathlib
import statistics

HERE = pathlib.Path(__file__).parent
TOTAL_ROLES_REPORTED = 74
TOTAL_PLATFORMS_REPORTED = 17
US_ELIGIBLE_ROLES = 70


def main():
    rows = list(csv.DictReader((HERE / "platforms.csv").open(encoding="utf-8")))
    for r in rows:
        r["open_phd_roles"] = int(r["open_phd_roles"])
        r["pay_low"] = float(r["pay_low_usd_hr"]) if r["pay_low_usd_hr"] else None
        r["pay_high"] = float(r["pay_high_usd_hr"]) if r["pay_high_usd_hr"] else None

    listed = sum(r["open_phd_roles"] for r in rows)
    print(f"Platforms analysed: {len(rows)} of {TOTAL_PLATFORMS_REPORTED} reported")
    print(f"Roles on analysed platforms: {listed} of {TOTAL_ROLES_REPORTED} reported "
          f"({100 * listed / TOTAL_ROLES_REPORTED:.0f}%)")
    print(f"Roles accepting US applicants: {US_ELIGIBLE_ROLES} of "
          f"{TOTAL_ROLES_REPORTED} ({100 * US_ELIGIBLE_ROLES / TOTAL_ROLES_REPORTED:.0f}%)"
          " — a warning sign for applicants elsewhere; eligibility must be "
          "checked per listing.")

    print("\nShare of analysed roles by platform:")
    for r in sorted(rows, key=lambda x: -x["open_phd_roles"]):
        print(f"  {r['platform']}: {r['open_phd_roles']} "
              f"({100 * r['open_phd_roles'] / listed:.0f}%)")

    lows = [r["pay_low"] for r in rows if r["pay_low"] is not None]
    highs = [r["pay_high"] for r in rows if r["pay_high"] is not None]
    print(f"\nAdvertised pay floors: median ${statistics.median(lows):.0f}/hr "
          f"(range ${min(lows):.0f}–${max(lows):.0f})")
    print(f"Advertised pay ceilings: median ${statistics.median(highs):.0f}/hr "
          f"(range ${min(highs):.0f}–${max(highs):.0f})")
    print("Note: advertised ranges are marketing ceilings as much as offers; "
          "typical pay reported by the source was $80–150/hr, median $80.")


if __name__ == "__main__":
    main()
