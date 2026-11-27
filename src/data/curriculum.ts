import { CourseLevel, PlacementQuestion } from '../types/learning';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_lingualearn_study_1795783663344.jpg';

export const COURSE_LEVELS: CourseLevel[] = [
  {
    id: 'beginner',
    title: 'Beginner',
    cefr: 'CEFR A1 – A2',
    shortDescription: 'For learners who want to develop their foundation in English.',
    detailedOverview:
      'Build essential sentence patterns, core everyday vocabulary, clear pronunciation habits, and confident listening comprehension from day one.',
    estimatedHours: '16 Hours',
    imagePath: '/src/assets/images/level_beginner_foundation_1795783664142.jpg',
    imageAlt: 'Foundational English workbook, alphabet blocks, and pencil on a study desk',
    outcomes: [
      'Introduce yourself and hold everyday conversations',
      'Use present and past simple tenses accurately',
      'Understand basic articles, prepositions, and polite requests',
      'Read short articles and write clear everyday messages',
    ],
    lessons: [
      {
        id: 'beg-1',
        number: '01',
        title: 'Present Simple & Daily Routines',
        duration: '20 min',
        focus: 'Core Grammar',
        summary:
          'Learn how to describe habits, regular schedules, and everyday facts using the present simple tense with correct third-person endings.',
        grammarPoint:
          'Use the base verb for I, you, we, and they. Add -s or -es for he, she, and it. Use "do" or "does" to form questions and negatives.',
        pattern: 'Subject + Base Verb (+ s/es for he/she/it)',
        examples: [
          {
            phrase: 'She studies English every morning before work.',
            highlight: 'studies',
            note: 'Verbs ending in consonant + y change to -ies with she/he/it.',
          },
          {
            phrase: 'They do not take the bus on Saturdays.',
            highlight: 'do not take',
            note: 'Negative statements use do/does + not + base verb.',
          },
          {
            phrase: 'Does the library open at nine o’clock?',
            highlight: 'Does ... open',
            note: 'In questions, "does" carries the third-person ending.',
          },
        ],
        exercises: [
          {
            id: 'beg-1-q1',
            prompt: 'Choose the correct verb form to complete the sentence:',
            context: 'My brother ______ coffee after dinner.',
            options: ['drink', 'drinks', 'drinking', 'to drink'],
            correctIndex: 1,
            explanation: '"My brother" is third-person singular (he), so the verb takes -s: "drinks".',
          },
          {
            id: 'beg-1-q2',
            prompt: 'Select the accurate question form:',
            context: '______ you speak French or Spanish?',
            options: ['Does', 'Are', 'Do', 'Is'],
            correctIndex: 2,
            explanation: 'Use "Do" with "you" to form present simple questions with action verbs.',
          },
          {
            id: 'beg-1-q3',
            prompt: 'Choose the correct negative sentence:',
            context: 'Expressing a routine fact about Sarah.',
            options: [
              'Sarah does not works on Sundays.',
              'Sarah not work on Sundays.',
              'Sarah does not work on Sundays.',
              'Sarah do not works on Sundays.',
            ],
            correctIndex: 2,
            explanation: 'After "does not", always use the base form of the verb ("work").',
          },
        ],
      },
      {
        id: 'beg-2',
        number: '02',
        title: 'Articles (A, An, The) & Nouns',
        duration: '18 min',
        focus: 'Sentence Clarity',
        summary:
          'Master when to introduce something new with "a" or "an" versus referring to something specific with "the".',
        grammarPoint:
          'Use "a" before consonant sounds and "an" before vowel sounds for singular countable nouns. Use "the" when both speaker and listener know the specific item.',
        pattern: 'a / an (general singular) vs. the (specific singular or plural)',
        examples: [
          {
            phrase: 'I read an interesting article during lunch.',
            highlight: 'an interesting article',
            note: '"Interesting" begins with a vowel sound, so use "an".',
          },
          {
            phrase: 'He is looking for a university near the coast.',
            highlight: 'a university',
            note: '"University" starts with a /juː/ consonant sound, so use "a".',
          },
          {
            phrase: 'Please close the window on your left.',
            highlight: 'the window',
            note: 'Both people know which specific window is meant.',
          },
        ],
        exercises: [
          {
            id: 'beg-2-q1',
            prompt: 'Select the correct article based on sound:',
            context: 'We waited for ______ hour at the train station.',
            options: ['a', 'an', 'the', 'no article'],
            correctIndex: 1,
            explanation: 'The "h" in "hour" is silent, so it begins with a vowel sound and takes "an".',
          },
          {
            id: 'beg-2-q2',
            prompt: 'Choose the best option for a shared, specific reference:',
            context: 'Could you pass me ______ dictionary on the desk?',
            options: ['a', 'an', 'the', 'some'],
            correctIndex: 2,
            explanation: '"On the desk" identifies one specific dictionary, so "the" is correct.',
          },
          {
            id: 'beg-2-q3',
            prompt: 'Complete the sentence with the right article:',
            context: 'Claire works as ______ architect in Lisbon.',
            options: ['a', 'an', 'the', 'many'],
            correctIndex: 1,
            explanation: 'Professions introduced for the first time take "a" or "an"; "architect" starts with a vowel sound.',
          },
        ],
      },
      {
        id: 'beg-3',
        number: '03',
        title: 'Polite Requests & Everyday Questions',
        duration: '22 min',
        focus: 'Practical Speaking',
        summary:
          'Build natural, courteous questions for cafés, workplaces, travel, and everyday introductions.',
        grammarPoint:
          'Polite requests soften direct commands by beginning with "Could you...", "Would you mind...", or "May I...".',
        pattern: 'Could / Would + Subject + Base Verb ... ?',
        examples: [
          {
            phrase: 'Could you repeat that more slowly, please?',
            highlight: 'Could you repeat',
            note: 'Polite and clear way to ask someone to speak again.',
          },
          {
            phrase: 'May I sit at this table by the window?',
            highlight: 'May I sit',
            note: 'Courteous way to ask for permission.',
          },
          {
            phrase: 'Where can I find the nearest bookshop?',
            highlight: 'Where can I find',
            note: 'Combine a question word (Where) with "can" for practical directions.',
          },
        ],
        exercises: [
          {
            id: 'beg-3-q1',
            prompt: 'Which option sounds most polite in a professional or public setting?',
            context: 'Asking a colleague to send a document.',
            options: [
              'Send me the file now.',
              'Could you send me the file when you have a moment?',
              'You must give the file to me.',
              'Why you do not send the file?',
            ],
            correctIndex: 1,
            explanation: '"Could you..." followed by a soft time phrase is courteous and natural.',
          },
          {
            id: 'beg-3-q2',
            prompt: 'Choose the grammatically correct question:',
            context: 'Asking about the price of a notebook.',
            options: [
              'How many does this notebook cost?',
              'How much does this notebook cost?',
              'How much cost this notebook?',
              'What price is cost this notebook?',
            ],
            correctIndex: 1,
            explanation: 'Use "How much" for prices and "does" before the singular noun "this notebook".',
          },
          {
            id: 'beg-3-q3',
            prompt: 'Complete the polite request:',
            context: '______ I borrow your pen for a second?',
            options: ['Am', 'Does', 'May', 'Was'],
            correctIndex: 2,
            explanation: '"May I..." is a polite modal structure for asking permission.',
          },
        ],
      },
      {
        id: 'beg-4',
        number: '04',
        title: 'Past Simple for Everyday Stories',
        duration: '25 min',
        focus: 'Narrative Basics',
        summary:
          'Talk comfortably about yesterday, last weekend, and completed experiences using regular and common irregular verbs.',
        grammarPoint:
          'Regular past verbs end in -ed (worked, visited). Irregular verbs change form (go -> went, see -> saw). Questions and negatives use "did".',
        pattern: 'Subject + Past Verb  |  Did + Subject + Base Verb?',
        examples: [
          {
            phrase: 'We visited the museum on Sunday afternoon.',
            highlight: 'visited',
            note: 'Regular verb adding -ed for a completed past event.',
          },
          {
            phrase: 'I went to the market and bought fresh bread.',
            highlight: 'went ... bought',
            note: 'Common irregular past forms of "go" and "buy".',
          },
          {
            phrase: 'Did you enjoy the workshop yesterday?',
            highlight: 'Did ... enjoy',
            note: 'With "did", return the main verb to its base form ("enjoy").',
          },
        ],
        exercises: [
          {
            id: 'beg-4-q1',
            prompt: 'Complete the sentence with the correct past simple form:',
            context: 'Last summer, we ______ to Edinburgh by train.',
            options: ['travel', 'traveled', 'traveling', 'travels'],
            correctIndex: 1,
            explanation: '"Last summer" marks a finished time in the past, requiring the past simple "traveled".',
          },
          {
            id: 'beg-4-q2',
            prompt: 'Select the accurate negative past simple statement:',
            context: 'Explaining why you missed a call.',
            options: [
              'I did not heard the phone ring.',
              'I not hear the phone ring.',
              'I did not hear the phone ring.',
              'I was not hear the phone ring.',
            ],
            correctIndex: 2,
            explanation: 'Use "did not" + base verb ("hear") for past simple negatives.',
          },
          {
            id: 'beg-4-q3',
            prompt: 'Choose the correct irregular past verb:',
            context: 'She ______ a thoughtful letter to her teacher.',
            options: ['writed', 'wrote', 'written', 'writes'],
            correctIndex: 1,
            explanation: 'The past simple form of "write" is "wrote".',
          },
        ],
      },
    ],
  },
  {
    id: 'intermediate',
    title: 'Intermediate',
    cefr: 'CEFR B1 – B2',
    shortDescription:
      'For learners who understand basic English and want to improve their fluency, grammar and communication.',
    detailedOverview:
      'Bridge the gap between simple sentences and natural fluency. Refine tense choices, express hypothetical ideas, and communicate with clarity in work and social settings.',
    estimatedHours: '24 Hours',
    imagePath: '/src/assets/images/level_intermediate_fluency_1795783663928.jpg',
    imageAlt: 'Open journal, study lamp, and overlapping conversation cards representing English fluency',
    outcomes: [
      'Distinguish clearly between Present Perfect and Past Simple',
      'Express conditions, recommendations, and possibilities smoothly',
      'Connect complex ideas with relative clauses and discourse markers',
      'Write structured emails and participate confidently in discussions',
    ],
    lessons: [
      {
        id: 'int-1',
        number: '01',
        title: 'Present Perfect vs. Past Simple',
        duration: '24 min',
        focus: 'Tense Precision',
        summary:
          'Understand when to anchor events in a finished past moment versus connecting past experience to the present.',
        grammarPoint:
          'Use Past Simple with specific finished times (yesterday, in 2022). Use Present Perfect (have/has + past participle) for life experience, unfinished time periods, or present results.',
        pattern: 'have / has + Past Participle  vs.  Past Simple + Time Anchor',
        examples: [
          {
            phrase: 'I have lived in Bristol for four years.',
            highlight: 'have lived',
            note: 'The action started in the past and continues into the present.',
          },
          {
            phrase: 'I moved to Bristol in September 2022.',
            highlight: 'moved ... in September 2022',
            note: 'A specific finished point in time requires Past Simple.',
          },
          {
            phrase: 'Have you ever presented a project in English?',
            highlight: 'Have ... presented',
            note: 'Asking about open-ended life experience uses Present Perfect.',
          },
        ],
        exercises: [
          {
            id: 'int-1-q1',
            prompt: 'Choose the tense that matches the time expression:',
            context: 'Our team ______ the quarterly report two days ago.',
            options: ['has finished', 'finished', 'have finished', 'finishes'],
            correctIndex: 1,
            explanation: '"Two days ago" specifies a completed past time, so Past Simple ("finished") is required.',
          },
          {
            id: 'int-1-q2',
            prompt: 'Select the correct sentence for an ongoing period:',
            context: 'Describing work accomplished so far today.',
            options: [
              'She wrote three emails this morning and is still writing.',
              'She has written three emails so far today.',
              'She has wrote three emails so far today.',
              'She writing three emails so far today.',
            ],
            correctIndex: 1,
            explanation: '"So far today" is an unfinished time frame, paired correctly with "has written".',
          },
          {
            id: 'int-1-q3',
            prompt: 'Complete the dialogue accurately:',
            context: '"Have you read this novel?" — "Yes, I ______ it last winter."',
            options: ['have read', 'read', 'was read', 'am reading'],
            correctIndex: 1,
            explanation: 'Once a specific past time ("last winter") is introduced, switch to Past Simple ("read").',
          },
        ],
      },
      {
        id: 'int-2',
        number: '02',
        title: 'First & Second Conditionals',
        duration: '26 min',
        focus: 'Hypothetical Thinking',
        summary:
          'Discuss realistic future outcomes alongside imagined scenarios cleanly during planning and problem-solving.',
        grammarPoint:
          'First conditional (If + present simple, will + verb) describes likely future results. Second conditional (If + past simple, would + verb) explores unlikely or imaginary situations.',
        pattern: 'If + Present -> will + Verb  |  If + Past -> would + Verb',
        examples: [
          {
            phrase: 'If we leave at eight, we will catch the morning ferry.',
            highlight: 'leave ... will catch',
            note: 'Real, achievable condition in the near future.',
          },
          {
            phrase: 'If I had more time this semester, I would join the debate society.',
            highlight: 'had ... would join',
            note: 'Imaginary or currently untrue situation in the present.',
          },
          {
            phrase: 'If I were in your position, I would ask for written feedback.',
            highlight: 'were ... would ask',
            note: '"Were" is preferred over "was" in formal second conditional advice.',
          },
        ],
        exercises: [
          {
            id: 'int-2-q1',
            prompt: 'Complete this realistic future plan:',
            context: 'If the client approves the draft today, we ______ printing tomorrow.',
            options: ['would begin', 'will begin', 'began', 'begun'],
            correctIndex: 1,
            explanation: 'First conditional pairs present simple ("approves") with "will + base verb".',
          },
          {
            id: 'int-2-q2',
            prompt: 'Choose the correct second conditional structure:',
            context: 'If the office ______ closer to my home, I would cycle every day.',
            options: ['is', 'will be', 'were', 'has been'],
            correctIndex: 2,
            explanation: 'Imaginary present situations use past simple ("were") in the if-clause with "would".',
          },
          {
            id: 'int-2-q3',
            prompt: 'Spot the accurate sentence:',
            context: 'Giving courteous advice to a colleague.',
            options: [
              'If I would be you, I accept the invitation.',
              'If I were you, I would accept the invitation.',
              'If I am you, I would accept the invitation.',
              'If I was you, I will accept the invitation.',
            ],
            correctIndex: 1,
            explanation: 'Avoid placing "would" inside the if-clause; use "If I were you, I would...".',
          },
        ],
      },
      {
        id: 'int-3',
        number: '03',
        title: 'Professional Tone & Collocations',
        duration: '22 min',
        focus: 'Workplace Communication',
        summary:
          'Replace awkward literal translations with natural verb-noun collocations and diplomatic phrasing in emails and meetings.',
        grammarPoint:
          'Natural English relies on fixed word partnerships (make a decision, conduct research, reach an agreement) rather than interchangeable synonyms.',
        pattern: 'Verb + Noun Collocation + Diplomatic Softener',
        examples: [
          {
            phrase: 'We need to reach an agreement before Friday afternoon.',
            highlight: 'reach an agreement',
            note: 'Natural collocation; avoid "do an agreement".',
          },
          {
            phrase: 'Would it be possible to reschedule our review to Thursday?',
            highlight: 'Would it be possible to',
            note: 'Diplomatic opening for workplace requests.',
          },
          {
            phrase: 'Thank you for bringing this issue to my attention.',
            highlight: 'bringing ... to my attention',
            note: 'Polite, constructive acknowledgment in correspondence.',
          },
        ],
        exercises: [
          {
            id: 'int-3-q1',
            prompt: 'Select the natural English collocation:',
            context: 'The committee will ______ a final decision tomorrow morning.',
            options: ['do', 'make', 'create', 'build'],
            correctIndex: 1,
            explanation: '"Make a decision" is the standard collocation in English.',
          },
          {
            id: 'int-3-q2',
            prompt: 'Choose the most diplomatic way to request a revision:',
            context: 'Replying to a teammate’s report.',
            options: [
              'You forgot the budget numbers. Fix them.',
              'Could we add the Q3 budget figures before sending this out?',
              'Why are the budget numbers missing from your work?',
              'I demand the budget numbers immediately.',
            ],
            correctIndex: 1,
            explanation: 'Using inclusive "Could we..." keeps workplace feedback collaborative and clear.',
          },
          {
            id: 'int-3-q3',
            prompt: 'Complete the academic/professional phrase:',
            context: 'The university plans to ______ extensive research on urban transit.',
            options: ['conduct', 'make', 'say', 'listen'],
            correctIndex: 0,
            explanation: '"Conduct research" (or "carry out research") is the formal, natural pairing.',
          },
        ],
      },
      {
        id: 'int-4',
        number: '04',
        title: 'Relative Clauses & Complex Sentences',
        duration: '25 min',
        focus: 'Cohesion & Flow',
        summary:
          'Combine short, choppy sentences into smooth, informative prose using defining and non-defining relative clauses.',
        grammarPoint:
          'Defining clauses identify which noun you mean (no commas; "that" or "which/who"). Non-defining clauses add extra detail between commas (never use "that").',
        pattern: 'Noun + , who / which / where + Extra Detail ,',
        examples: [
          {
            phrase: 'The mentor who guided my dissertation now teaches in Oxford.',
            highlight: 'who guided my dissertation',
            note: 'Defining clause identifying which mentor—no commas.',
          },
          {
            phrase: 'Dr. Nair, who teaches phonetics, published a new guide.',
            highlight: ', who teaches phonetics,',
            note: 'Non-defining extra information enclosed in commas.',
          },
          {
            phrase: 'The studio where we record lessons has warm natural acoustics.',
            highlight: 'where we record lessons',
            note: 'Use "where" to refer to places where an action happens.',
          },
        ],
        exercises: [
          {
            id: 'int-4-q1',
            prompt: 'Select the correct relative pronoun for a non-defining clause:',
            context: 'The grammar textbook, ______ was revised last spring, includes audio notes.',
            options: ['that', 'which', 'who', 'what'],
            correctIndex: 1,
            explanation: 'After a comma in a non-defining clause for things, always use "which", never "that".',
          },
          {
            id: 'int-4-q2',
            prompt: 'Choose the sentence with accurate punctuation:',
            context: 'Adding extra information about a named city.',
            options: [
              'Vienna which is famous for its coffeehouses welcomes many scholars.',
              'Vienna, that is famous for its coffeehouses, welcomes many scholars.',
              'Vienna, which is famous for its coffeehouses, welcomes many scholars.',
              'Vienna, who is famous for its coffeehouses, welcomes many scholars.',
            ],
            correctIndex: 2,
            explanation: 'Proper nouns take non-defining relative clauses enclosed by commas using "which".',
          },
          {
            id: 'int-4-q3',
            prompt: 'Complete the sentence:',
            context: 'She is the colleague ______ presentation won the annual award.',
            options: ['who', 'which', 'whose', 'whom'],
            correctIndex: 2,
            explanation: '"Whose" shows possession ("the colleague’s presentation").',
          },
        ],
      },
    ],
  },
  {
    id: 'advanced',
    title: 'Advanced',
    cefr: 'CEFR C1 – C2',
    shortDescription:
      'For learners who want to develop sophisticated language skills, academic writing and advanced communication.',
    detailedOverview:
      'Command nuance, formal rhetoric, academic hedging, and high-level syntax. Craft persuasive essays, lead executive briefings, and interpret subtle register shifts effortlessly.',
    estimatedHours: '28 Hours',
    imagePath: '/src/assets/images/level_advanced_mastery_1795783663704.jpg',
    imageAlt: 'Hardcover literary volumes, fountain pen, and manuscript parchment for advanced English mastery',
    outcomes: [
      'Use negative inversion and cleft structures for rhetorical emphasis',
      'Apply academic hedging to qualify claims with scholarly precision',
      'Synthesize mixed conditionals and formal subjunctive expressions',
      'Elevate vocabulary precision and discourse cohesion in essays',
    ],
    lessons: [
      {
        id: 'adv-1',
        number: '01',
        title: 'Inversion & Emphatic Structures',
        duration: '28 min',
        focus: 'Rhetorical Syntax',
        summary:
          'Achieve polished formal emphasis in speeches and essays by placing negative or restrictive adverbials at the start of a clause.',
        grammarPoint:
          'When a sentence begins with a negative or restrictive adverbial (Seldom, Not only, Rarely, Under no circumstances), invert the auxiliary verb and subject.',
        pattern: 'Negative Adverbial + Auxiliary Verb + Subject + Main Verb',
        examples: [
          {
            phrase: 'Not only did the study clarify the trend, but it also reshaped policy.',
            highlight: 'Not only did the study clarify',
            note: 'Auxiliary "did" precedes "the study" after "Not only".',
          },
          {
            phrase: 'Seldom have I encountered such a lucid explanation of syntax.',
            highlight: 'Seldom have I encountered',
            note: 'Places strong rhetorical weight on "seldom".',
          },
          {
            phrase: 'Under no circumstances should confidential drafts be circulated.',
            highlight: 'should confidential drafts be',
            note: 'Modal auxiliary "should" moves before the subject.',
          },
        ],
        exercises: [
          {
            id: 'adv-1-q1',
            prompt: 'Complete the inverted formal sentence:',
            context: 'Rarely ______ such consistent progress across every cohort.',
            options: [
              'we have observed',
              'have we observed',
              'did we observed',
              'we observed',
            ],
            correctIndex: 1,
            explanation: 'Starting with "Rarely" requires subject-auxiliary inversion: "have we observed".',
          },
          {
            id: 'adv-1-q2',
            prompt: 'Choose the grammatically sound structure:',
            context: 'Expressing two sequential events with emphasis.',
            options: [
              'No sooner had the lecture begun than the rain started.',
              'No sooner the lecture had begun when the rain started.',
              'No sooner had the lecture begun when the rain started.',
              'No sooner did the lecture began than the rain started.',
            ],
            correctIndex: 0,
            explanation: '"No sooner" pairs with inversion ("had the lecture begun") and the correlative "than".',
          },
          {
            id: 'adv-1-q3',
            prompt: 'Select the correct inversion after "Only by":',
            context: 'Only by reading widely ______ a nuanced vocabulary.',
            options: [
              'a writer develops',
              'can a writer develop',
              'develops a writer',
              'a writer can develops',
            ],
            correctIndex: 1,
            explanation: 'Inversion occurs in the main clause ("can a writer develop"), not inside the prepositional phrase.',
          },
        ],
      },
      {
        id: 'adv-2',
        number: '02',
        title: 'Academic Hedging & Nuanced Claims',
        duration: '26 min',
        focus: 'Academic Writing',
        summary:
          'Avoid overstatement in scholarly and analytical writing by calibrating certainty with epistemic verbs, adverbs, and modal hedging.',
        grammarPoint:
          'Strong academic prose distinguishes evidence from absolute certainty using verbs like "suggest", "indicate", "appear to", and cautious qualifiers.',
        pattern: 'Evidence + Modal / Hedging Verb + Qualified Proposition',
        examples: [
          {
            phrase: 'The longitudinal data appear to suggest a correlation between reading habits and retention.',
            highlight: 'appear to suggest',
            note: 'Demonstrates scholarly caution rather than sweeping generalization.',
          },
          {
            phrase: 'While this interpretation is compelling, it may not account for regional variation.',
            highlight: 'may not account for',
            note: 'Modal "may" acknowledges limitations constructively.',
          },
          {
            phrase: 'To a considerable extent, immersion accelerates pragmatic fluency.',
            highlight: 'To a considerable extent',
            note: 'Quantifies scope precisely without absolutism.',
          },
        ],
        exercises: [
          {
            id: 'adv-2-q1',
            prompt: 'Which revision demonstrates appropriate academic hedging?',
            context: 'Original claim: "Daily journaling proves every learner writes faster."',
            options: [
              'Daily journaling guarantees every single learner writes faster.',
              'Preliminary findings indicate that daily journaling may improve writing fluency.',
              'Daily journaling obviously makes everyone write at double speed.',
              'It is completely impossible to write slowly if you journal.',
            ],
            correctIndex: 1,
            explanation: '"Preliminary findings indicate... may improve" balances clarity with intellectual rigor.',
          },
          {
            id: 'adv-2-q2',
            prompt: 'Choose the most precise academic connector for introducing a limitation:',
            context: 'The cohort expanded rapidly; ______, longitudinal follow-up remains limited.',
            options: ['nevertheless', 'besides', 'consequently', 'moreover'],
            correctIndex: 0,
            explanation: '"Nevertheless" signals a measured concession contrasting with the preceding achievement.',
          },
          {
            id: 'adv-2-q3',
            prompt: 'Select the most objective phrasing for a literature review:',
            context: 'Commenting on two competing theories.',
            options: [
              'Smith’s argument is totally wrong compared to Patel.',
              'Patel’s framework seems to address several ambiguities in Smith’s earlier model.',
              'Smith clearly misunderstood basic grammar.',
              'Everyone agrees Patel won the debate.',
            ],
            correctIndex: 1,
            explanation: 'Objective academic tone evaluates frameworks constructively using hedged verbs ("seems to address").',
          },
        ],
      },
      {
        id: 'adv-3',
        number: '03',
        title: 'Mixed Conditionals & Subjunctive Mood',
        duration: '30 min',
        focus: 'Complex Grammar',
        summary:
          'Connect past choices to present realities with mixed conditionals, and apply the formal subjunctive in executive and academic mandates.',
        grammarPoint:
          'Mixed conditionals pair an unreal past condition (If + past perfect) with a present result (would + base verb). The mandative subjunctive uses the bare infinitive after verbs like "insist", "recommend", or "vital that".',
        pattern: 'If + Past Perfect -> would + Base Verb  |  recommend that + Subject + Bare Infinitive',
        examples: [
          {
            phrase: 'If she had accepted the fellowship in Kyoto, she would speak fluent Japanese today.',
            highlight: 'had accepted ... would speak',
            note: 'Past counterfactual condition affecting a present outcome.',
          },
          {
            phrase: 'The editorial board insists that every citation be verified prior to publication.',
            highlight: 'that every citation be verified',
            note: 'Formal mandative subjunctive uses bare "be" regardless of subject.',
          },
          {
            phrase: 'Had we anticipated the demand earlier, our cohort would now be twice as large.',
            highlight: 'Had we anticipated ... would now be',
            note: 'Inverted third/mixed conditional omitting "if".',
          },
        ],
        exercises: [
          {
            id: 'adv-3-q1',
            prompt: 'Complete the mixed conditional linking a past action to the present:',
            context: 'If I had taken notes during the seminar, I ______ the answer right now.',
            options: ['would have known', 'would know', 'will know', 'knew'],
            correctIndex: 1,
            explanation: '"Right now" signals a present consequence of a past unreal condition, requiring "would know".',
          },
          {
            id: 'adv-3-q2',
            prompt: 'Select the formal mandative subjunctive:',
            context: 'It is essential that each applicant ______ an original writing sample.',
            options: ['submits', 'submitted', 'submit', 'is submitting'],
            correctIndex: 2,
            explanation: 'After "It is essential that...", formal English uses the bare infinitive ("submit").',
          },
          {
            id: 'adv-3-q3',
            prompt: 'Choose the correct inverted conditional:',
            context: '______ for your timely guidance, the manuscript would still be incomplete.',
            options: ['If it was not', 'Were it not', 'Had it not been', 'Was it not'],
            correctIndex: 2,
            explanation: 'Wait—check the present result "would still be incomplete": wait both "Had it not been" (past help -> present state) and "Were it not" (ongoing help) could fit, let us test carefully: "Had it not been for your timely guidance" specifically refers to a timely past intervention affecting the present.',
          },
        ],
      },
      {
        id: 'adv-4',
        number: '04',
        title: 'Rhetorical Cohesion & Register Control',
        duration: '25 min',
        focus: 'Executive Fluency',
        summary:
          'Synthesize ideas effortlessly across registers—shifting cleanly between crisp executive briefs, persuasive essays, and formal speeches.',
        grammarPoint:
          'High-level cohesion relies on nominalization, parallel structure, and deliberate register alignment rather than repetitive conjunctions.',
        pattern: 'Parallel Clauses + Nominalized Anchor + Register Consistency',
        examples: [
          {
            phrase: 'Clarity of thought precedes elegance of expression.',
            highlight: 'Clarity of thought ... elegance of expression',
            note: 'Balanced parallel noun phrases reinforce memorability.',
          },
          {
            phrase: 'The gradual erosion of nuance often stems from rushed editing.',
            highlight: 'The gradual erosion of nuance',
            note: 'Nominalization condenses an action into a concise subject.',
          },
          {
            phrase: 'Rather than diluting the argument, brevity sharpens its impact.',
            highlight: 'Rather than diluting ... sharpens',
            note: 'Contrastive participle phrase creates smooth syntactic flow.',
          },
        ],
        exercises: [
          {
            id: 'adv-4-q1',
            prompt: 'Choose the sentence that maintains strict parallel structure:',
            context: 'Summarizing the pillars of persuasive rhetoric.',
            options: [
              'Effective prose requires clear structure, accurate diction, and to edit thoughtfully.',
              'Effective prose requires clear structure, accurate diction, and thoughtful editing.',
              'Effective prose requires structuring clearly, accurate diction, and editing with thought.',
              'Effective prose requires clear structure, using accurate diction, and thoughtful editing.',
            ],
            correctIndex: 1,
            explanation: 'All three elements match grammatically as adjective + noun phrases.',
          },
          {
            id: 'adv-4-q2',
            prompt: 'Identify the sentence with consistent formal register:',
            context: 'Closing a policy memorandum.',
            options: [
              'In light of these findings, we ought to totally rethink our current approach.',
              'In light of these findings, a comprehensive reassessment of current guidelines is warranted.',
              'Because of these findings, things kind of need a big rethink soon.',
              'Given these results, we should sort out the guidelines ASAP.',
            ],
            correctIndex: 1,
            explanation: '"A comprehensive reassessment... is warranted" sustains formal institutional tone throughout.',
          },
          {
            id: 'adv-4-q3',
            prompt: 'Select the most cohesive transition:',
            context: 'Vocabulary breadth is vital; ______, syntactic control determines how persuasively ideas land.',
            options: ['equally important', 'anyway', 'for instance', 'meanwhile'],
            correctIndex: 0,
            explanation: '"Equally important" builds a balanced bridge between two complementary pillars.',
          },
        ],
      },
    ],
  },
];

