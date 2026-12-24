# Research Brief — AI-Training Work for PhD Holders: A Market Snapshot

**Question.** For a PhD holder outside academia, how large and how
accessible is the remote AI-training / AI-evaluation job market, and
what should an applicant based in Indonesia do about it?

**Bottom line.** The market is real and growing — dozens of open
doctoral roles paying professional hourly rates — but it is mostly
contract work, heavily US-oriented, and advertised pay overstates
typical pay. For an Indonesia-based PhD it is a worthwhile side
channel to test with a small number of applications, not a substitute
for a full-time role.


## Theory — how to read a job-market snapshot

Advertised roles are a *signal*, not a census: aggregators lag,
double-count, and keep filled roles visible. Pay ranges are marketing
as much as data — the ceiling describes the best-paid specialty, so
the median, not the maximum, is the planning number. And eligibility
(residence, payment country, work authorisation) filters applicants
before skill does, which is why this brief codes geography separately
from discipline fit.

![Open PhD roles and advertised pay by platform](figure_platforms.svg)

*Figure: the eight analysable platforms in `platforms.csv` (52 of 74
roles, snapshot 21 Dec 2026). Two platforms hold most openings;
advertised ceilings reach $200/hr while typical pay is far lower.*

## How to read the output

- **Bar length** = concentration risk: if Alignerr pauses hiring, half
  the visible market disappears overnight.
- **Pay range** = advertised floor–ceiling, not an offer; budget on the
  median ($80/hr in this snapshot).
- **Missing platforms** (9 of 17, 22 roles) are excluded from shares,
  so percentages describe the analysable subset only.

## Validation ideas

- Re-run the snapshot monthly and track whether role counts persist or
  were one-off postings.
- Cross-check a sample of listings on the platforms' own pages for
  Indonesia eligibility before applying.
- Record actual assessment-to-paid-work conversion; that, not
  advertised pay, is the number that decides whether to continue.

## Evidence

Snapshot source: AITraining.jobs' PhD roles listing as of
21 December 2026, cross-checked against platform pages. The eight
platforms publishing both role counts and pay are transcribed in
`platforms.csv` and analysed by `analyse_platforms.py`
(output in `results.txt`).

- **Scale.** 74 open PhD roles across 17 platforms; the eight analysed
  platforms account for 52 of them (70%). Two platforms dominate:
  Alignerr (25 roles, 48% of analysed) and Weekday (13, 25%).
- **Pay.** Typical advertised pay $80–150/hr with a median of $80/hr.
  Across analysed platforms, median advertised floor is $70/hr and
  median ceiling $150/hr, with ceilings reaching $200/hr. Ceilings
  describe the best-paid specialty, not the expected offer.
- **Who is wanted.** Roles ask for research-level judgment in a
  discipline: writing hard problems, grading model answers, and
  finding where reasoning breaks. Categories include "any STEM field"
  and earth/environmental science, so doctoral field is flexible
  within STEM.
- **Access.** 70 of 74 roles (95%) accept US applicants; several
  prominent listings are explicitly US-only. Eligibility for
  Indonesia-based applicants is the binding constraint and must be
  verified listing by listing before investing in assessments.
- **Nature of work.** Independent-contractor, hourly, project-based;
  volume follows project demand and can pause. No publication rights
  to work produced.

## Interpretation

1. **Demand signal is genuine but concentrated.** Half the visible
   market sits on one platform; a platform policy change could halve
   visible openings overnight.
2. **Pay headlines need discounting.** A $200/hr ceiling beside an
   $80/hr median means budgeting should use the median, and treat
   anything above as upside.
3. **Geography filters harder than discipline.** A remote-sensing PhD
   fits the skill profile; residence, not field, is what closes most
   doors.

## Recommendations

- Apply selectively: screen each listing for Indonesia eligibility
  first, then for earth-science / any-STEM fit; cap assessment time
  per platform until one converts to paid work.
- Lead applications with evidence of expert judgment (publications,
  an evaluation rubric or benchmark sample), not generic AI enthusiasm.
- Treat income as variable side revenue; keep the full-time remote
  search as the primary track.
- Re-run this snapshot monthly; the market is moving fast enough that
  a quarter-old brief is stale.

## Method and limits

- One aggregator snapshot (21 Dec 2026) plus platform pages; counts
  change daily and aggregators can double-count or lag closures.
- Only 8 of 17 platforms published analysable counts/pay; the other
  nine (22 roles) are excluded from platform shares.
- Advertised pay is not paid pay; no applicant-outcome data is public.
- Eligibility coding (US-accepting) comes from the source; it does
  not imply non-US applicants are accepted elsewhere.

## Sources

- AITraining.jobs, "Remote Jobs for PhDs: AI Training Work"
  (accessed December 2026): https://aitraining.jobs/ai-training-jobs-for-phds
- Origin Data Partners, "AI Training Jobs for PhDs and Postdocs: Pay
  by Field" (November 2026): https://origindatapartners.com/guides/ai-training-jobs-for-phds

## Author

Koni Dwi Prasetya, PhD — remote sensing scientist.
Portfolio and CV: https://koni01.github.io · Contact: konilead@gmail.com
