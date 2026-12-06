# Source log: additions to Module 2 and Module 3 (additions-2-3.json)

Drafted 6 Dec 2026. Access key as in sources-08-life.md: FT = full text read (PMC page, or the existing full-read notes for the Primer and Koirala); AB = abstract only. I read content/modules/03-default-mode.json first. The new Module 3 section avoids repeating its sonugabarke2007, norman2023, cortese2021 and mooney2024 content and builds on "the default mode idea above".

## Module 2: "When feelings run hot"

| # | Claim (short) | Key | Where in source | Access | Caveat |
|---|---|---|---|---|---|
| 2.1 | Emotional dysregulation not a core criterion but common and clinically impairing | faraone2024; shaw2014 | Primer p6 (citing Faraone 2019 practitioner review); Shaw Introduction and Section 1 "Impairment" | FT (notes); FT (PMC4282137) | |
| 2.2 | Became an associated feature rather than a criterion by DSM-III | shaw2014 | Introduction | FT | Shaw does not state current DSM-5 status outright; the Primer does ("not a core symptom"). |
| 2.3 | Adds impairment in peer, family, academic, occupational functioning beyond comorbid ODD and other conditions | shaw2014 | Section 1, Impairment | FT | |
| 2.4 | Population sample 5,326 youth: 38% of ADHD-alone children had impairing lability by parent report | shaw2014 | Section 1, Prevalence (Stringaris 2009) | FT | |
| 2.5 | Summary range about 25 to 45% of children, 30 to 70% of adults, mostly clinic samples | shaw2014 | Section 1 summary | FT | **The review gives 30 to 70% in its summary and 34 to 70% elsewhere for adults; I used the summary figure.** |
| 2.6 | Ventral (affective) ACC, amygdala, hippocampus | faraone2024 | Fig. 4b, p7 | FT (notes) | Fig. 4 is a schematic adapted from the 2015 Primer, not a meta-analytic result. |
| 2.7 | Striato-amygdalo-medial prefrontal network; imaging disparate (amygdala hyper- and hypoactivation both reported); small samples; a hypothesis | shaw2014 | Abstract; Section 2 "Neural mechanisms"; Table 2 | FT | |
| 2.8 | Treating ADHD often eases emotional symptoms too | shaw2014 | Abstract ("current treatments for ADHD often also ameliorate emotion dysregulation") | FT | |
| 2.9 | Alpha-2 agonists may reduce temper outbursts | faraone2024 | Table 1 note | FT (notes) | **No primary trial on temper outbursts was found.** Connor 2010 below concerns oppositional symptoms, which is related but not the same. |
| 2.10 | Guanfacine XR RCT, n = 217, ages 6 to 12, ADHD plus oppositional symptoms; oppositional subscale ES 0.59; ADHD-RS-IV ES 0.92; r = 0.74 between changes; sedation, somnolence or hypersomnia 62.5% | connor2010 | Abstract | AB | Industry funded (Shire), stated in text. The high correlation means the oppositional benefit largely tracks core-symptom change. |
| 2.11 | Stimulant trials mixed on emotional lability; some report more irritability | shaw2014 | Section 3, Treatment | FT | No effect sizes in source. |
| Q | Quiz why: associated feature, common, impairing | shaw2014; faraone2024 | as 2.1 to 2.3 | | |

## Module 3: "Lapses you can measure"

