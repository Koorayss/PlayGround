# Pattern catalogue

Condensed from [Wikipedia:Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing) as of December 2026 (CC BY-SA 4.0). *Italic* items are words and phrases to watch. "X/Y" means either form.

Why these appear: LLMs regress to the mean. They swap specific, unusual facts for generic, positive, important-sounding statements that could apply to many subjects. The guide's example is "inventor of the first train-coupling device" becoming "a revolutionary titan of industry".

## 1. Content

| Pattern | Words to watch / what it looks like |
|---|---|
| Undue emphasis on significance, legacy, broader trends | *stands/serves as, is a testament/reminder, a crucial/pivotal/vital/significant/key role/moment, underscores/highlights its importance/significance, reflects broader, symbolizing its ongoing/enduring/lasting, contributing to the, setting the stage for, marking/shaping the, represents/marks a shift, key turning point, evolving landscape, focal point, indelible mark, deeply rooted, forms part of the wider, distinction matters because* |
| Claims the topic shaped discussions | *has/have shaped conversations/discussions/debate about* |
| Undue emphasis on notability and media coverage | *independent coverage, local/regional/national/[country] media outlets, music/business/tech outlets, trade publications, cited/featured/profiled in* |
| Undue emphasis on identification by primary/tertiary sources | *Databases/records/listings/filings identify/list/describe [subject] as…, was identified by [source] as…, is listed in, their professional profile lists* |
| Undue emphasis on online presence | *maintains an active/strong digital presence, social media presence* |
| Superficial analyses (trailing participle clauses) | *highlighting/underscoring/emphasizing…, ensuring…, reflecting/symbolizing…, contributing to…, cultivating/fostering…, encompassing…, enhancing…, valuable insights, align/resonate with* |
| Vague connection or association | *in connection with/to, connected with/to, in association with, associated with* |
| Vague attributions, overgeneralised opinions | *Industry reports, Observers have cited, Experts argue, Some critics argue, several sources/publications* (when few are cited), *such as* (before a list that is actually exhaustive) |
| Outline-like "challenges and future" conclusions | *Despite its… faces several challenges…, Despite these challenges, Challenges and Legacy, Future Outlook* |
| "Awards and recognition" section | Headings of the form "X and Y"; a "Recognition" or "Awards and recognition" section that vaguely cites coverage |

## 2. Language and grammar

| Pattern | Words to watch / what it looks like |
|---|---|
| High density of "AI vocabulary" | *Additionally* (esp. sentence-initial), *align with, boasts* (= has), *bolstered, crucial, deep dive, delve, emphasizing, enduring, enhance, fostering, garner, highlight* (verb), *interplay, intricate/intricacies, landscape* (figurative), *meticulous/meticulously, pivotal, robust, showcase, tapestry, testament, underscore, valuable, vibrant* |
| Avoiding basic copulas (is/are/has) | *serves as / stands as / marks / functions as / operates as / represents [a], boasts / features / maintains / offers [a], refers to* |
| Negative parallelism: not just X, but also Y | *Not only… but…, It is not just…, it's…* |
| Negative parallelism: not X, but Y | *It's not…, it's…, no…, no…, just…* |
| Negative parallelism: Y rather than X | Reversed form; especially common in recent models |
| Lead treats a list or broad title as a proper noun | *"Catchment area (health)" refers to…*: the first sentence defines the title as a real-world entity |
| Rule of three | "adjective, adjective, adjective"; "short phrase, short phrase, and short phrase", used to make thin analysis look complete |

## 3. Style

- Title Case in section headings instead of sentence case
- Overuse of boldface in prose; `**asterisks**` attempting bold
- Inline-header vertical lists (each bullet starts with a bold label and a colon)
- Wrong heading levels (article opens with a level-1 title heading; many level-1 headings)
- Emoji at the start of headings or list items
- Curly quotes and apostrophes (“ ” ’) where straight ones are the norm

## 4. Communication meant for the user (chat residue)

| Pattern | Words to watch / what it looks like |
|---|---|
| Collaborative communication | *a Wikipedia-style article, I hope this helps, Of course!, Certainly!, You're absolutely right!, Would you like…, is there anything else, let me know, more detailed breakdown, here is a…, …check/verify/confirm… before publishing/submitting*; "In this section, we will discuss…" |
| Hedging about sources (mid-2026 onward) | *[claim] should be treated/presented as… rather than…, based on available information, …does not by itself establish…, While specific details are limited/scarce…, not widely available/documented/disclosed, …in the provided/available sources / search results…* |
| Hedging about sources (2024–2025) | Formulaic "this information is not publicly available", then speculation about what it "likely" is |
| Didactic disclaimers (2023–2024) | *it is important to note…* |
| Phrasal templates / placeholders | Mad Libs blanks left unfilled; date placeholders such as `2025-xx-xx` in `access-date`; URL placeholders such as `INSERT_SOURCE_URL_##`, `INSERT_WEBSITE_URL_HERE` |

## 5. Markup irregularities (for wikitext or other non-Markdown targets)

