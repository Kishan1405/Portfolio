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
  geo: { lat: 22.30, lon: 70.80, tz: "Asia/Kolkata" },

  links: {
    email: "kishanviradiya2005@gmail.com",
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
    years: "2024 · 2026"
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
      link: "https://github.com/Kishan1405",
      cta: "View on GitHub"
    },
    {
      tag: "Retrieval-augmented generation",
      title: "F1 Apex: AI-Powered Formula 1 Intelligence",
      line: "Every answer, grounded in race history.",
      desc: "A production RAG pipeline with pgvector and Gemini embeddings, semantic response caching to skip near-duplicate calls, and a streaming chat backend with intent classification, guest auth and rolling-window rate limits.",
      mock: "f1",
      link: "https://github.com/Kishan1405",
      cta: "View on GitHub"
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

  music: { label: "Sunny side" }
};