| # | Claim (short) | Key | Where in source | Access | Caveat |
|---|---|---|---|---|---|
| 3.1 | More variable rather than slower overall; occasional very slow responses | kofler2013; karalunas2014 | Kofler abstract (no slower mean RT after accounting for variability); Karalunas abstract and section on ex-Gaussian decomposition (tau) | AB (Kofler); FT (Karalunas, PMC4267725) | "As if attention briefly went elsewhere" is a plain-language gloss; Karalunas calls the "lapse" reading of tau problematic, which the trainee text says. |
| 3.2 | 319 studies; g = 0.76 children/adolescents, 0.46 adults; stimulants g = -0.74; non-stimulant and psychosocial no effect | kofler2013 | Abstract | AB | **Kofler 2013 not in PMC; abstract only.** |
| 3.3 | Not specific: adolescents/adults no different from clinical controls; children g = 0.25 vs clinical controls | kofler2013 | Abstract | AB | |
| 3.4 | Tau g = 0.99 (0.64 to 1.34), sigma 0.39; small number of studies; drift rate g = 0.63 | karalunas2014 | "What do alternative analyses reveal..." (tau and sigma pooled from Kofler 2013); diffusion meta-analysis Results (drift, 5 studies) | FT | The tau figure is Kofler's pooled estimate as reported by Karalunas; I could not see it in Kofler's abstract. |
| 3.5 | Tau read as "lapses" is problematic | karalunas2014 | "Mechanistic interpretation of RT variability" | FT | |
| 3.6 | Greater tau across five tasks, combined and inattentive types (51 combined, 53 inattentive, 47 controls) | epstein2011 | Abstract | AB (PMC3522094 exists) | |
| 3.7 | DMN maturational lag, specific, within DMN and with frontoparietal and ventral attention networks; ages 7.2 to 21.8; resting state | sripada2014 | Abstract | AB (PMC4191792 exists) | Sample size not stated in abstract, so not given. |
| 3.8 | Less ventromedial PFC deactivation linked to RT variability; 12 ADHD, 13 controls | fassbender2009 | Abstract | AB | Very small study. |
| 3.9 | Stimulants normalized DMN suppression (16 youths with ADHD, on/off design) | peterson2009 | Abstract | AB | Known stimulant responders only. |
| 3.10 | Methylphenidate normalized DMN deactivation; high incentives also did off medication (18 ADHD, 18 controls) | liddle2011 | Abstract | AB | |
| 3.11 | Faster medial and dorsolateral prefrontal thinning with more adult symptoms; 92 followed; components of attention, control and default mode networks | shaw2013 | Abstract (Results, Conclusions) | AB (existing ref) | Parent text keeps to "small studies"; trainee text gives n. |
| 3.12 | Default mode explanation one of several; none has consensus support | koirala2024 | p.763 ("None of these theories has reached consensus support") | FT (notes) | |
| W | rttrace note: g about 0.76 (children), tau g about 0.99, stimulants reduce variability | kofler2013; karalunas2014 | as 3.2, 3.4 | | The widget parameters are schematic, chosen so the two simulated means come out similar (lapsing series: base mean 460 ms, SD 50, 8% lapses adding 800 ms). If the widget treats lapseMs as the lapse's total RT rather than an added delay, the means are still close (about 487 vs 500 ms). |
| Q | Quiz why: tau and slow tail; mean speed differs little once variability is accounted for | karalunas2014; kofler2013 | as 3.1 to 3.4 | | |

## Not used
- Faraone 2019 practitioner review on emotional dysregulation (PMID 29624671): abstract read; not cited, because Shaw 2014 (full text) covers the same points with numbers.
- Bella-Fernandez 2024 ex-Gaussian meta-analysis (PMID 36877328): abstract says mu tends to be larger in typical groups at younger ages, which supports the "similar or not slower average" framing; not cited, to keep the reference list short.

## Verification

Independent fact-check, 6 Dec 2026. Every [@key] sentence was checked against the source; all 9 new references were checked against PubMed records (titles, journals, volumes, pages, DOIs, PMIDs match; type badges fit). Module 2 and 3 existing text was re-read: the new sections do not repeat sonugabarke2007, norman2023, cortese2021 or mooney2024 content and do not contradict it (Module 3 already frames DMN interference as a hypothesis with small effects).

