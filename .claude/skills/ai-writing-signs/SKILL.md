---
name: ai-writing-signs
description: Check text for the tell-tale patterns of AI/LLM-generated writing catalogued in Wikipedia's "Signs of AI writing" guide, and rewrite it so it reads like a careful human wrote it. Use when the user asks to review, audit, humanize, de-AI, or clean up text (articles, docs, READMEs, posts, emails, wiki edits, PR descriptions), asks "does this sound like AI?", or asks to write something that must not read as AI-generated. Also triggers on Turkish requests such as "yapay zeka gibi duruyor mu", "insansı yap", "AI izlerini temizle".
---

# AI writing signs: detect and rewrite

This skill turns Wikipedia's field guide [Wikipedia:Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing) (WikiProject AI Cleanup) into a checklist. The full pattern catalogue, with words to watch, is in [references/patterns.md](references/patterns.md). Read it before reviewing or rewriting.

## Ground rules

- The signs are **indicators, not proof**. One sign means little; several in the same text mean more. Never tell someone their text "is AI" on this basis alone. Say which patterns appear and where.
- The guide warns against treating the signs as the problem. The real problems are what they cause: puffery, vagueness, unsupported claims and invented sources. Fix those, not just the words. Swapping *delve* for a synonym is not a fix.
- Some indicators are **ineffective** (see the last part of the reference): perfect grammar, formal prose, transition words on their own, unsourced content, correct wikitext. Do not flag these.
- Keep the author's meaning, facts, and language. Never invent facts, sources, dates or quotes while rewriting. If a sentence only exists to sound important, delete it rather than replace it.

## Mode 1: Review (the user wants a verdict or audit)

1. Read [references/patterns.md](references/patterns.md).
2. Go through the text section by section and note each hit: the quoted phrase, the pattern name, and a one-line reason.
3. Check the non-prose signs too when they apply: markup (Markdown in wikitext, `oaicite`, `utm_source=chatgpt.com`), citations (dead links, invalid ISBN/DOI, books without pages), placeholders (`INSERT_URL`, `2025-xx-xx`), chat residue (*I hope this helps*, *Certainly!*).
4. Report in this order:
   - **Overall:** how many distinct pattern types appear and how strong the signal is (weak / moderate / strong). Unambiguous tells such as chat residue, `oaicite`, `utm_source=` or placeholders count as strong on their own.
   - **Findings:** a table of quote, pattern, and suggested fix, ordered by strength.
   - **What looks human:** any signs of human writing found (see the reference), so the verdict is balanced.
5. Offer to rewrite.

## Mode 2: Rewrite (the user wants cleaner, more human text)

Apply these passes in order, then reread the whole text once:

1. **Remove chat residue and placeholders.** Delete greetings, offers, disclaimers about the model, and *here is a…* framing. Flag any unfilled placeholder to the user rather than inventing a value.
2. **Cut puffery and legacy talk.** Delete or concretise *stands as a testament*, *pivotal role*, *evolving landscape*, *indelible mark*, *rich tapestry*, *vibrant*, *nestled in the heart of*. If the claim matters, replace it with the specific fact behind it (a date, a number, a named event), or ask the user for one.
3. **Replace vague attribution.** *Experts argue* / *observers note* → name the source, or drop the claim.
4. **Kill trailing -ing analyses.** *…, highlighting its importance to the community* → delete, or turn into a sourced, specific sentence.
5. **Use plain copulas and verbs.** *serves as* → *is*; *boasts* → *has*; *utilized* → *used*; *authored* → *wrote*; *passed away* → *died*.
6. **Break formulas.** Rewrite *not just X but Y*, *it's not X, it's Y*, *Y rather than X*. Break up reflexive groups of three. Drop *Challenges and future outlook* style endings and *In conclusion / Overall* summaries.
7. **Fix the surface.** Use sentence-case headings, keep bold for real terms only, turn inline-header bullet lists into prose where prose reads better, remove emoji from headings, use the target format's own markup (no Markdown inside wikitext), and keep em dashes rare (commas, parentheses or colons usually do the job).
8. **Vary rhythm naturally.** Mix short and long sentences. Repeating the right word is fine. Do not force synonyms (elegant variation is itself a sign).

Then return the rewritten text and a short list of the main changes. If facts are needed that you do not have (a source, a figure), list them as open questions instead of guessing.

## Mode 3: Write from scratch

When writing new text that must not read as AI-generated, follow the rewrite passes as constraints from the start, and do a final Mode 1 review on your own draft before handing it over.

## Attribution

The pattern catalogue is condensed and paraphrased from [Wikipedia:Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing). Wikipedia text is available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The guide changes over time (it dates some patterns, e.g. em-dash overuse "2022–September 2026"), so check the live page if a pattern seems outdated.