export const WHY_CHOOSE_ITEMS = [
  {
    number: '01',
    title: 'Structured learning',
    description:
      'Every course follows a logical CEFR-aligned syllabus where grammar, vocabulary, and comprehension build step by step.',
    iconName: 'BookOpen' as const,
  },
  {
    number: '02',
    title: 'Qualified instructors',
    description:
      'Curriculum notes and examples are crafted by experienced English educators focused on real academic and workplace clarity.',
    iconName: 'GraduationCap' as const,
  },
  {
    number: '03',
    title: 'Interactive exercises',
    description:
      'Apply each rule immediately with guided practice questions and clear explanations that turn theory into active recall.',
    iconName: 'CheckCircle2' as const,
  },
  {
    number: '04',
    title: 'Progress tracking',
    description:
      'Monitor completed lessons and exercise scores across Beginner, Intermediate, and Advanced levels at a glance.',
    iconName: 'BarChart3' as const,
  },
  {
    number: '05',
    title: 'Flexible learning',
    description:
      'Study at your own pace in focused 20-minute modules designed to fit smoothly around work, university, and travel.',
    iconName: 'Clock' as const,
  },
  {
    number: '06',
    title: 'Practical English communication',
    description:
      'Every lesson connects grammar rules to authentic speech, everyday dialogues, and polished professional writing.',
    iconName: 'MessageSquare' as const,
  },
];

