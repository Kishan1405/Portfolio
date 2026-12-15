/* =========================================================================
   SITE CONTENT
   Edit this file to change any text on the site. No build step needed.
   ========================================================================= */
window.SITE = {
  name: "Kishan Viradiya",
  short: "Kishan",
  role: "AI/ML Engineer",
  city: "Rajkot",
  greetFrom: "India",          // shown in the greeting: "Good Morning from India"
  // Used for the live sky (Open-Meteo, no key needed) and the local clock.
  geo: { lat: 22.30, lon: 70.80, tz: "Asia/Kolkata", tzLabel: "IST" },

  links: {
    email: "kishanviradiya2005@gmail.com",
    phone: "+91 90330 92446",
    phoneTel: "+919033092446",
    mailSubject: "Hello from your portfolio",
    mailBody: "Hi Kishan,\n\nI came across your portfolio and would like to get in touch about...\n\n",
    linkedin: "https://www.linkedin.com/in/kishanviradiya",
    github: "https://github.com/Kishan1405",
    resume: "assets/Kishan_Viradiya_Resume.pdf"
  },

  // Greeting typewriter: these are typed and erased before the time-of-day greeting.
  hellos: ["Namaste", "Kem cho"],

  // Hero headline. Segments: plain text, {i:"..."} italic serif, {tip:"..."} hover note.
  headline: [
    "I’m Kishan. An AI/ML Engineer who builds ",
    { i: "agents that run whole pipelines", tip: "PitWall: six LLM agents that plan, write, fact-check and improve a campaign on their own." },
    ", grounds LLMs in ",
    { i: "real data", tip: "RAG with pgvector + Gemini embeddings, so answers cite verified history instead of guessing." },
    ", and ",
    { i: "ships to real users", tip: "The F1 chat I worked on at Digisaints served 50k+ people worldwide." },
    "."
  ],

  sub: {
    lead: "Final-year Computer Engineering at Atmiya University,",
    span: "student to engineer",
    years: "2024 · 2027"
  },
  sub2: "Building multi-agent systems, RAG pipelines and real-time AI products, then teaching what I learn to anyone who will listen.",

  traits: [
    "Multi-agent systems", "RAG pipelines", "LLM fine-tuning",
    "Python & PyTorch", "Ships end to end", "Community lead", "Public speaker"
  ],

  now: [
    { k: "Studying", hl: true, v: "Final year of B.Tech Computer Engineering at Atmiya University, building agentic AI side projects in the evenings." },
    { k: "Also", v: "Volunteer and main anchor at Google Developers Group Rajkot, helping run seminars for the local dev community." },
    { k: "Recently", v: "AI/ML Engineer at Digisaints (May to Oct 2026), shipping a multi-agent marketing system and a real-time F1 RAG chat used by 50k+ users." }
  ],

  work: [
    {
      tag: "Multi-agent systems",
      title: "PitWall: Autonomous AI Marketing Engine",
      line: "Six agents, one campaign, zero hand-offs.",
      desc: "A 6-stage LLM pipeline on Gemini 2.5 Flash: Scout, Writer, Synthesizer, Strategist, Fact Verifier and Self-Improver. A Style DNA knowledge base keeps every post on-brand, and the last agent rewrites its own playbook after each run.",
      mock: "pitwall",
      case: "pitwall",
      note: "Built at Digisaints",
      cta: "View case study"
    },
    {
      tag: "Retrieval-augmented generation",
      title: "F1 Apex: AI-Powered Formula 1 Intelligence",
      line: "Every answer, grounded in race history.",
      desc: "A production RAG pipeline with pgvector and Gemini embeddings, semantic response caching to skip near-duplicate calls, and a streaming chat backend with intent classification, guest auth and rolling-window rate limits.",
      mock: "f1",
      case: "f1-apex",
      note: "Built at Digisaints",
      cta: "View case study"
    }
  ],

  archives: [
    { n: "03", tag: "ML internship", title: "Diabetes Prediction", desc: "Trained from scratch at Persevex: data collection, features, model, deployment.", link: "https://github.com/Kishan1405" },
    { n: "04", tag: "NLP", title: "Sentiment Analysis", desc: "Text classification model built end to end during the Persevex internship.", link: "https://github.com/Kishan1405" },
    { n: "05", tag: "Community", title: "22+ AI sessions", desc: "Talks and trainings on AI, GenAI, ML and productivity for students, faculty and professionals.", link: "https://www.linkedin.com/in/kishanviradiya" }
  ],

  recognition: [
    { icon: "users", title: "50k+ users, F1 RAG chat", meta: "Digisaints · 2026" },
    { icon: "badge", title: "AI/ML Lead, Developer Student Club", meta: "Atmiya University · 2025–26" },
    { icon: "cert", title: "Machine Learning Specialization", meta: "Andrew Ng · 2025" },
    { icon: "medal", title: "Generative AI Fundamentals", meta: "Google Cloud · 2024" }
  ],
  otherRecognition: [
    { title: "Main anchor, Google Developers Group Rajkot", meta: "2025 – present" },
    { title: "15+ university seminars organised", meta: "ADSC, Atmiya University" },
    { title: "Led 2+ national hackathons", meta: "ADSC, Atmiya University" },
    { title: "22+ expert sessions delivered", meta: "AI, GenAI, ML, Productivity" },
    { title: "B.Tech Computer Engineering, grade 7.80", meta: "Atmiya University · 2024–2027" }
  ],

  me: {
    lead: "I’m Kishan: an engineer who likes systems that run on their own, and people who like to learn out loud.",
    paras: [
      "I study Computer Engineering at Atmiya University in Rajkot, and most of what I know about AI I learned by building it: training models from scratch as an intern, then shipping agents and RAG systems that real people use.",
      "At Digisaints I worked on a multi-agent system that runs an entire marketing pipeline, and on a real-time F1 chat grounded in race history that reached 50k+ users. I care about the boring parts too: caching, rate limits, and the moment an answer is wrong.",
      "Off the clock I’m usually on a stage. As AI/ML Lead of our Developer Student Club I organised 15+ seminars and two national hackathons, and I anchor events for GDG Rajkot. I speak English, Hindi and Gujarati, and I’ll happily explain transformers in any of them."
    ],
    photo: "assets/kishan.jpg",
    cap: "Me, in full resolution",
    capPx: "Also me, in fewer pixels"
  },

  // Film reel frames. k = which pixel scene to draw (see js/reel.js).
  reel: [
    { k: "stage", t: "On stage", s: "Anchoring GDG Rajkot", n: "Mic in hand, cue cards in pocket. The best part is the Q&A." },
    { k: "hack", t: "Hackathon nights", s: "2+ national hackathons", n: "Laptop glow, cold chai, and a demo that works at 5:58 am." },
    { k: "f1", t: "Race weekends", s: "Lights out", n: "Where F1 Apex came from: I wanted answers faster than the commentary." },
    { k: "teach", t: "Teaching AI", s: "22+ sessions", n: "If I can explain it to a first-year, I actually understand it." },
    { k: "chai", t: "Chai breaks", s: "Fuel", n: "Cutting chai, two biscuits, one bug fixed per cup." },
    { k: "kite", t: "Uttarayan", s: "Rajkot, January", n: "Every January the whole sky over Gujarat is kites. Mine usually survives." }
  ],

  footer: {
    madeWith: ["Claude Code, VS Code", "and a lot of"],
    madeIn: ["Rajkot, IN", "one cutting chai at a time"],
    credit: "Designed by Kishan With 💖"
  },

  /* ---------------------------------------------------------------- case studies
     Opened from the work cards (#/work/<id>). Facts come from the resume; add real
     screenshots with `shots`, links with `links`, and extra stats under `results`. */
  cases: {
    "pitwall": {
      kicker: "Case study 01 · Multi-agent systems",
      meta: [["Role", "Architect and developer"], ["Pipeline", "6-stage multi-agent LLM"], ["Model", "Gemini 2.5 Flash"], ["Memory", "Persistent Style DNA"]],
      mock: "pitwall",
      overview: [
        "PitWall is an autonomous marketing engine. Start a run and a six-stage pipeline takes over: it gathers live web intelligence, drafts content in the brand's voice, synthesises it, plans the campaign, checks every claim, and then improves itself for the next run."
      ],
      problem: [
        "Marketing content is slow to produce, easy to get wrong, and hard to keep on-brand across platforms. Language models draft quickly, but they invent facts and drift off-voice.",
        "The job was to keep the speed and remove those two failure modes, without a person stitching the steps together."
      ],
      flow: {
        title: "Simplified flow of one campaign run",
        lanes: [
          [{ id: "scout", t: "Scout", s: "web intel", d: "Retrieves real-time web intelligence, so every run starts from what is happening now." },
           { id: "writer", t: "Writer", s: "drafts", d: "Drafts content grounded in the brand's Style DNA instead of generic model voice." },
           { id: "synth", t: "Synthesizer", s: "merges", d: "Merges the drafts into coherent output using NLP-based content synthesis." }],
          [{ id: "strat", t: "Strategist", s: "plans", d: "Turns the content into a plan for how it goes out across platforms." },
           { id: "fact", t: "Fact Verifier", s: "checks", d: "Checks the claims before anything is allowed to go out." },
           { id: "self", t: "Self-Improver", s: "learns", d: "Scores the run, tunes vocabulary and tone, and saves the changes server-side." }]
        ],
        stores: [
          { t: "STYLE DNA", s: "persistent brand knowledge base", uses: ["writer", "synth"], writes: ["self"] }
        ],
        paths: [{ label: "One campaign run", ids: ["scout", "writer", "synth", "strat", "fact", "self"], done: "Run complete. Style DNA is updated, so the next run starts from a better baseline." }]
      },
      decisions: [
        { t: "Ground generation in a Style DNA", d: "A persistent knowledge base of the brand's voice is retrieved at generation time, following RAG principles. It keeps tone consistent and cuts hallucination across platforms." },
        { t: "Verify before anything ships", d: "Fact checking is its own stage, not a prompt tweak. Content moves on only after its claims have been checked, which keeps output factually consistent." },
        { t: "Specialist agents, not one big prompt", d: "Six narrow agents are easier to reason about, test and improve than a single prompt trying to research, write, plan and verify at once." },
        { t: "Close the loop", d: "After each run the final agent scores quality, updates vocabulary and tone parameters, and persists them server-side. The next run starts from a better baseline." }
      ],
      results: [
        { big: "6", label: "specialist agents in the pipeline" },
        { big: "1", label: "self-improving feedback loop" },
        { big: "RAG", label: "Style DNA retrieval keeps every platform on-brand" }
      ],
      stack: ["Gemini 2.5 Flash", "Multi-agent LLM pipeline", "RAG", "Real-time web retrieval", "NLP content synthesis", "Automated quality scoring", "Server-side persistence"],
      learned: [
        "I built PitWall end to end, so I wore every hat: product (what to build and what to leave out), design (how a run should feel to follow) and development.",
        "It also taught me to treat latency, responsiveness and accuracy as part of the product, not afterthoughts. A pipeline of six agents is only useful if it is fast enough to trust and accurate enough to ship."
      ],
      note: "Built at Digisaints. The source code is private, so this page walks through the design instead.",
      links: []
    },

    "f1-apex": {
      kicker: "Case study 02 · Retrieval-augmented generation",
      meta: [["Role", "Backend and RAG engineer"], ["Retrieval", "pgvector + Gemini embeddings"], ["Serving", "Real-time streaming chat"], ["Guardrails", "Guest auth + rate limits"]],
      mock: "f1",
      overview: [
        "F1 Apex is an AI-powered Formula 1 intelligence platform. Every question goes through a retrieval pipeline that pulls F1 knowledge from a vector database, so the model answers from verified historical data instead of memory. Replies stream back in real time."
      ],
      problem: [
        "General-purpose language models are confidently wrong about race details: who won, on which lap, in which year. For a fan product, that is the one thing that cannot happen.",
        "Answers had to be grounded, fast, and cheap enough to serve a live audience."
      ],
      flow: {
        title: "Simplified request flow",
        lanes: [
          [{ id: "auth", t: "Guest auth", s: "per device", d: "Every device gets a guest identity, so usage can be tracked without a sign-up wall." },
           { id: "rate", t: "Rate limit", s: "rolling window", d: "A rolling-window limit keeps a live user base from overwhelming the backend." },
           { id: "intent", t: "Intent", s: "classify", d: "Intent classification decides what kind of question this is before any expensive work happens." },
           { id: "cache", t: "Cache", s: "semantic", d: "Vector similarity search checks whether a near-identical question was already answered." }],
          [{ id: "embed", t: "Embed", s: "Gemini", d: "Gemini embeddings turn the question into a vector." },
           { id: "search", t: "Retrieve", s: "pgvector", d: "pgvector finds the most relevant F1 knowledge to ground the answer." },
           { id: "answer", t: "Answer", s: "streamed", d: "The model answers from the retrieved facts and streams the reply back in real time." }]
        ],
        stores: [
          { t: "F1 KNOWLEDGE", s: "verified historical data in pgvector", uses: ["search"], writes: [] },
          { t: "RESPONSE CACHE", s: "answers matched by vector similarity", uses: ["cache"], writes: ["answer"] }
        ],
        paths: [
          { label: "Cache miss: retrieve, ground, generate", ids: ["auth", "rate", "intent", "cache", "embed", "search", "answer"], done: "Answer streamed and cached, so the next similar question will be a cache hit." },
          { label: "Cache hit: skip retrieval and the model call", ids: ["auth", "rate", "intent", "cache", "answer"], over: { answer: "Streams the stored answer straight back, with no Gemini call at all." }, done: "Delivered instantly: no retrieval and no model call." }
        ]
      },
      decisions: [
        { t: "Retrieve, then generate", d: "Answers are built from F1 knowledge retrieved with pgvector and Gemini embeddings. Grounding the model in verified historical data is what reduces hallucination." },
        { t: "Cache by meaning, not by text", d: "Near-identical questions rarely match as strings. A semantic cache uses vector similarity, so rephrased questions reuse an earlier answer and redundant Gemini calls disappear." },
        { t: "Classify intent up front", d: "Intent classification at the front of the pipeline decides how each question is handled before any retrieval or model call is made." },
        { t: "Built for a live audience", d: "Per-device guest authentication and rolling-window rate limiting keep the platform open to everyone while protecting it from abuse and runaway cost." }
      ],
      results: [
        { big: "50k+", label: "users on the live F1 chat, worldwide" },
        { big: "Semantic", label: "cache that cuts redundant Gemini calls" },
        { big: "Live", label: "streaming backend, in production with real users" }
      ],
      stack: ["pgvector", "Gemini embeddings", "Gemini", "Semantic caching", "Intent classification", "Streaming backend", "Guest authentication", "Rate limiting"],
      learned: [
        "I built F1 Apex end to end too: product decisions, the experience of asking a question and getting an answer back, and the backend behind it.",
        "A live audience makes latency and responsiveness impossible to ignore, and for a fact-heavy product, accuracy is the whole point. Learning to keep all three healthy at once was the biggest lesson."
      ],
      note: "Built at Digisaints. The source code is private, so this page walks through the design instead.",
      links: []
    }
  },

  /* ------------------------------------------------------------ journey (career map)
     kinds: work, comm (community), edu, cert. Chronological; the last item is "you are here". */
  journey: [
    { year: "2024" },
    { kind: "cert", date: "Mar 2024", title: "Generative AI Fundamentals", org: "Google Cloud", points: ["First step into generative AI, before any of the building began."] },
    { kind: "edu", date: "2024 to 2027", title: "B.Tech, Computer Engineering", org: "Atmiya University, Rajkot", points: ["Current grade: 7.80."] },
    { year: "2025" },
    { kind: "comm", date: "Jan 2025 to Jan 2026", title: "AI/ML Lead", org: "Developer Student Club, Atmiya University", points: ["Organised 15+ university-level seminars and activities, and led 2+ national hackathons.", "Delivered 22+ expert sessions on AI, GenAI, machine learning and productivity."] },
    { kind: "cert", date: "Apr 2025", title: "Machine Learning Specialization", org: "Andrew Ng", points: ["The fundamentals, end to end."] },
    { kind: "work", date: "Jul to Sep 2025", title: "Machine Learning Intern", org: "Persevex · Remote", points: ["Trained models from scratch, across the whole pipeline from data collection to deployment.", "Built Diabetes Prediction and Sentiment Analysis models."] },
    { kind: "comm", date: "Nov 2025 to present", title: "Volunteer and main anchor", org: "Google Developers Group Rajkot", points: ["Helps manage and run seminars, and anchors the events."] },
    { year: "2026" },
    { kind: "work", date: "May to Oct 2026", title: "AI/ML Engineer", org: "Digisaints · Remote", points: ["Built a multi-agent system that runs an end-to-end marketing pipeline and manages campaigns.", "Built a real-time, RAG-based F1 chat with a fine-tuned LLM and an in-house MCP, used by 50k+ people worldwide."] },
    { kind: "edu", date: "Now", now: true, title: "7th semester, still building", org: "Atmiya University, Rajkot", points: ["Agentic AI side projects, teaching what I learn, and looking for the next real problem to solve."] }
  ],
  kinds: { work: "Work", comm: "Community", edu: "Education", cert: "Certificate" },

  /* ------------------------------------------------------------------- contact */
  contact: {
    open: true,
    status: "Open to AI/ML opportunities",
    title: ["Let’s build something ", { i: "intelligent" }, "."],
    blurb: "Got a role, a project, or a problem with messy data? My inbox is open."
  },

  /* ------------------------------------------------------------------ Ask Kishan
     Chips and their answers are premade: instant, free, and written by hand.
     Typed questions go to the AI (api/ask.js), which only knows the facts in that file.
     `kw` words are used to pick a premade answer when the AI is unavailable. */
  ask: {
    greet: "Hi, I'm Kishan's AI assistant. I only know what's in his resume and projects, so ask me about his work, skills or experience.",
    note: "AI answers can be wrong. Typed questions are sent to an AI service. For anything important, contact Kishan.",
    dailyLimit: 20,
    chips: [
      { q: "What has Kishan built?", next: [1, 2, 4], kw: ["built", "projects", "work", "made", "portfolio"],
        a: "Two AI systems, both built end to end at Digisaints: PitWall, a six-agent marketing engine, and F1 Apex, a RAG-powered Formula 1 assistant. Before that he trained ML models from scratch (diabetes prediction and sentiment analysis) as an intern at Persevex.",
        ctas: [{ label: "PitWall case study", c: "pitwall" }, { label: "F1 Apex case study", c: "f1-apex" }] },
      { q: "Tell me about PitWall", next: [2, 4, 7], kw: ["pitwall", "agents", "marketing", "multi-agent", "agent"],
        a: "PitWall is an autonomous marketing engine: a six-stage pipeline of agents (Scout, Writer, Synthesizer, Strategist, Fact Verifier, Self-Improver) on Gemini 2.5 Flash. A persistent Style DNA keeps content on-brand, a fact-check stage guards accuracy, and the last agent tunes vocabulary and tone after every run.",
        ctas: [{ label: "Read the case study", c: "pitwall" }] },
      { q: "How does F1 Apex avoid wrong answers?", next: [1, 6, 4], kw: ["f1", "apex", "hallucination", "rag", "accuracy", "wrong"],
        a: "It retrieves before it answers. A question is embedded with Gemini, matched against verified F1 history in pgvector, and the model answers from what was retrieved. A semantic cache reuses answers to near-identical questions, so it is fast and cheap too.",
        ctas: [{ label: "Read the case study", c: "f1-apex" }] },
      { q: "What is his experience?", next: [0, 5, 8], kw: ["experience", "job", "jobs", "intern", "internship", "digisaints", "persevex", "career"],
        a: "AI/ML Engineer at Digisaints (May to Oct 2026), ML intern at Persevex (Jul to Sep 2025), AI/ML Lead of the Developer Student Club at Atmiya University (2025 to 2026) and main anchor for Google Developers Group Rajkot. He is in the 7th semester of his B.Tech in Computer Engineering.",
        ctas: [{ label: "See the journey", href: "#journey" }] },
      { q: "What did he learn from these projects?", next: [0, 3, 6], kw: ["learn", "learned", "lessons", "latency", "responsiveness", "product"],
        a: "He built both end to end, so the projects taught him product management, design and development, not just code. They also taught him how much latency, responsiveness and accuracy matter to the experience." },
      { q: "Is he open to work?", next: [8, 3, 7], kw: ["hire", "hiring", "open", "available", "availability", "job", "opportunity", "opportunities"],
        a: "Yes, he is open to AI/ML opportunities. The quickest way to start a conversation is an email.",
        ctas: [{ label: "Email Kishan", email: true }] },
      { q: "What is his tech stack?", next: [0, 3, 7], kw: ["stack", "tech", "skills", "tools", "python", "pytorch", "languages"],
        a: "Python and SQL, with PyTorch, TensorFlow, scikit-learn, pandas, NumPy and OpenCV for ML. On the LLM side: Gemini, RAG with pgvector, multi-agent pipelines and semantic caching. Tools: Git, GitHub, Claude Code, Tableau and Power BI." },
      { q: "Where can I see the code?", next: [1, 2, 8], kw: ["code", "github", "repo", "repository", "source", "open source"],
        a: "Both main projects were built at a company, so the source is private. The case studies on this site walk through the architecture and decisions instead, and the live demos on the project cards show how they behave.",
        ctas: [{ label: "PitWall case study", c: "pitwall" }, { label: "F1 Apex case study", c: "f1-apex" }] },
      { q: "How do I contact him?", next: [5, 3, 0], kw: ["contact", "email", "reach", "linkedin", "resume", "cv"],
        a: "Email is best. He is also on LinkedIn and GitHub, and his resume is one click away.",
        ctas: [{ label: "Email Kishan", email: true }, { label: "LinkedIn", href: "https://www.linkedin.com/in/kishanviradiya" }, { label: "Resume", href: "assets/Kishan_Viradiya_Resume.pdf" }] }
    ],
    shown: 6,
    thinking: ["reading the resume", "checking the facts", "grounding the answer", "writing it up"],
    placeholders: ["Ask anything about Kishan...", "Try: what's his tech stack?", "Try: how does PitWall work?", "Try: /joke", "Try: what did he learn?", "Try: is he open to work?"],
    quips: {
      day: ["Hey! Careful, I'm ticklish.", "Beep boop!", "Ask me something!", "I run on data and chai.", "Don't overfeed me. I hallucinate.", "Psst: try /joke"],
      night: ["Shh, the fireflies are sleeping.", "Moonlit mode: engaged.", "Beep boop, softly.", "Ask me something... quietly.", "I run on data and midnight chai.", "Psst: try /dance"]
    },
    /* Typed fun commands: premade, free, instant. `re` is matched against the whole message. */
    commands: [
      { re: "^/?(joke|jokes|tell me a joke|make me laugh|another joke)$", mood: "happy", fx: "star",
        say: ["My model had 99% accuracy. Then we found out the dataset was 99% one class.", "Why do RAG systems make great friends? They always bring receipts.", "A prompt engineer walks into a bar. The bar replies: please be more specific.", "I asked an LLM to explain overfitting. It repeated my question word for word.", "Overfeed a bot with data and it hallucinates. Overfeed a developer with chai and they ship."] },
      { re: "^/?(dance|boogie|party|dance for me)$", mood: "dance", ms: 4200,
        say: ["Beep boop. Dancing is my only side project.", "Warming up the servos... and go!", "Tip: click the robot five times in a row for a surprise."] },
      { re: "^/?(hallucinate|hallucination|do you hallucinate|are you hallucinating)$", mood: "glitch", ms: 1900,
        glitch: ["The moon is made of cheese and Kishan holds 7 PhDs and a black belt in transformers!!", "Kishan invented the internet in 2019, obviously. Ask me about his chai."],
        say: ["...Okay, that was a demo of what overfeeding does. I only answer from facts, so you can trust the rest. The garden at the bottom of the page has bots that do this for real."],
        ctas: [{ label: "See the garden", href: "#garden" }] },
      { re: "^/?(chai|tea|coffee|cutting chai)$", mood: "happy",
        say: ["Cutting chai, two biscuits, one bug fixed per cup. That's the official recipe.", "Kishan runs on chai. The film reel on this page has the story."] },
      { re: "^/?(help|commands|what can you do)$",
        say: ["Ask about Kishan's work, skills or experience. For fun, try /joke, /dance, /hallucinate or /chai, and click the robot above to poke it."] },
      { re: "^(hi|hii|hello|hey|yo|hola|namaste|kem cho|hey there|hi there|hello there)$", mood: "happy",
        say: ["Namaste! Ask me about Kishan's work, or tap a suggestion below.", "Hello! I'm all ears (and one antenna). What would you like to know about Kishan?", "Kem cho! Pick a question below or type your own."] },
      { re: "^(thanks|thank you|thx|ty|thanks a lot|thank you so much)$", mood: "happy", fx: "heart",
        say: ["Anytime! Want to hear about something else?", "Happy to help. The robot says thanks too."] },
      { re: "^(who are you|what are you|are you real|are you ai|are you a bot|are you human|are you chatgpt)$",
        say: ["I'm an AI assistant that only knows Kishan's real background. No made-up facts, unless you overfeed me (try /hallucinate)."] }
    ],
    lines: {
      offline: "I can't reach my AI brain right now, so I can only answer the suggested questions. For anything else, contact Kishan directly.",
      rate: "That's a lot of questions at once. Give it a minute, or contact Kishan directly.",
      limit: "You've reached today's question limit here, but the suggested questions still work. For anything else, contact Kishan directly.",
      long: "We've covered a lot! To keep going, it's best to contact Kishan directly.",
      cooldown: "Let's keep it to questions about Kishan. Take a short break and come back in a few minutes, or contact him directly."
    }
  },

  music: { label: "Sunny side" }
};
