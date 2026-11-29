import { CourseLevel, PlacementQuestion } from '../types/learning';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_lingualearn_study_1795783663344.jpg';

export const COURSE_LEVELS: CourseLevel[] = [
  {
    id: 'beginner',
    title: 'Beginner',
    cefr: 'CEFR A1 – A2',
    shortDescription: 'For learners who want to develop their foundation in English.',
    detailedOverview:
      'Build essential language literacy from sounds and parts of speech through basic sentence construction, vocabulary, reading comprehension, and everyday communication.',
    estimatedHours: '20 Hours',
    imagePath: '/src/assets/images/level_beginner_foundation_1795783664142.jpg',
    imageAlt: 'Foundational English workbook, alphabet blocks, and pencil on a study desk',
    outcomes: [
      'Recognize English sounds, stress patterns, and core parts of speech',
      'Construct clear simple sentences with accurate word order',
      'Apply present simple, articles, and everyday vocabulary accurately',
      'Read short passages and hold polite everyday conversations',
    ],
    lessons: [
      {
        id: 'beg-1',
        number: '01',
        sortOrder: 1,
        title: 'Introduction to English Language',
        duration: '18 min',
        focus: 'Foundations & Word Order',
        summary:
          'Discover how English organizes ideas, distinguishes formal and everyday tone, and uses fixed Subject–Verb–Object word order.',
        lessonNotes:
          'English is a global language built around clear word order rather than heavy verb endings. Unlike languages where word endings carry the meaning regardless of order, English relies on position: the person or thing doing an action (Subject) comes first, followed by the action or state (Verb), and then the receiver (Object). Starting with short, clear Subject–Verb–Object sentences helps every learner speak and write accurately from day one.',
        grammarPoint:
          'Standard declarative English statements follow Subject + Verb + Object (SVO) order. Changing word order usually turns a statement into a question or changes the meaning.',
        pattern: 'Subject + Verb + Object (+ Time / Place)',
        examples: [
          {
            phrase: 'Good morning! My name is Tariq, and I am learning English.',
            highlight: 'My name is Tariq',
            note: 'Friendly everyday greeting followed by a clear subject + linking verb.',
          },
          {
            phrase: 'Learners read short books at the library.',
            highlight: 'Learners (S) + read (V) + short books (O)',
            note: 'Classic Subject–Verb–Object structure with place at the end.',
          },
          {
            phrase: 'We practise speaking clearly every day.',
            highlight: 'every day',
            note: 'Time expressions normally sit smoothly at the end of the clause.',
          },
        ],
        exercises: [
          {
            id: 'beg-1-q1',
            prompt: 'Which sentence follows standard English word order?',
            context: 'Describing a student reading.',
            options: [
              'Reads Maya a notebook.',
              'Maya reads a notebook.',
              'A notebook Maya reads.',
              'Maya a notebook reads.',
            ],
            correctIndex: 1,
            explanation: 'Standard statements place the Subject ("Maya") before the Verb ("reads") and Object ("a notebook").',
          },
          {
            id: 'beg-1-q2',
            prompt: 'Where should a time expression normally appear in a basic sentence?',
            context: 'I drink water ______.',
            options: [
              'between "I" and "drink"',
              'at the end ("every morning")',
              'before "I" always',
              'after "I" only',
            ],
            correctIndex: 1,
            explanation: 'Place time phrases such as "every morning" at the end of a basic sentence.',
          },
          {
            id: 'beg-1-q3',
            prompt: 'Choose the polite introductory greeting:',
            context: 'Meeting a classmate for the first time.',
            options: [
              'Hello, nice to meet you.',
              'Give me your name.',
              'What you want?',
              'Name is me Sam.',
            ],
            correctIndex: 0,
            explanation: '"Hello, nice to meet you" is warm, natural, and grammatically complete.',
          },
        ],
      },
      {
        id: 'beg-2',
        number: '02',
        sortOrder: 2,
        title: 'English Alphabet and Sounds',
        duration: '20 min',
        focus: 'Phonetics & Pronunciation',
        summary:
          'Master the 26 letters, distinguish short and long vowel sounds, and recognize common silent letters and consonant blends.',
        lessonNotes:
          'English has 26 letters (5 vowels: A, E, I, O, U, and 21 consonants), yet those letters represent over 40 distinct sounds. Understanding the difference between short vowels (hat, pet, sit) and long vowels (hate, Pete, site)—often signalled by a silent final -e—immediately improves both spelling and pronunciation. Equally important are consonant digraphs like "sh", "ch", and "th", where two letters combine to form one smooth sound.',
        grammarPoint:
          'A silent final "-e" often lengthens the preceding vowel sound (cap -> cape, bit -> bite). Consonant pairs such as "th", "sh", and "ch" create single phonetic sounds.',
        pattern: 'Short Vowel (CVC)  vs.  Long Vowel (CVC + silent e)',
        examples: [
          {
            phrase: 'The small ship sailed across the quiet bay.',
            highlight: 'ship (/ʃ/)',
            note: 'The letters "sh" blend into a single soft sound.',
          },
          {
            phrase: 'Write a short note before you leave.',
            highlight: 'Write / note',
            note: 'Silent "w" in "write" and silent final "e" lengthening the vowels.',
          },
          {
            phrase: 'Thank you for bringing three notebooks.',
            highlight: 'Thank / three (/θ/)',
            note: 'Place the tongue gently between the teeth for voiceless "th".',
          },
        ],
        exercises: [
          {
            id: 'beg-2-q1',
            prompt: 'Which word contains a long vowel sound caused by a silent final "e"?',
            context: 'Comparing CVC and CVCe patterns.',
            options: ['hat', 'pin', 'hope', 'cub'],
            correctIndex: 2,
            explanation: 'In "hope", the final silent "e" makes the "o" sound long (/oʊ/), unlike "hop".',
          },
          {
            id: 'beg-2-q2',
            prompt: 'Which letter is silent in the word "hour"?',
            context: 'Pronunciation check.',
            options: ['h', 'o', 'u', 'r'],
            correctIndex: 0,
            explanation: 'The "h" in "hour" is silent, so it starts with a vowel sound and takes the article "an".',
          },
          {
            id: 'beg-2-q3',
            prompt: 'Which pair of words shares the same starting consonant blend?',
            context: 'Listening to initial sounds.',
            options: ['chair / ship', 'think / three', 'cat / city', 'phone / pen'],
            correctIndex: 1,
            explanation: 'Both "think" and "three" begin with the voiceless "th" (/θ/) sound.',
          },
        ],
      },
      {
        id: 'beg-3',
        number: '03',
        sortOrder: 3,
        title: 'Parts of Speech',
        duration: '22 min',
        focus: 'Word Classes',
        summary:
          'Identify nouns, pronouns, verbs, adjectives, adverbs, prepositions, and conjunctions and understand how each functions in a sentence.',
        lessonNotes:
          'Every English word belongs to a functional group called a part of speech. Nouns name people, places, or ideas (teacher, Lagos, honesty); pronouns replace nouns to prevent repetition (she, they, it); verbs show action or being (write, become, is); adjectives describe nouns (bright room); and adverbs modify verbs or adjectives (speak clearly, very calm). Prepositions connect nouns in time or space (on, under, before), while conjunctions join words or ideas (and, but, because).',
        grammarPoint:
          'Adjectives describe nouns and usually appear before them (a quiet library). Adverbs describe verbs, adjectives, or other adverbs and frequently end in -ly (speaks clearly).',
        pattern: 'Adjective + Noun  |  Verb + Adverb  |  Clause + Conjunction + Clause',
        examples: [
          {
            phrase: 'The careful student writes neat notes quickly.',
            highlight: 'careful (adj) / student (n) / writes (v) / quickly (adv)',
            note: 'Shows four major parts of speech working together cleanly.',
          },
          {
            phrase: 'My dictionary is on the wooden desk.',
            highlight: 'on (preposition)',
            note: 'Prepositions show location or time relationships.',
          },
          {
            phrase: 'She wanted to go outside, but it started raining.',
            highlight: 'but (conjunction)',
            note: 'Conjunctions join two ideas cleanly.',
          },
        ],
        exercises: [
          {
            id: 'beg-3-q1',
            prompt: 'Identify the part of speech of the underlined word: "The speaker spoke *clearly*."',
            context: 'Describing how the action happened.',
            options: ['Noun', 'Adjective', 'Adverb', 'Preposition'],
            correctIndex: 2,
            explanation: '"Clearly" modifies the verb "spoke", making it an adverb.',
          },
          {
            id: 'beg-3-q2',
            prompt: 'Which word is a pronoun in: "Nadia bought a book, and she read it tonight."?',
            context: 'Replacing a noun.',
            options: ['bought', 'book', 'she', 'tonight'],
            correctIndex: 2,
            explanation: '"She" replaces the noun "Nadia" (and "it" replaces "a book").',
          },
          {
            id: 'beg-3-q3',
            prompt: 'Choose the correct conjunction to show contrast:',
            context: 'The test was short, ______ some questions were tricky.',
            options: ['and', 'but', 'because', 'or'],
            correctIndex: 1,
            explanation: '"But" connects two contrasting ideas.',
          },
        ],
      },
      {
        id: 'beg-4',
        number: '04',
        sortOrder: 4,
        title: 'Basic Sentence Construction',
        duration: '20 min',
        focus: 'Sentence Building',
        summary:
          'Construct complete simple and compound sentences with a clear subject, predicate, proper capitalization, and ending punctuation.',
        lessonNotes:
          'A complete English sentence needs two essential parts: a Subject (who or what the sentence is about) and a Predicate (the verb and what the subject does or is). Missing either one creates a fragment. You can expand simple sentences smoothly by adding objects, prepositional phrases, or joining two complete clauses with a comma and a coordinating conjunction such as "and", "but", or "so".',
        grammarPoint:
          'Every complete sentence starts with a capital letter, ends with terminal punctuation (. ? !), and contains at least one subject and one finite verb.',
        pattern: 'Subject + Finite Verb (+ Complement)  |  Clause 1, and/but/so Clause 2',
        examples: [
          {
            phrase: 'The morning train arrives at eight o’clock.',
            highlight: 'The morning train + arrives',
            note: 'Complete simple sentence with singular subject-verb agreement.',
          },
          {
            phrase: 'I finished my homework early, so I read a chapter of fiction.',
            highlight: ', so I read',
            note: 'Compound sentence joining two complete clauses cleanly.',
          },
          {
            phrase: 'Are the notebooks ready for the seminar?',
            highlight: 'Are the notebooks',
            note: 'In yes/no questions with "be", the verb moves before the subject.',
          },
        ],
        exercises: [
          {
            id: 'beg-4-q1',
            prompt: 'Which option is a complete sentence rather than a fragment?',
            context: 'Checking for subject and finite verb.',
            options: [
              'Walking down the quiet street.',
              'The tall building near the river.',
              'The librarian opened the reading room early.',
              'Because the bus arrived late.',
            ],
            correctIndex: 2,
            explanation: '"The librarian" (subject) + "opened" (finite verb) expresses a complete thought.',
          },
          {
            id: 'beg-4-q2',
            prompt: 'Join these two sentences accurately: "It was cold." / "We wore warm coats."',
            context: 'Showing cause and effect.',
            options: [
              'It was cold, but we wore warm coats.',
              'It was cold, so we wore warm coats.',
              'It was cold, or we wore warm coats.',
              'We wore warm coats, because it was cold.',
            ],
            correctIndex: 1,
            explanation: '"So" introduces a natural result after a comma.',
          },
          {
            id: 'beg-4-q3',
            prompt: 'Complete the negative sentence correctly:',
            context: 'They ______ at home yesterday afternoon.',
            options: ['was not', 'were not', 'did not', 'not were'],
            correctIndex: 1,
            explanation: 'Plural subject "They" pairs with "were not" in the past tense.',
          },
        ],
      },
      {
        id: 'beg-5',
        number: '05',
        sortOrder: 5,
        title: 'Vocabulary Development',
        duration: '20 min',
        focus: 'Word Building & Context',
        summary:
          'Grow practical vocabulary using high-frequency word families, common prefixes and suffixes, synonyms, and context clues.',
        lessonNotes:
          'Learning words in connected families multiplies your vocabulary quickly. When you know the root word "help", adding prefixes or suffixes creates "helpful", "helpless", "unhelpful", and "helpfully". Similarly, grouping words by everyday themes—home, study, travel, health—and noticing basic synonyms (big/large, start/begin) and antonyms (early/late) makes recall natural during conversation.',
        grammarPoint:
          'Prefixes (un-, re-, dis-) modify meaning at the start of a word, while suffixes (-ful, -less, -tion, -ly) often change a word’s part of speech.',
        pattern: 'Prefix + Root Word + Suffix  (e.g., un + help + ful)',
        examples: [
          {
            phrase: 'Please rewrite the sentence to make the meaning clearer.',
            highlight: 're- + write',
            note: 'The prefix "re-" means "again".',
          },
          {
            phrase: 'The instructions were simple and very helpful.',
            highlight: 'help + -ful',
            note: 'Adding "-ful" turns a noun/verb into a descriptive adjective.',
          },
          {
            phrase: 'Do not feel discouraged if an unfamiliar word appears.',
            highlight: 'un- + familiar',
            note: 'The prefix "un-" means "not".',
          },
        ],
        exercises: [
          {
            id: 'beg-5-q1',
            prompt: 'What does the prefix "un-" mean in the word "unhappy"?',
            context: 'Prefix meaning.',
            options: ['again', 'not', 'before', 'very'],
            correctIndex: 1,
            explanation: '"Un-" reverses the meaning to "not happy".',
          },
          {
            id: 'beg-5-q2',
            prompt: 'Choose the closest synonym for "begin":',
            context: 'The workshop will ______ at ten o’clock.',
            options: ['finish', 'start', 'wait', 'close'],
            correctIndex: 1,
            explanation: '"Start" is a direct everyday synonym for "begin".',
          },
          {
            id: 'beg-5-q3',
            prompt: 'Which word is the correct antonym (opposite) of "generous"?',
            context: 'Vocabulary contrast.',
            options: ['kind', 'selfish', 'polite', 'cheerful'],
            correctIndex: 1,
            explanation: '"Selfish" expresses the opposite trait of "generous".',
          },
        ],
      },
      {
        id: 'beg-6',
        number: '06',
        sortOrder: 6,
        title: 'Basic Grammar',
        duration: '22 min',
        focus: 'Present Simple, Articles & Plurals',
        summary:
          'Apply essential present simple tense rules, articles (a, an, the), and singular/plural noun agreement accurately.',
        lessonNotes:
          'Reliable basic grammar rests on three everyday habits: matching singular subjects with -s/-es verbs in the present simple (she studies, he watches), picking the right article by sound and specificity (an hour, a university, the desk near the window), and forming regular and common irregular plurals (books, cities, children, people).',
        grammarPoint:
          'Use "a" before consonant sounds, "an" before vowel sounds, and "the" for specific known nouns. Add -s/-es for he/she/it verbs in the present simple.',
        pattern: 'Subject + Base Verb (+ s/es)  |  a / an / the + Noun',
        examples: [
          {
            phrase: 'She studies English every morning before work.',
            highlight: 'studies',
            note: 'Verbs ending in consonant + y change to -ies with she/he/it.',
          },
          {
            phrase: 'I read an interesting article during lunch.',
            highlight: 'an interesting article',
            note: '"Interesting" begins with a vowel sound, so use "an".',
          },
          {
            phrase: 'Does the library open at nine o’clock?',
            highlight: 'Does ... open',
            note: 'In questions, "does" carries the third-person ending.',
          },
        ],
        exercises: [
          {
            id: 'beg-6-q1',
            prompt: 'Choose the correct verb form to complete the sentence:',
            context: 'My brother ______ coffee after dinner.',
            options: ['drink', 'drinks', 'drinking', 'to drink'],
            correctIndex: 1,
            explanation: '"My brother" is third-person singular (he), so the verb takes -s: "drinks".',
          },
          {
            id: 'beg-6-q2',
            prompt: 'Select the correct article based on sound:',
            context: 'We waited for ______ hour at the train station.',
            options: ['a', 'an', 'the', 'no article'],
            correctIndex: 1,
            explanation: 'The "h" in "hour" is silent, so it begins with a vowel sound and takes "an".',
          },
          {
            id: 'beg-6-q3',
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
        id: 'beg-7',
        number: '07',
        sortOrder: 7,
        title: 'Reading and Comprehension',
        duration: '22 min',
        focus: 'Active Reading Strategies',
        summary:
          'Extract main ideas, locate key supporting details, and infer unfamiliar vocabulary from short everyday passages.',
        lessonNotes:
          'Effective reading happens in three quick steps: previewing the title and first sentence to spot the topic, scanning for key facts (names, times, places, reasons), and using surrounding context clues to understand new words before reaching for a dictionary. Practising with short notices, emails, and narratives builds steady reading confidence.',
        grammarPoint:
          'Topic sentences usually state the main idea of a short paragraph, while sequence words (first, then, finally) mark the order of events.',
        pattern: 'Preview Topic -> Scan Key Details (Who/When/Why) -> Confirm Main Idea',
        examples: [
          {
            phrase: 'First, check the timetable; next, buy your platform ticket.',
            highlight: 'First ... next',
            note: 'Sequence markers guide readers through step-by-step instructions.',
          },
          {
            phrase: 'Because the main hall is under repair, Monday’s lecture moves to Room 12.',
            highlight: 'Because ... moves to Room 12',
            note: 'Cause-and-effect phrasing highlights essential notice details.',
          },
          {
            phrase: 'The orchard was abundant with apples, meaning the trees held plenty of fruit.',
            highlight: 'meaning ... plenty of fruit',
            note: 'Restatement clues explain unfamiliar vocabulary inside the sentence.',
          },
        ],
        exercises: [
          {
            id: 'beg-7-q1',
            prompt: 'Read the notice: "The bookshop closes early at 4:00 p.m. today for stocktaking, and reopens tomorrow at 9:00 a.m." Why does it close early?',
            context: 'Identifying specific detail.',
            options: [
              'Because of a public holiday',
              'For stocktaking',
              'Because of bad weather',
              'To move to a new street',
            ],
            correctIndex: 1,
            explanation: 'The notice explicitly states it closes early "for stocktaking".',
          },
          {
            id: 'beg-7-q2',
            prompt: 'Use context clues: "After walking ten miles, Liam felt parched, so he drank two glasses of water." What does "parched" mean?',
            context: 'Inferring vocabulary from context.',
            options: ['very sleepy', 'very thirsty', 'very angry', 'very cold'],
            correctIndex: 1,
            explanation: 'Drinking two glasses of water right away signals that "parched" means very thirsty.',
          },
          {
            id: 'beg-7-q3',
            prompt: 'Which word signals the final step in a set of directions?',
            context: 'Sequence recognition.',
            options: ['Finally', 'However', 'Earlier', 'Although'],
            correctIndex: 0,
            explanation: '"Finally" introduces the last step in a sequence.',
          },
        ],
      },
      {
        id: 'beg-8',
        number: '08',
        sortOrder: 8,
        title: 'Everyday Communication',
        duration: '24 min',
        focus: 'Practical Speaking & Past Stories',
        summary:
          'Hold polite conversations in shops, workplaces, and travel settings, and share short stories about yesterday using past simple verbs.',
        lessonNotes:
          'Everyday communication combines courtesy phrases with clear storytelling. To soften requests, use "Could you...", "May I...", or "Would you mind..." instead of direct commands. When sharing what happened yesterday or last weekend, switch cleanly to the past simple (visited, went, bought) and keep questions/negatives anchored with "did" + base verb.',
        grammarPoint:
          'Polite requests use "Could/May + Subject + Base Verb". Past simple statements use -ed or irregular past forms; questions and negatives use "did" + base verb.',
        pattern: 'Could you + Base Verb?  |  Subject + Past Verb / Did + Subject + Base Verb?',
        examples: [
          {
            phrase: 'Could you repeat that more slowly, please?',
            highlight: 'Could you repeat',
            note: 'Polite and clear way to ask someone to speak again.',
          },
          {
            phrase: 'I went to the market and bought fresh bread yesterday.',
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
            id: 'beg-8-q1',
            prompt: 'Which option sounds most polite in a public or workplace setting?',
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
            id: 'beg-8-q2',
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
            id: 'beg-8-q3',
            prompt: 'Complete the polite permission request:',
            context: '______ I borrow your pen for a second?',
            options: ['Am', 'Does', 'May', 'Was'],
            correctIndex: 2,
            explanation: '"May I..." is a polite modal structure for asking permission.',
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
      'Bridge basic competence and fluent independence. Master complex sentences, tenses and concord, punctuation, paragraph development, comprehension, vocabulary expansion, oral fluency, and structured essays.',
    estimatedHours: '26 Hours',
    imagePath: '/src/assets/images/level_intermediate_fluency_1795783663928.jpg',
    imageAlt: 'Open journal, study lamp, and overlapping conversation cards representing English fluency',
    outcomes: [
      'Combine clauses smoothly with relative pronouns and subordinators',
      'Control tenses, subject-verb concord, and clear punctuation',
      'Develop unified paragraphs and well-structured analytical essays',
      'Expand idiomatic vocabulary and participate confidently in oral discussions',
    ],
    lessons: [
      {
        id: 'int-1',
        number: '01',
        sortOrder: 1,
        title: 'Advanced Sentence Construction',
        duration: '25 min',
        focus: 'Clauses & Cohesion',
        summary:
          'Combine short ideas into fluid complex and compound-complex sentences using defining/non-defining relative clauses and subordinating conjunctions.',
        lessonNotes:
          'Fluent speakers rarely rely solely on short simple sentences. By embedding defining relative clauses (no commas, identifies which noun) and non-defining relative clauses (enclosed by commas, adds extra context using who/which—never "that"), along with subordinators like "although", "whereas", and "provided that", you express subtle logical relationships effortlessly.',
        grammarPoint:
          'Defining clauses identify the noun without commas. Non-defining clauses add parenthetical detail between commas and never use "that".',
        pattern: 'Main Clause + Subordinator + Dependent Clause  |  Noun, who/which ..., Verb',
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
            phrase: 'Although the schedule was tight, the editorial team met every target.',
            highlight: 'Although ... ,',
            note: 'Subordinating conjunction introducing a concessive clause.',
          },
        ],
        exercises: [
          {
            id: 'int-1-q1',
            prompt: 'Select the correct relative pronoun for a non-defining clause:',
            context: 'The grammar textbook, ______ was revised last spring, includes audio notes.',
            options: ['that', 'which', 'who', 'what'],
            correctIndex: 1,
            explanation: 'After a comma in a non-defining clause for things, always use "which", never "that".',
          },
          {
            id: 'int-1-q2',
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
            id: 'int-1-q3',
            prompt: 'Complete the sentence with the right possessive pronoun:',
            context: 'She is the colleague ______ presentation won the annual award.',
            options: ['who', 'which', 'whose', 'whom'],
            correctIndex: 2,
            explanation: '"Whose" shows possession ("the colleague’s presentation").',
          },
        ],
      },
      {
        id: 'int-2',
        number: '02',
        sortOrder: 2,
        title: 'Tenses and Concord',
        duration: '26 min',
        focus: 'Tense Precision & Agreement',
        summary:
          'Distinguish Present Perfect from Past Simple cleanly and enforce accurate subject-verb concord with compound, collective, and indefinite subjects.',
        lessonNotes:
          'Two pillars keep intermediate grammar accurate: choosing the right tense for time frame (Past Simple for finished times like "in 2022" or "two days ago", versus Present Perfect for ongoing periods or life experience) and maintaining subject-verb concord. Remember that words like "each", "everyone", and "neither" take singular verbs, and ignore prepositional phrases between the subject and verb ("The box of books is heavy").',
        grammarPoint:
          'Match verbs to the true head subject, not nearby nouns. Indefinite pronouns (everyone, each, neither) take singular verbs.',
        pattern: 'have/has + Past Participle  vs.  Past Simple  |  True Subject <-> Verb',
        examples: [
          {
            phrase: 'I have lived in Bristol for four years.',
            highlight: 'have lived',
            note: 'Action started in the past and continues into the present.',
          },
          {
            phrase: 'Each of the seminar rooms has a projector.',
            highlight: 'Each ... has',
            note: '"Each" is grammatically singular despite plural "rooms".',
          },
          {
            phrase: 'Neither the manager nor the assistants were informed in advance.',
            highlight: 'assistants were',
            note: 'With "neither...nor", the verb agrees with the closer subject.',
          },
        ],
        exercises: [
          {
            id: 'int-2-q1',
            prompt: 'Choose the tense that matches the time expression:',
            context: 'Our team ______ the quarterly report two days ago.',
            options: ['has finished', 'finished', 'have finished', 'finishes'],
            correctIndex: 1,
            explanation: '"Two days ago" specifies a completed past time, so Past Simple ("finished") is required.',
          },
          {
            id: 'int-2-q2',
            prompt: 'Select the grammatically accurate concord:',
            context: 'A collection of rare manuscripts ______ stored in the archive.',
            options: ['are', 'were', 'is', 'have been'],
            correctIndex: 2,
            explanation: 'The head subject is singular ("A collection"), so it takes singular "is".',
          },
          {
            id: 'int-2-q3',
            prompt: 'Complete the dialogue accurately:',
            context: '"Have you read this novel?" — "Yes, I ______ it last winter."',
            options: ['have read', 'read', 'was read', 'am reading'],
            correctIndex: 1,
            explanation: 'Once a specific past time ("last winter") is introduced, switch to Past Simple ("read").',
          },
        ],
      },
      {
        id: 'int-3',
        number: '03',
        sortOrder: 3,
        title: 'Punctuation',
        duration: '20 min',
        focus: 'Mechanics & Clarity',
        summary:
          'Use commas, semicolons, colons, apostrophes, and quotation marks purposefully to eliminate comma splices and clarify meaning.',
        lessonNotes:
          'Punctuation acts as road signage for readers. Never join two independent clauses with only a comma (a comma splice)—instead use a period, a semicolon, or a comma plus a coordinating conjunction. Use a colon after a complete statement to introduce a list or explanation, and distinguish possessive apostrophes ("the student’s essay" vs. "students’ essays") from contractions ("it’s" = it is vs. possessive "its").',
        grammarPoint:
          'Use a semicolon to link closely related independent clauses; use a colon after a complete clause to introduce a list or formal explanation.',
        pattern: 'Clause 1; Clause 2  |  Complete Clause: Item A, Item B, and Item C',
        examples: [
          {
            phrase: 'The study required three tools: a voice recorder, a notebook, and quiet space.',
            highlight: 'tools: a voice recorder...',
            note: 'Colon follows a complete introductory clause.',
          },
          {
            phrase: 'She drafted the outline quickly; however, the revision took three days.',
            highlight: '; however,',
            note: 'Semicolon precedes conjunctive adverbs joining two full clauses.',
          },
          {
            phrase: 'The committee reviewed its schedule before announcing the winners’ names.',
            highlight: 'its / winners’',
            note: '"Its" shows possession without an apostrophe; plural possessive takes s’.',
          },
        ],
        exercises: [
          {
            id: 'int-3-q1',
            prompt: 'Which sentence correctly fixes a comma splice?',
            context: 'Original: "The library closed early, we studied at home."',
            options: [
              'The library closed early, we studied at home.',
              'The library closed early; we studied at home.',
              'The library closed early: because we studied at home.',
              'The library closed early we studied at home.',
            ],
            correctIndex: 1,
            explanation: 'A semicolon cleanly links two closely related independent clauses.',
          },
          {
            id: 'int-3-q2',
            prompt: 'Choose the correct possessive form:',
            context: 'The university celebrated ______ fiftieth anniversary.',
            options: ['it’s', 'its’', 'its', 'it is'],
            correctIndex: 2,
            explanation: '"Its" (no apostrophe) is the possessive pronoun; "it’s" means "it is".',
          },
          {
            id: 'int-3-q3',
            prompt: 'Where does the colon belong correctly?',
            context: 'Introducing a list.',
            options: [
              'Bring: pens, paper, and your ID card.',
              'Please bring three items: pens, paper, and your ID card.',
              'You need to bring: three items.',
              'Bring three items; pens, paper, and your ID card.',
            ],
            correctIndex: 1,
            explanation: 'A colon should follow a grammatically complete clause ("Please bring three items").',
          },
        ],
      },
      {
        id: 'int-4',
        number: '04',
        sortOrder: 4,
        title: 'Paragraph Development',
        duration: '22 min',
        focus: 'Structure & Unity',
        summary:
          'Craft cohesive paragraphs anchored by a clear topic sentence, concrete supporting evidence, and smooth transitional links.',
        lessonNotes:
          'A strong English paragraph focuses on one controlling idea. Begin with a topic sentence stating both the subject and your main point. Follow with 2–4 supporting sentences offering reasons, examples, or data, linked with signposts such as "For example", "In addition", or "As a result". Close with a concluding sentence that ties the point back to your broader message.',
        grammarPoint:
          'Unity means every sentence supports the topic sentence; coherence means sentences flow logically through pronouns, repeated key terms, and transitions.',
        pattern: 'Topic Sentence -> Supporting Evidence / Examples -> Concluding / Link Sentence',
        examples: [
          {
            phrase: 'Daily reading steadily builds passive vocabulary before learners even notice it.',
            highlight: 'Topic Sentence',
            note: 'States one clear, focused claim for the paragraph to prove.',
          },
          {
            phrase: 'For instance, encountering a word in three stories makes its nuance memorable.',
            highlight: 'For instance,',
            note: 'Introduces specific supporting illustration.',
          },
          {
            phrase: 'Consequently, even fifteen minutes of evening reading pays off over a semester.',
            highlight: 'Consequently,',
            note: 'Concluding sentence reinforces the paragraph’s takeaway.',
          },
        ],
        exercises: [
          {
            id: 'int-4-q1',
            prompt: 'What is the primary purpose of a topic sentence?',
            context: 'Paragraph anatomy.',
            options: [
              'To list every reference used in an essay',
              'To state the main controlling idea of the paragraph',
              'To ask an unrelated question',
              'To summarize the final chapter',
            ],
            correctIndex: 1,
            explanation: 'A topic sentence tells the reader what single focus the paragraph will develop.',
          },
          {
            id: 'int-4-q2',
            prompt: 'Which transition best introduces a contrasting supporting point?',
            context: 'Online courses offer flexible hours; ______, they require strong self-discipline.',
            options: ['furthermore', 'on the other hand', 'for example', 'therefore'],
            correctIndex: 1,
            explanation: '"On the other hand" signals a balanced contrast.',
          },
          {
            id: 'int-4-q3',
            prompt: 'Which sentence breaks paragraph unity in a paragraph about "Note-taking strategies"?',
            context: 'Spotting irrelevant details.',
            options: [
              'Cornell notes divide the page into cues, notes, and a summary.',
              'Highlighting key verbs helps during later revision.',
              'The campus cafeteria recently added fresh fruit bowls.',
              'Reviewing notes within 24 hours boosts memory retention.',
            ],
            correctIndex: 2,
            explanation: 'Information about the cafeteria does not support the topic of note-taking strategies.',
          },
        ],
      },
      {
        id: 'int-5',
        number: '05',
        sortOrder: 5,
        title: 'Reading Comprehension',
        duration: '24 min',
        focus: 'Inference & Tone',
        summary:
          'Distinguish stated facts from implied meanings, trace pronoun references across paragraphs, and identify an author’s tone and purpose.',
        lessonNotes:
          'At the B1–B2 level, reading goes beyond surface facts. Practise identifying why the author wrote a passage (to inform, persuade, compare, or critique), tracking what pronouns like "this shift" or "such measures" refer back to, and drawing logical inferences supported by textual evidence rather than outside guesses.',
        grammarPoint:
          'Distinguish explicit evidence (directly stated) from inference (logically concluded from clues). Track demonstrative pronouns (this, these, such) back to their antecedents.',
        pattern: 'Claim + Evidence -> Author’s Purpose / Tone -> Logical Inference',
        examples: [
          {
            phrase: 'While remote tools cut commute times, informal mentoring often suffered—this trade-off merits attention.',
            highlight: 'this trade-off',
            note: 'Demonstrative phrase refers back to losing mentoring while gaining time.',
          },
          {
            phrase: 'The author describes the pilot program as "promising yet incomplete."',
            highlight: 'promising yet incomplete',
            note: 'Signals a balanced, cautiously optimistic tone.',
          },
          {
            phrase: 'Unlike earlier surveys, the 2025 report sampled rural clinics directly.',
            highlight: 'Unlike earlier surveys',
            note: 'Contrast signal highlighting methodological improvement.',
          },
        ],
        exercises: [
          {
            id: 'int-5-q1',
            prompt: 'If a journalist calls a new policy "an ambitious first step that still leaves funding unclear," what is the tone?',
            context: 'Recognizing author attitude.',
            options: [
              'Wholly hostile',
              'Cautiously supportive yet critical of gaps',
              'Indifferent',
              'Comedic',
            ],
            correctIndex: 1,
            explanation: '"Ambitious first step" shows praise, while "leaves funding unclear" notes a limitation.',
          },
          {
            id: 'int-5-q2',
            prompt: 'In "Museums digitized 40,000 letters; *this effort* opened archives globally," what does "this effort" refer to?',
            context: 'Cohesion tracking.',
            options: [
              'Closing the museums',
              'Digitizing 40,000 letters',
              'Travelling globally',
              'Writing new letters',
            ],
            correctIndex: 1,
            explanation: '"This effort" summarizes the preceding action: digitizing 40,000 letters.',
          },
          {
            id: 'int-5-q3',
            prompt: 'Which clue best supports an inference rather than a personal guess?',
            context: 'Evidence-based reading.',
            options: [
              'Specific phrasing and examples in the passage',
              'What you personally prefer to happen',
              'Only the length of the article',
              'Unrelated headlines',
            ],
            correctIndex: 0,
            explanation: 'Valid comprehension inferences are always anchored in textual clues.',
          },
        ],
      },
      {
        id: 'int-6',
        number: '06',
        sortOrder: 6,
        title: 'Vocabulary Expansion',
        duration: '22 min',
        focus: 'Collocations & Register',
        summary:
          'Replace literal translations with natural verb-noun collocations, phrasal verbs, and register-appropriate synonyms.',
        lessonNotes:
          'Fluency depends heavily on knowing which words naturally belong together (collocations). In English we "make a decision", "conduct research", "reach an agreement", and "take responsibility"—not "do a decision" or "make research". Pair collocations with everyday phrasal verbs (look into, follow up, carry out) and notice when a formal Latinate verb ("investigate") fits better than a conversational phrasal verb ("look into").',
        grammarPoint:
          'Choose collocations that match both meaning and setting: phrasal verbs suit speech and friendly emails, while single-word verbs suit formal reports.',
        pattern: 'Natural Verb + Noun Collocation  |  Phrasal Verb <-> Formal Equivalent',
        examples: [
          {
            phrase: 'We need to reach an agreement before Friday afternoon.',
            highlight: 'reach an agreement',
            note: 'Natural collocation; avoid "do an agreement".',
          },
          {
            phrase: 'The committee plans to conduct extensive research on urban transit.',
            highlight: 'conduct ... research',
            note: '"Conduct research" or "carry out research" is the standard pairing.',
          },
          {
            phrase: 'Let us look into (investigate) the delay before replying.',
            highlight: 'look into / investigate',
            note: 'Conversational phrasal verb paired with its formal single-word counterpart.',
          },
        ],
        exercises: [
          {
            id: 'int-6-q1',
            prompt: 'Select the natural English collocation:',
            context: 'The committee will ______ a final decision tomorrow morning.',
            options: ['do', 'make', 'create', 'build'],
            correctIndex: 1,
            explanation: '"Make a decision" is the standard collocation in English.',
          },
          {
            id: 'int-6-q2',
            prompt: 'Complete the academic/professional phrase:',
            context: 'Researchers will ______ a detailed study across twelve schools.',
            options: ['conduct', 'say', 'listen', 'tell'],
            correctIndex: 0,
            explanation: '"Conduct a study" is the natural formal collocation.',
          },
          {
            id: 'int-6-q3',
            prompt: 'Which formal verb best replaces "put off" in a board report?',
            context: 'The team decided to ______ the launch until April.',
            options: ['postpone', 'bring up', 'give away', 'set off'],
            correctIndex: 0,
            explanation: '"Postpone" is the formal equivalent of "put off".',
          },
        ],
      },
      {
        id: 'int-7',
        number: '07',
        sortOrder: 7,
        title: 'Oral Communication',
        duration: '26 min',
        focus: 'Discussion, Conditionals & Diplomacy',
        summary:
          'Express realistic plans and hypothetical scenarios using conditionals, disagree diplomatically, and signpost ideas clearly while speaking.',
        lessonNotes:
          'Effective oral communication relies on signposting and tact. Use First Conditional ("If we start early, we will finish on time") for realistic plans and Second Conditional ("If I were in your position, I would...") for polite advice and hypothetical thinking. When disagreeing in discussions, acknowledge the other speaker first ("I see your point, though from another angle...") before offering your view.',
        grammarPoint:
          'First conditional pairs Present Simple with "will + verb". Second conditional pairs Past Simple ("were") with "would + verb" for advice or hypotheticals.',
        pattern: 'If + Present -> will + Verb  |  If + Past -> would + Verb  |  Softener + View',
        examples: [
          {
            phrase: 'If we leave at eight, we will catch the morning ferry.',
            highlight: 'leave ... will catch',
            note: 'Real, achievable condition in the near future.',
          },
          {
            phrase: 'If I were in your position, I would ask for written feedback.',
            highlight: 'were ... would ask',
            note: '"Were" is preferred in polite second conditional advice.',
          },
          {
            phrase: 'Would it be possible to reschedule our review to Thursday?',
            highlight: 'Would it be possible to',
            note: 'Diplomatic opening for workplace spoken requests.',
          },
        ],
        exercises: [
          {
            id: 'int-7-q1',
            prompt: 'Complete this realistic future plan:',
            context: 'If the client approves the draft today, we ______ printing tomorrow.',
            options: ['would begin', 'will begin', 'began', 'begun'],
            correctIndex: 1,
            explanation: 'First conditional pairs present simple ("approves") with "will + base verb".',
          },
          {
            id: 'int-7-q2',
            prompt: 'Spot the accurate second conditional advice:',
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
          {
            id: 'int-7-q3',
            prompt: 'Choose the most diplomatic way to request a revision in a meeting:',
            context: 'Speaking to a teammate.',
            options: [
              'You forgot the budget numbers. Fix them.',
              'Could we add the Q3 budget figures before sending this out?',
              'Why are the budget numbers missing from your work?',
              'I demand the budget numbers immediately.',
            ],
            correctIndex: 1,
            explanation: 'Inclusive "Could we..." keeps spoken collaboration respectful and clear.',
          },
        ],
      },
      {
        id: 'int-8',
        number: '08',
        sortOrder: 8,
        title: 'Essay Writing',
        duration: '26 min',
        focus: 'Thesis & Structured Argument',
        summary:
          'Plan and write clear multi-paragraph essays with an engaging hook, focused thesis statement, developed body paragraphs, and concise conclusion.',
        lessonNotes:
          'A well-organized essay follows a predictable blueprint: an Introduction moving from general context to a clear Thesis Statement (your central claim + main reasons); two or three Body Paragraphs each opening with a topic sentence tied to the thesis and backed by concrete examples; and a Conclusion that restates the thesis in fresh words and leaves the reader with a thoughtful implication—without introducing brand-new arguments.',
        grammarPoint:
          'Keep essay register consistent (avoid contractions and slang in formal essays), use parallel structure in thesis lists, and link paragraphs with logical transitions.',
        pattern: 'Hook + Context + Thesis -> Body Paragraphs (PEEL) -> Restated Thesis + Synthesis',
        examples: [
          {
            phrase: 'Bilingual education strengthens cognitive flexibility, cultural empathy, and career readiness.',
            highlight: 'Three-part Parallel Thesis',
            note: 'Previews the exact focus of each upcoming body paragraph.',
          },
          {
            phrase: 'Beyond individual benefits, community libraries also narrow digital inequality.',
            highlight: 'Beyond individual benefits,',
            note: 'Smooth transitional bridge from Body Paragraph 1 to Body Paragraph 2.',
          },
          {
            phrase: 'In short, investing in public literacy yields lasting social and economic dividends.',
            highlight: 'In short,',
            note: 'Synthesizes the argument concisely in the conclusion.',
          },
        ],
        exercises: [
          {
            id: 'int-8-q1',
            prompt: 'Which element belongs in the Introduction of a structured essay?',
            context: 'Essay organization.',
            options: [
              'A clear thesis statement presenting the central claim',
              'A bibliography of every page read',
              'Unrelated personal anecdotes',
              'A brand-new counterargument without context',
            ],
            correctIndex: 0,
            explanation: 'The thesis statement anchors the introduction and guides the body paragraphs.',
          },
          {
            id: 'int-8-q2',
            prompt: 'What should an essay conclusion avoid?',
            context: 'Closing effectively.',
            options: [
              'Restating the thesis in fresh wording',
              'Synthesizing main points',
              'Introducing a completely new, unsupported main argument',
              'Offering a final reflection',
            ],
            correctIndex: 2,
            explanation: 'New arguments belong in body paragraphs, not the conclusion.',
          },
          {
            id: 'int-8-q3',
            prompt: 'Choose the thesis statement with clean parallel structure:',
            context: 'Completing a thesis list.',
            options: [
              'Reading daily improves focus, expands vocabulary, and writing becomes better.',
              'Reading daily improves focus, expands vocabulary, and sharpens writing.',
              'Reading daily improves focus, to expand vocabulary, and sharpens writing.',
              'Reading daily is improving focus, expands vocabulary, and writing.',
            ],
            correctIndex: 1,
            explanation: 'Three matching present verbs ("improves", "expands", "sharpens") create balanced parallelism.',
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
      'Command nuance, advanced syntax, academic and research writing, critical reading, literary appreciation, stylistics, public speaking, and executive communication.',
    estimatedHours: '32 Hours',
    imagePath: '/src/assets/images/level_advanced_mastery_1795783663704.jpg',
    imageAlt: 'Hardcover literary volumes, fountain pen, and manuscript parchment for advanced English mastery',
    outcomes: [
      'Wield negative inversion, mixed conditionals, and mandative subjunctive effortlessly',
      'Compose hedged, rigorously structured academic and research writing',
      'Evaluate subtext, literary devices, and stylistic register across genres',
      'Deliver persuasive speeches and crisp executive-level communication',
    ],
    lessons: [
      {
        id: 'adv-1',
        number: '01',
        sortOrder: 1,
        title: 'Advanced Grammar',
        duration: '28 min',
        focus: 'Inversion, Mixed Conditionals & Subjunctive',
        summary:
          'Master negative inversion, mixed conditionals connecting past choices to present outcomes, and the formal mandative subjunctive.',
        lessonNotes:
          'Advanced grammatical control transforms merely correct sentences into authoritative prose. Placing restrictive adverbials first ("Seldom", "Not only", "Under no circumstances") triggers subject-auxiliary inversion ("Seldom have I seen..."). Mixed conditionals link past counterfactual actions ("If she had accepted...") to present results ("she would speak fluently today"), while the mandative subjunctive preserves bare infinitives after verbs and adjectives of urgency ("insists that every citation be verified").',
        grammarPoint:
          'Invert auxiliary + subject after initial negative adverbials. Use bare infinitives in formal mandative "that"-clauses.',
        pattern: 'Negative Adverbial + Aux + Subject + Verb  |  insist that + Subject + Bare Infinitive',
        examples: [
          {
            phrase: 'Not only did the study clarify the trend, but it also reshaped policy.',
            highlight: 'Not only did the study clarify',
            note: 'Auxiliary "did" precedes "the study" after "Not only".',
          },
          {
            phrase: 'If she had accepted the fellowship in Kyoto, she would speak fluent Japanese today.',
            highlight: 'had accepted ... would speak',
            note: 'Mixed conditional linking past action to present outcome.',
          },
          {
            phrase: 'The editorial board insists that every citation be verified prior to publication.',
            highlight: 'that every citation be verified',
            note: 'Formal mandative subjunctive uses bare "be" regardless of subject.',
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
            prompt: 'Complete the mixed conditional linking a past action to the present:',
            context: 'If I had taken notes during the seminar, I ______ the answer right now.',
            options: ['would have known', 'would know', 'will know', 'knew'],
            correctIndex: 1,
            explanation: '"Right now" signals a present consequence of a past unreal condition, requiring "would know".',
          },
          {
            id: 'adv-1-q3',
            prompt: 'Select the formal mandative subjunctive:',
            context: 'It is essential that each applicant ______ an original writing sample.',
            options: ['submits', 'submitted', 'submit', 'is submitting'],
            correctIndex: 2,
            explanation: 'After "It is essential that...", formal English uses the bare infinitive ("submit").',
          },
        ],
      },
      {
        id: 'adv-2',
        number: '02',
        sortOrder: 2,
        title: 'Academic Writing',
        duration: '26 min',
        focus: 'Hedging & Scholarly Precision',
        summary:
          'Calibrate scholarly claims with epistemic hedging, synthesize competing viewpoints objectively, and maintain formal academic register.',
        lessonNotes:
          'Scholarly credibility depends on precision rather than overstatement. Instead of claiming data "proves" a universal rule, experienced academic writers calibrate certainty with hedging verbs ("suggest", "indicate", "appear to"), modal qualifiers ("may", "could"), and scope markers ("to a considerable extent"). Pair hedging with concession ("nevertheless", "while compelling") to engage opposing arguments respectfully.',
        grammarPoint:
          'Distinguish observed data from sweeping generalization using epistemic verbs (indicate, suggest) and cautious modal qualifiers (may, appear to).',
        pattern: 'Evidence + Hedging Verb / Modal + Qualified Claim + Concession',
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
            explanation: 'Objective academic tone evaluates frameworks constructively using hedged verbs.',
          },
        ],
      },
      {
        id: 'adv-3',
        number: '03',
        sortOrder: 3,
        title: 'Critical Reading',
        duration: '26 min',
        focus: 'Argument Evaluation & Subtext',
        summary:
          'Interrogate underlying assumptions, evaluate strength of evidence, detect logical fallacies, and compare competing arguments rigorously.',
        lessonNotes:
          'Critical reading moves from asking "What does this text say?" to "How well does this argument hold up?" Examine whether claims rest on representative evidence or selective anecdotes, spot hidden premises, notice loaded diction that nudges emotion over reason, and distinguish correlation from causation.',
        grammarPoint:
          'Evaluate arguments across three criteria: relevance of evidence, logical validity (avoiding false dichotomies or hasty generalizations), and unstated assumptions.',
        pattern: 'Explicit Claim + Evidence -> Unstated Assumption -> Validity Check',
        examples: [
          {
            phrase: 'Although the article cites three dramatic anecdotes, it offers no comparative baseline.',
            highlight: 'no comparative baseline',
            note: 'Identifies an evidentiary gap beneath persuasive storytelling.',
          },
          {
            phrase: 'The argument presupposes that test scores alone measure communicative competence.',
            highlight: 'presupposes that',
            note: 'Names an unstated foundational assumption clearly.',
          },
          {
            phrase: 'Presenting only two extreme policies creates a false dichotomy.',
            highlight: 'false dichotomy',
            note: 'Recognizes a classic logical fallacy.',
          },
        ],
        exercises: [
          {
            id: 'adv-3-q1',
            prompt: 'What weakens an argument that says, "Two graduates succeeded without grammar drills, so grammar study is useless"?',
            context: 'Evaluating evidence.',
            options: [
              'Hasty generalization from an unrepresentative sample',
              'Excessive statistical precision',
              'Formal academic hedging',
              'Use of primary sources',
            ],
            correctIndex: 0,
            explanation: 'Drawing a universal conclusion from two anecdotes is a hasty generalization.',
          },
          {
            id: 'adv-3-q2',
            prompt: 'Which phrase neutrally identifies an unstated premise in a critique?',
            context: 'Analytical phrasing.',
            options: [
              'The writer foolishly forgot',
              'The argument rests on the assumption that',
              'Nobody could possibly believe',
              'Obviously the text fails because',
            ],
            correctIndex: 1,
            explanation: '"The argument rests on the assumption that" is precise and analytical.',
          },
          {
            id: 'adv-3-q3',
            prompt: 'What should a critical reader check when an essay reports a correlation between two trends?',
            context: 'Evaluating causal claims.',
            options: [
              'Whether confounding variables or reverse causation could explain the link',
              'Whether the font size is large',
              'Whether both words rhyme',
              'Whether the paragraph is short',
            ],
            correctIndex: 0,
            explanation: 'Correlation alone does not establish causation without ruling out alternative explanations.',
          },
        ],
      },
      {
        id: 'adv-4',
        number: '04',
        sortOrder: 4,
        title: 'Literary Appreciation',
        duration: '26 min',
        focus: 'Imagery, Voice & Theme',
        summary:
          'Interpret figurative language, narrative perspective, irony, and symbolic structure across poetry, fiction, and literary essays.',
        lessonNotes:
          'Literary appreciation examines how form amplifies meaning. Look closely at metaphor and imagery (how sensory details carry emotional weight), narrative point of view (first-person intimacy vs. omniscient irony), and structural tension between what characters say and what the scene reveals. Rather than merely naming devices, always explain *what effect* a device achieves in the passage.',
        grammarPoint:
          'Analyze literary texts in the "literary present" tense ("Austen contrasts...", "The stanza shifts...") and connect each device directly to thematic meaning.',
        pattern: 'Device / Diction + Textual Quotation -> Interpretive Effect on Theme / Mood',
        examples: [
          {
            phrase: 'By personifying the winter wind as "an impatient creditor," the narrator heightens quiet dread.',
            highlight: 'personifying ... heightens',
            note: 'Links figurative device directly to emotional atmosphere.',
          },
          {
            phrase: 'The shift from clipped sentences to flowing syntax mirrors the speaker’s sudden relief.',
            highlight: 'mirrors the speaker’s',
            note: 'Connects sentence rhythm to psychological state.',
          },
          {
            phrase: 'Situational irony sharpens the ending when the celebrated heirloom proves to be glass.',
            highlight: 'Situational irony',
            note: 'Highlights contrast between expectation and outcome.',
          },
        ],
        exercises: [
          {
            id: 'adv-4-q1',
            prompt: 'Which tense is standard when analyzing events inside a novel or poem?',
            context: 'Academic convention.',
            options: [
              'Future continuous',
              'Literary present tense',
              'Past perfect exclusively',
              'Imperative mood',
            ],
            correctIndex: 1,
            explanation: 'Literary criticism conventionally uses the present tense ("Dickens illustrates...").',
          },
          {
            id: 'adv-4-q2',
            prompt: 'What elevates literary analysis beyond simple plot summary?',
            context: 'Critical depth.',
            options: [
              'Explaining how diction, imagery, or structure shapes theme and tone',
              'Retelling every chapter chronologically',
              'Listing character ages only',
              'Repeating the title three times',
            ],
            correctIndex: 0,
            explanation: 'Strong literary appreciation explains how stylistic choices create meaning.',
          },
          {
            id: 'adv-4-q3',
            prompt: 'Identify the device in: "The empty harbour slept beneath a silver quilt of fog."',
            context: 'Figurative language.',
            options: [
              'Personification and metaphor',
              'Statistical citation',
              'Mandative subjunctive',
              'Acronym',
            ],
            correctIndex: 0,
            explanation: '"Slept" personifies the harbour, and "silver quilt" is a metaphor for fog.',
          },
        ],
      },
      {
        id: 'adv-5',
        number: '05',
        sortOrder: 5,
        title: 'Advanced Vocabulary',
        duration: '24 min',
        focus: 'Precision, Nuance & Connotation',
        summary:
          'Distinguish subtle shades of connotation among near-synonyms, master idiomatic precision, and deploy nominalization thoughtfully.',
        lessonNotes:
          'At C1–C2, vocabulary mastery is less about rare words and more about *exact* words. Notice connotation: "frugal" carries praise while "stingy" carries criticism; "persistent" feels admirable while "obstinate" implies stubbornness. Combine precise lexical choices with concise nominalization ("the rapid adoption of tools" instead of "when people adopted tools quickly") to express complex ideas cleanly.',
        grammarPoint:
          'Check both denotation (dictionary meaning) and connotation (evaluative attitude). Avoid redundant modifiers ("completely unanimous" -> "unanimous").',
        pattern: 'Evaluative Connotation  |  Verb/Adjective -> Concise Nominalized Phrase',
        examples: [
          {
            phrase: 'Her critique was candid without ever becoming abrasive.',
            highlight: 'candid vs. abrasive',
            note: 'Contrasts positive frankness with harshness.',
          },
          {
            phrase: 'The gradual erosion of nuance often stems from rushed editing.',
            highlight: 'The gradual erosion of nuance',
            note: 'Nominalization condenses an action into a concise subject.',
          },
          {
            phrase: 'Several disparate threads converged into a coherent thesis.',
            highlight: 'disparate ... converged',
            note: 'Precise lexical pairing showing contrast and resolution.',
          },
        ],
        exercises: [
          {
            id: 'adv-5-q1',
            prompt: 'Which adjective conveys positive admiration for careful money management?',
            context: 'Connotation precision.',
            options: ['stingy', 'miserly', 'thrifty', 'cheap'],
            correctIndex: 2,
            explanation: '"Thrifty" has a positive connotation of wise care, unlike "stingy" or "miserly".',
          },
          {
            id: 'adv-5-q2',
            prompt: 'Eliminate redundancy in: "The committee reached a completely unanimous verdict."',
            context: 'Concise diction.',
            options: [
              'The committee reached a unanimous verdict.',
              'The committee reached a totally unanimous verdict.',
              'The committee reached a very unanimous verdict.',
              'The committee reached an almost unanimous verdict.',
            ],
            correctIndex: 0,
            explanation: '"Unanimous" already means 100% agreement, so "completely" is redundant.',
          },
          {
            id: 'adv-5-q3',
            prompt: 'Choose the closest precise word for "short-lived" in formal prose:',
            context: 'The initial enthusiasm proved ______ once the workload doubled.',
            options: ['ephemeral', 'perpetual', 'arduous', 'lucid'],
            correctIndex: 0,
            explanation: '"Ephemeral" precisely means lasting for a very short time.',
          },
        ],
      },
      {
        id: 'adv-6',
        number: '06',
        sortOrder: 6,
        title: 'Stylistics',
        duration: '25 min',
        focus: 'Syntax Rhythm, Cohesion & Register',
        summary:
          'Shape sentence rhythm, syntactic parallelism, and register shifts deliberately to suit narrative, analytical, or editorial contexts.',
        lessonNotes:
          'Stylistics studies how choices in sentence length, active versus passive voice, parallelism, and diction shape a reader’s experience. Short declarative sentences deliver punch after a long periodic sentence; parallel phrasing creates cadence and authority; deliberate register alignment keeps an institutional memo consistently formal from opening to close without jarring colloquialisms.',
        grammarPoint:
          'Maintain strict parallel grammatical form across paired or listed elements, and align every lexical choice with the target register.',
        pattern: 'Periodic Setup -> Crisp Punchline  |  Parallel A, Parallel B, and Parallel C',
        examples: [
          {
            phrase: 'Clarity of thought precedes elegance of expression.',
            highlight: 'Clarity of thought ... elegance of expression',
            note: 'Balanced parallel noun phrases reinforce memorability.',
          },
          {
            phrase: 'Rather than diluting the argument, brevity sharpens its impact.',
            highlight: 'Rather than diluting ... sharpens',
            note: 'Contrastive participle phrase creates smooth syntactic flow.',
          },
          {
            phrase: 'In light of these findings, a comprehensive reassessment of current guidelines is warranted.',
            highlight: 'is warranted',
            note: 'Sustains formal institutional register seamlessly.',
          },
        ],
        exercises: [
          {
            id: 'adv-6-q1',
            prompt: 'Choose the sentence that maintains strict parallel structure:',
            context: 'Summarizing the pillars of persuasive prose.',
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
            id: 'adv-6-q2',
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
            id: 'adv-6-q3',
            prompt: 'Select the most cohesive transition:',
            context: 'Vocabulary breadth is vital; ______, syntactic control determines how persuasively ideas land.',
            options: ['equally important', 'anyway', 'for instance', 'meanwhile'],
            correctIndex: 0,
            explanation: '"Equally important" builds a balanced bridge between two complementary pillars.',
          },
        ],
      },
      {
        id: 'adv-7',
        number: '07',
        sortOrder: 7,
        title: 'Public Speaking',
        duration: '26 min',
        focus: 'Rhetoric, Pacing & Delivery',
        summary:
          'Structure memorable speeches using rhetorical triads, strategic pauses, vocal signposting, and confident Q&A responses.',
        lessonNotes:
          'Spoken rhetoric obeys different rhythms from silent reading. Audiences cannot rewind a live sentence, so great speakers rely on clear oral signposts ("First, let us examine..."), rule-of-three phrasing (triads), strategic pauses before key takeaways, and concise rhetorical questions that invite listeners to think actively. During Q&A, pause briefly, paraphrase or validate the question, and answer the core point first.',
        grammarPoint:
          'Keep spoken clauses crisp and front-loaded; use parallel triads ("clear in purpose, grounded in evidence, and urgent in action") for rhythm and recall.',
        pattern: 'Hook -> 3 Signposted Pillars (Rule of Three) -> Call to Action -> Structured Q&A',
        examples: [
          {
            phrase: 'We gather today with one shared aim: to listen closely, to learn openly, and to act decisively.',
            highlight: 'to listen ... to learn ... to act',
            note: 'Rhetorical triad creates cadence and audience retention.',
          },
          {
            phrase: 'Let me pause here and ask: what happens if we delay this reform another year?',
            highlight: 'what happens if...',
            note: 'Focused rhetorical question engages listeners mid-speech.',
          },
          {
            phrase: 'That is a crucial question—let me address the timeline first, then the budget.',
            highlight: 'let me address ... first, then',
            note: 'Signposts a calm, organized Q&A response.',
          },
        ],
        exercises: [
          {
            id: 'adv-7-q1',
            prompt: 'Why is the "rule of three" effective in public speaking?',
            context: 'Rhetorical cadence.',
            options: [
              'Three parallel elements create rhythm and are easy for listeners to remember',
              'Speakers are forbidden from using four words',
              'It removes the need for an introduction',
              'It hides weak evidence',
            ],
            correctIndex: 0,
            explanation: 'Triadic phrasing delivers natural rhythm and strong memory recall for live audiences.',
          },
          {
            id: 'adv-7-q2',
            prompt: 'What should a speaker do right after finishing a high-impact sentence?',
            context: 'Delivery control.',
            options: [
              'Rush immediately into the next paragraph',
              'Pause briefly so the audience absorbs the point',
              'Lower volume until inaudible',
              'Read the bibliography aloud',
            ],
            correctIndex: 1,
            explanation: 'A deliberate 1–2 second pause gives weight and clarity to key points.',
          },
          {
            id: 'adv-7-q3',
            prompt: 'Which opening best handles a challenging Q&A question?',
            context: 'Executive speaking poise.',
            options: [
              '"Why would you ask something so obvious?"',
              '"Thank you for raising that concern—here is how our data addresses it."',
              '"No comment at all."',
              '"Let me talk about a different topic instead."',
            ],
            correctIndex: 1,
            explanation: 'Acknowledging the question calmly before answering directly demonstrates poise and authority.',
          },
        ],
      },
      {
        id: 'adv-8',
        number: '08',
        sortOrder: 8,
        title: 'Professional Communication',
        duration: '24 min',
        focus: 'Executive Briefings & Negotiation',
        summary:
          'Write high-clarity executive summaries (BLUF), deliver constructive feedback, and navigate sensitive negotiations tactfully.',
        lessonNotes:
          'Busy stakeholders value Bottom-Line Up Front (BLUF) communication: state the recommendation or key decision in the first two sentences before laying out supporting rationale and next steps. In high-stakes correspondence or negotiations, replace blame-focused phrasing ("You failed to send...") with outcome-oriented language ("To keep Monday’s launch on track, we need...") and summarize agreed action items with clear owners and deadlines.',
        grammarPoint:
          'Lead with the decision or action required; use passive or impersonal constructions selectively to soften blame while keeping ownership of next steps explicit.',
        pattern: 'BLUF Decision / Purpose -> Key Evidence -> Clear Action Items + Owners',
        examples: [
          {
            phrase: 'Recommendation: Approve the pilot budget by Thursday so onboarding starts May 1.',
            highlight: 'Recommendation:',
            note: 'BLUF opening lets busy readers grasp the core ask immediately.',
          },
          {
            phrase: 'To keep our client timeline intact, could your team confirm the specs by noon?',
            highlight: 'To keep our client timeline intact',
            note: 'Frames urgency around a shared goal rather than blame.',
          },
          {
            phrase: 'To recap our agreement: Priya will circulate the draft, and Ben will finalize metrics.',
            highlight: 'To recap our agreement:',
            note: 'Locks down accountability cleanly at the end of a meeting.',
          },
        ],
        exercises: [
          {
            id: 'adv-8-q1',
            prompt: 'What does "BLUF" stand for in executive writing?',
            context: 'Executive clarity.',
            options: [
              'Bottom-Line Up Front',
              'Brief Letters Under File',
              'Balanced Language Under Facts',
              'Broad Legal Usage Format',
            ],
            correctIndex: 0,
            explanation: 'BLUF places the core conclusion or request at the very beginning.',
          },
          {
            id: 'adv-8-q2',
            prompt: 'Which sentence gives constructive feedback most professionally?',
            context: 'Reviewing a report with missing citations.',
            options: [
              'This draft is sloppy and completely unusable.',
              'The analysis is strong; adding source links in Section 3 will make the recommendation airtight.',
              'You always forget citations in your drafts.',
              'Fix Section 3 immediately without asking.',
            ],
            correctIndex: 1,
            explanation: 'Affirming strengths while specifying an actionable fix keeps collaboration constructive.',
          },
          {
            id: 'adv-8-q3',
            prompt: 'What makes a meeting recap email genuinely effective?',
            context: 'Post-meeting follow-up.',
            options: [
              'Listing concrete decisions, named owners, and target deadlines',
              'Writing a 1,500-word transcript of small talk',
              'Omitting all dates',
              'Using vague phrases like "someone should look into it"',
            ],
            correctIndex: 0,
            explanation: 'Specific decisions, owners, and deadlines prevent follow-up confusion.',
          },
        ],
      },
      {
        id: 'adv-9',
        number: '09',
        sortOrder: 9,
        title: 'Research and Formal Writing',
        duration: '30 min',
        focus: 'Synthesis, Citation & Formal Prose',
        summary:
          'Synthesize multiple scholarly sources, integrate quotations and paraphrases smoothly, write crisp abstracts, and uphold citation integrity.',
        lessonNotes:
          'Strong research writing goes beyond dropping isolated quotes into paragraphs. Synthesize multiple sources around shared themes ("Whereas Alvarez (2023) emphasizes..., Chen and Okafor (2024) demonstrate..."), paraphrase complex findings in your own syntax while crediting the original thinker, and craft informative abstracts that state problem, method, core finding, and implication in under 200 words.',
        grammarPoint:
          'Integrate quotations grammatically inside your own sentence using signal verbs ("argues", "demonstrates", "contends") and credit every borrowed idea accurately.',
        pattern: 'Synthesis Claim + Signal Verb + Integrated Evidence / Paraphrase + Citation',
        examples: [
          {
            phrase: 'Whereas Alvarez (2023) focuses on phonetic drills, Okafor (2024) highlights discourse context.',
            highlight: 'Whereas ... highlights',
            note: 'Synthesizes two studies side by side rather than summarizing separately.',
          },
          {
            phrase: 'As Patel contends, early feedback loops "reduce fossilized syntax errors by nearly half."',
            highlight: 'As Patel contends,',
            note: 'Signal phrase weaves the quotation seamlessly into the sentence grammar.',
          },
          {
            phrase: 'These findings carry clear implications for curriculum design in adult literacy programs.',
            highlight: 'carry clear implications for',
            note: 'Formal closing connects research results to real-world significance.',
          },
        ],
        exercises: [
          {
            id: 'adv-9-q1',
            prompt: 'What distinguishes source synthesis from simple source summary?',
            context: 'Literature review craft.',
            options: [
              'Connecting multiple sources in dialogue around shared themes or contrasts',
              'Listing one source per paragraph in alphabetical order',
              'Using long block quotes without explanation',
              'Omitting publication dates',
            ],
            correctIndex: 0,
            explanation: 'Synthesis puts authors in conversation to illuminate patterns, consensus, and gaps.',
          },
          {
            id: 'adv-9-q2',
            prompt: 'When you paraphrase another scholar’s idea in your own words, what is still required?',
            context: 'Academic integrity.',
            options: [
              'Nothing, because the wording changed',
              'An accurate citation crediting the original source',
              'Putting quotation marks around your own words',
              'Deleting the reference list',
            ],
            correctIndex: 1,
            explanation: 'Ideas and findings always require proper attribution even when paraphrased.',
          },
          {
            id: 'adv-9-q3',
            prompt: 'Which signal verb accurately introduces a scholar challenging an existing theory?',
            context: 'Precision in reporting verbs.',
            options: ['challenges', 'mentions', 'repeats', 'copies'],
            correctIndex: 0,
            explanation: '"Challenges" (or "questions"/"contests") accurately marks critical disagreement.',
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