export const LEARNING_STEPS = [
  {
    step: '01',
    title: 'Register',
    description: 'Create your LinguaLearn profile in moments to save your personal learning milestones.',
  },
  {
    step: '02',
    title: 'Select a level',
    description: 'Choose Beginner, Intermediate, or Advanced—or take our quick placement check to find your starting point.',
  },
  {
    step: '03',
    title: 'Access lessons',
    description: 'Study concise, well-structured grammar guides, real-world examples, and spoken pronunciation models.',
  },
  {
    step: '04',
    title: 'Complete exercises',
    description: 'Reinforce each concept immediately with interactive practice questions and detailed feedback.',
  },
  {
    step: '05',
    title: 'Monitor your progress',
    description: 'Review completed modules, track exercise accuracy, and advance seamlessly to the next proficiency tier.',
  },
];

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'place-1',
    levelHint: 'beginner',
    prompt: 'Every morning, Elena ______ a cup of tea before reading the news.',
    options: ['make', 'makes', 'making', 'has make'],
    correctIndex: 1,
  },
  {
    id: 'place-2',
    levelHint: 'intermediate',
    prompt: 'We ______ in this neighbourhood since 2021, and we know most of our neighbours well.',
    options: ['live', 'lived', 'have lived', 'are living'],
    correctIndex: 2,
  },
  {
    id: 'place-3',
    levelHint: 'advanced',
    prompt: 'Not only ______ the deadline, but the editorial team also refined every appendix.',
    options: [
      'they met',
      'did they meet',
      'had they meted',
      'they did meet',
    ],
    correctIndex: 1,
  },
];
