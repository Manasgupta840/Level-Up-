# IB ACIO current affairs: sources and refresh

The Current Affairs topic covers January to December 2026. It was researched on 29 December 2026. Every question names its month or year, so it stays true after the event.

The facts were taken from the pages below, not from the original orders and notifications. Someone should check them before the set is used for a real exam.

## Main sources

| Used for | Source |
|---|---|
| National events, new Chief Ministers, laws | [2026 in India](https://en.wikipedia.org/wiki/2026_in_India), [2027 census of India](https://en.wikipedia.org/wiki/2027_census_of_India) |
| World events, Nobel Prizes | [2026](https://en.wikipedia.org/wiki/2026) |
| Summits | [18th BRICS summit](https://en.wikipedia.org/wiki/18th_BRICS_summit), [52nd G7 summit](https://en.wikipedia.org/wiki/52nd_G7_summit), [2026 G20 Miami summit](https://en.wikipedia.org/wiki/2026_G20_Miami_summit), [COP31](https://en.wikipedia.org/wiki/2026_United_Nations_Climate_Change_Conference) |
| Budget | [PRS: Union Budget 2026-27](https://prsindia.org/budgets/parliament/union-budget-2026-27-analysis) |
| Economic Survey | [PRS: Economic Survey 2025-26](https://prsindia.org/policy/report-summaries/economic-survey-2025-26) |
| Repo rate | [TaxGuru: December 2026 policy meeting](https://taxguru.in/rbi/rbi-raises-repo-rate-6-percent-december-2026-mpc-meeting.html) |
| Rural employment law | [Drishti IAS](https://www.drishtiias.com/daily-updates/daily-news-analysis/viksit-bharat-guarantee-for-rozgar-and-ajeevika-mission-gramin-act-2025) |
| Military exercises | [Cavalier: exercises in 2026](https://www.cavalier.in/defence-gk/military-exercises/exercises-2026) |
| ISRO | [ISRO: achievements in 2026](https://www.isro.gov.in/Achievements_of_Department_of_Space_2026.html) |
| Other science | [2026 in science](https://en.wikipedia.org/wiki/2026_in_science), [2026 in spaceflight](https://en.wikipedia.org/wiki/2026_in_spaceflight) |
| Sport | [2026 in Indian sports](https://en.wikipedia.org/wiki/2026_in_Indian_sports) and the page of each event |
| Padma Awards | [Press Information Bureau list](https://pib.gov.in/PressReleasePage.aspx?PRID=2218547) |
| Other awards | [Current Affairs Pulse: awards 2026](https://currentaffairspulse.com/important-current-affairs/awards-and-honours-2026), [2026 Booker Prize](https://en.wikipedia.org/wiki/2026_Booker_Prize), [98th Academy Awards](https://en.wikipedia.org/wiki/98th_Academy_Awards) |
| Military and Intelligence Bureau posts | [Current Affairs Pulse: appointments 2026](https://currentaffairspulse.com/important-current-affairs/important-appointments-2026) |
| Ramsar sites | [List of Ramsar sites in India](https://en.wikipedia.org/wiki/List_of_Ramsar_sites_in_India) |
| World Environment Day | [Theme and host](https://www.worldenvironmentday.global/2026/about/theme-and-host) |
| Human Development Report | [Drishti IAS](https://www.drishtiias.com/daily-updates/daily-news-analysis/undp-human-development-report-2026) |
| Hunger, press freedom and happiness ranks | [The Wire](https://m.thewire.in/article/health/india-ranks-100th-among-122-countries-in-global-hunger-index), [ANU Results](https://www.anuresults.co.in/2026/10/important-indices-rankings-2026-india.html.html), web search results |

## Check these first

- **Constitutional amendment of December 2026:** sources disagree on its number (107th or 132nd), so the questions do not use one. One source says that it still needs the approval of half the states.
- **Repo rate:** some older pages give 5.25%. The December 2026 report gives a rise from 5.50% to 6.00%. Compare it with the RBI's own press release.
- **Happiness rank:** it comes from search results. No question depends on it, except as a wrong option.

## Refreshing the set

1. Pick the 12 months before the exam.
2. Replace old questions in `src/data/questions/current-affairs/`. Keep 30 easy, 50 medium and 20 hard, and keep the month or year in each question.
3. Give a new question a **new id**. Saved answers use the id, so reusing one would attach an old answer to a new question.
4. Update the ten articles in `src/data/articles/current-affairs/`, the note in `src/data/exams/ib-acio.json` and this file.
5. Run `npm run validate`.