- Markdown in the wrong place: `**bold**`, `#` headings, `---` dividers, `[url](text)` links, text wrapped in triple backticks (often labelled "wikitext")
- Leaked citation internals, e.g. `contentReference[oaicite:1]`, an unambiguous tell
- Non-existent categories and templates

## 6. Citations

- Several broken external links that are not in web archives either
- Invalid ISBN checksums; DOIs that do not resolve
- DOIs that look valid but point to unrelated papers (hallucinated references)
- Book citations without page numbers or URLs
- Unconventional or incorrect reference formatting
- `utm_source=openai`, `utm_source=chatgpt.com`, `utm_source=copilot.com`, `referrer=grok.com` in URLs. This shows a chatbot found the source, not necessarily that it wrote the text.
- Named references defined in the references section but never used in the body; named references used but never defined

## 7. Comments and discussions

- Misquoting policies; citing made-up shortcuts or just "WP"
- Transcluding maintenance banners when mentioning them
- Long comments split into titled sections
- Downplaying LLM use ("I put human effort in", "the comments reflect my thoughts")
- Asking critics to say exactly what to improve
- Dismissing concerns as "unsubstantiated speculation"; urging everyone to "focus on the content"
- Customer-service tone: *carefully reviewed*, apologising for inconvenience they "may have" caused, *please point them out to me, and I will try to resolve them*

## 8. Edit summaries / change descriptions

| Pattern | Words to watch |
|---|---|
| Canned assurance of policy compliance | *ensured that… adheres to, refined, enhanced, enriched, streamlined, improved, in compliance/complies with, Wikipedia guidelines/style/standards, revised, verifiability, neutrality, neutral tone, encyclopedic tone, clarity, flow* |
| Procedural statements | *preserved/preserving, retained/retaining, avoided/avoiding, ensured/ensuring, aimed/aiming to* |
| Overemphasis on citations | *with sourced information/content/details, added verified information, with independent/reliable/secondary/third-party/peer-reviewed sources* |
| Itemised parameter/template names | e.g. "Corrected infobox parameters (image_size)" |
| Stating the obvious about review | *Addressing reviewer feedback* |

The more a summary departs from these rigid formulas (e.g. uses abbreviations like "ce"), the less likely it is AI.

## 9. Miscellaneous

- Sudden shift in an author's style (e.g. flawless grammar compared with their other writing); style that tracks each year's LLM output
- "Submission statements" or reviewer notes inside drafts that argue the draft meets guidelines
- Pre-placed maintenance or protection templates (e.g. an AfC template already set to "declined")
- Canned user/profile pages: *Welcome To My User Page!, About Me, My Interests, Let's Connect!*, plus emoji and bold
- Permissions gaming: many quick, benign-looking AI edits across unrelated pages
- Model differences: ChatGPT and Grok focus more on broad context and run longer; Gemini and Claude tend to be more concise
- Content bias (e.g. Western-centric framing)

## 10. Historical indicators (older models; still useful for older text)

| Pattern | Words to watch / notes |
|---|---|
| Promotional, ad-like language (2023–2025) | *boasts a, vibrant, rich, profound, enhancing, showcasing, exemplifies, commitment to, natural beauty, nestled, in the heart of, groundbreaking, renowned, featuring, diverse array* |
| Knowledge-cutoff statements (2022–2023) | *Up to my last training update, as of my last knowledge update* |
| Section summaries | *In summary, In conclusion, Overall* |
| Prompt refusal | *as an AI language model, as a large language model, I cannot offer medical advice, but I can…, I'm sorry* |
| Em-dash overuse (2022–Sept 2026) | Em dashes where a human would use commas, parentheses or colons, often to punch up clauses. Use only with other signs; newer models suppress it. |
| Abrupt cut-offs | Text stops mid-way (also caused by bad copy/paste or copyvio) |
| Outdated `access-date` values | Access dates much older than the edit |
| Elegant variation | Constant synonym-swapping to avoid repeating a word (repetition penalty) |

## 11. Signs of human writing (count these against an AI verdict)

- Text written before 30 November 2022 (ChatGPT launch)
- The author can explain their edits and mistakes
- Simple *there is a / it has a* phrasing
- Plain verbs instead of stiff synonyms: *wrote* not *authored*, *moved* not *relocated*, *used* not *utilized*, *tried* not *attempted*, *died* not *passed away*
- Superlative or definitive statements: *one of the best, is the only, was the first*
- Qualifiers and intensifiers: *very, perhaps, tends to*
- Wordy constructions: *as a result of, in order to, all of the, a part of, the fact that*

## 12. Ineffective indicators (do not flag these)

- Perfect grammar
- A mix of casual and formal registers
- "Bland" or "robotic" prose in general
- "Fancy", academic or formal prose in general (only *specific* words correlate)
- Transition words on their own (*Additionally, Consequently, Notably*)
- Unsourced content
- Bizarre, random wikitext errors (more likely tools or bugs)
- Correct wikitext