### Changes made
1. M2 parent: "Reviews estimate" changed to "One review estimates", and "(mostly in clinic studies)" moved to cover the adult figure. Shaw 2014 (full text PMC4282137) Section 1 summary states "around 25-45% of children and between 30-70% of adults".
2. M2 parent: "emotion hubs close to the reward pathway" shortened to "emotion hubs" (the proximity claim is not in either source). "This map is still a hypothesis built mostly from small studies" changed to "still tentative: the imaging studies behind it disagree with each other and many are small" (Shaw: "disparate findings ... limited power to detect effects in smaller studies").
3. M2 trainee: "beyond comorbid ODD and mood disorders" changed to "in one study even after controlling for comorbid disorders including ODD" (Shaw, Impairment, refs 75 and 76; mood disorders are not named).
4. M2 trainee: the 5,326-youth figure was misstated as "38% of children with ADHD alone had impairing emotional lability by parent report". Shaw says mood lability in 38% of children with ADHD (about ten times population rates), with raised rates also in non-comorbid ADHD; impairment and informant are not stated. Reworded, and the clinic ranges (24 to 50% youth, 34 to 70% adults) given beside the review's summary range.
5. M2 trainee: "amygdala hyperactivation and hypoactivation both reported" changed to "larger studies report amygdala hyperactivation, but results are mixed" (Shaw, Neural mechanisms; hypoactivation is reported for prefrontal regions, not amygdala).
6. M2 trainee: "industry-funded RCT" removed. The abstract names the manufacturer of the drug but does not state funding, and the trial registry record could not be read here. Adverse event wording corrected to "sedation, somnolence or hypersomnia" (62.5%, abstract).
7. M2 trainee: "Stimulant trials show mixed effects ... some reports of increased irritability" replaced with Shaw's specifics: two placebo-controlled child trials found less lability and irritability; two amphetamine RCTs found no benefit on emotional problems; some studies report amphetamine preparations increasing irritability.
8. M3 parent: "mainly more variable than other children, not slower across the board" reworded to Kofler's finding: more variable, and not slower in mean RT once variability is accounted for.
9. M3 parent: "methylphenidate helped children quiet this network" changed to "stimulant medicine": Peterson 2009 studied psychostimulants generally (16 known stimulant responders), only Liddle 2011 used methylphenidate.
10. M3 parent: "Children with other conditions are often just as variable" corrected (Kofler 2013 abstract: children with ADHD only minimally more variable than clinical controls, g = 0.25; adolescents and adults indistinguishable). Run-on sentence split.
11. M3 trainee: Peterson and Liddle samples described accurately (16 youths, known stimulant responders; 18 methylphenidate-responsive children). Shaw 2013 corrected: thinning tracked the number of adult symptoms, especially inattentive ones (dimensional), not "those whose ADHD persisted"; 92 followed, 37 persisted.
12. rttrace widget: the draft parameters (lapsing mean 460, SD 50, 8% lapses adding 800 ms) give an expected mean of 460 + 0.08 x 800 = 524 ms against 500 ms, and the source-log fallback about lapseMs as total RT no longer applies (the widget adds lapseMs as extra time). Changed to mean 440, SD 50, lapseRate 0.08, lapseMs 750: expected mean 440 + 60 = 500 ms (about 490 to 503 ms with 4 or 5 lapses in 60 trials) and expected SD about sqrt(50^2 + 0.08 x 0.92 x 750^2) = about 209 ms, against the steady series' 500 ms and 60 ms. Note now says both average about 500 ms and that RT variability is not specific to ADHD [@kofler2013].

### Confirmed without change
- Karalunas 2014 (full text PMC4267725): tau g = 0.99 (95% CI 0.64 to 1.34) and sigma g = 0.39, pooled from Kofler 2013, "based on a small number of available studies"; drift rate g = 0.63 (0.42 to 0.83) from 5 studies (6 samples); the "attention lapse" reading of tau called "problematic".
- Kofler 2013 (abstract; numbers also match the author-posted full text as recorded in new-refs-check.md item 3): Hedges' g 0.76 children/adolescents, 0.46 adults; stimulants g = -0.74; non-stimulant and psychosocial treatments no effect; not slower in mean RT after accounting for variability; children vs clinical controls g = 0.25. No event-rate claim is made in the draft.
- Shaw 2014: DSM-III associated feature; striato-amygdalo-medial prefrontal network; treatments "often also ameliorate" ED.
- Connor 2010 (abstract): n = 217, 6 to 12 years, ES 0.59 oppositional and 0.92 ADHD-RS-IV, r = 0.74.
- Epstein 2011, Fassbender 2009, Sripada 2014, Liddle 2011, Peterson 2009: samples and findings as stated (abstracts).
- Faraone 2024 (notes): ED common and impairing though not core; ventral ACC, amygdala, hippocampus (Fig. 4b schematic); alpha-2 agonists may reduce temper outbursts (Table 1 note). Koirala 2024 (notes, p763): "None of these theories has reached consensus support".
- Quiz answers and indexes correct.

### Claims confirmed only from an abstract
kofler2013, connor2010, epstein2011, fassbender2009, sripada2014, peterson2009, liddle2011, shaw2013 (existing ref). Faraone 2024 and Koirala 2024 claims rest on the project's full-read notes.

### Still uncertain
- Who funded Connor 2010 (not verifiable from the abstract; claim removed).
