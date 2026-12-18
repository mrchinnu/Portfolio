/* ==========================================================================
   data.js — ALL the words on the site live here.
   Edit this file to change content. You should never need to touch the
   HTML to add a project, a hackathon, a skill or a repo.
   See README.md → "Editing content" for the schema of every block.
   ========================================================================== */

window.SITE = {

  /* ---------- Identity (sky title + head) ---------- */
  person: {
    name: "Ganesh Murala",
    unitCode: "GM-01",                       // stencilled on the robot's forehead
    roles: ["Robotics Engineer", "Software Developer", "Physical-AI Explorer"],
    location: "Edinburgh, UK",
    tagline: "I build software that helps machines see, localise and act — from ESP32 timing loops to ROS 2 vision stacks.",
    // Scrolling ticker on the robot's jaw
    ticker: [
      "MSc ROBOTICS · HERIOT-WATT",
      "SMART INDIA HACKATHON 2022 · WINNER",
      "PHYSICAL AI · ROBOTICS · ROS 2 · COMPUTER VISION · FULL-STACK",
      "INTERESTED IN AI & ROBOTICS RESEARCH",
      "OPEN TO GRADUATE SWE & ROBOTICS ROLES"
    ]
  },

  /* ---------- Links (contact base camp + buttons) ----------
     TODO: replace the placeholders below with your real links.          */
  links: {
    github: "https://github.com/mrchinnu",
    githubUser: "mrchinnu",
    based: "Edinburgh,Uk",
    email: "ganeshmurala33@gmail.com",                               // e.g. "you@example.com" — leave "" to hide
    linkedin: "https://www.linkedin.com/in/ganesh-m-bba897229/",                            // e.g. "https://www.linkedin.com/in/your-handle"
    cv: "assets/Ganesh-M-CV-JuniorSoftwareEngineer.pdf"                                   // e.g. "assets/Ganesh_Murala_CV.pdf"
  },

  /* ---------- Mail: how the tour guide's message form reaches you ----------
     web3formsKey: free key from https://web3forms.com (enter your email,
       the key arrives by email). With a key, messages are sent straight
       from the page to your inbox. The key is safe to keep in public code.
     Without a key, the form opens the visitor's own email app with the
     message already written (a "mailto:" link) to the address in `to`.   */
  mail: {
    to: "ganeshmurala33@gmail.com",
    web3formsKey: "",                        // ← paste your Web3Forms access key here
    subject: "Portfolio message from {name}"
  },

  /* ---------- Neck collar: About ---------- */
  about: {
    log: "Log 01 — The collar plate is warm. Someone left notes etched into the steel.",
    paragraphs: [
      "I'm a robotics engineer and software developer with an MSc in Robotics from Heriot-Watt University and a BTech in Computer Science & Business Systems. I like problems where maths, logic and messy real-world data meet.",
      "What pulled me into code was the idea of producing life-like behaviour from non-living systems. That's still the thread: visual localisation for mobile robots, real-time embedded scheduling, and full-stack platforms that real people use."
    ],
    stats: [
      { value: "1st",   label: "SIH 2022, of 64 teams" },
      { value: "85%",   label: "search space cut in my MSc localiser" },
      { value: "6",     label:"Hackathons Attended"}
    ]
  },

  /* ---------- Chest screen: Projects ----------
     category: one of the keys in projectFilters (except "all")
     featured: true → the big card at the top of the chest screen         */
  projectsInitial: 6,                      // cards shown before "Show all" (featured counts as one)
  projectFilters: { all: "All", robotics: "Robotics", ai: "AI & Vision", web: "Web", embedded: "Embedded" },
  projects: [
    {
      title: "Visual Localisation Service",
      year: "2026",
      category: "robotics",
      featured: true,
      blurb: "MSc dissertation: a ROS 2 service that tells a mobile robot where it is from a single camera frame.",
      points: [
        "DINOv2 retrieves candidate map frames, SuperPoint + LightGlue match features, PnP estimates pose",
        "Naive and particle filters fuse vision with filtered odometry; containerised with Docker + NVIDIA runtime",
        "Caught a misleading 99% first result by hand-labelling; rebuilt the pipeline honestly to 61.0%"
      ],
      metrics: [
        { value: "47.0% → 8.1%", label: "false positives" },
        { value: "~85%", label: "search space cut (KD-tree + EKF)" },
        { value: "2,824", label: "keyframes · 5 live trials" }
      ],
      tags: ["ROS 2", "Python", "DINOv2", "SuperPoint", "LightGlue", "Docker"],
      links: [{ label: "Code", url: "https://github.com/mrchinnu/Visual_Localisation" }]
    },
    {
      title: "Maharashtra School Performance Platform",
      year: "2022",
      category: "web",
      blurb: "Smart India Hackathon 2022 winning build: one platform for state, district, block, school, teacher, parent and student views of learning outcomes.",
      points: ["Role-based dashboards for 8 user types", "ML pass/fail prediction models (≈80–91% in our tests)"],
      tags: ["PHP", "MySQL", "scikit-learn", "Charts"],
      links: [{ label: "Code", url: "https://github.com/Pranavtej/SIH-2022-Gov-of-Maharashtra" }]
    },
    {
      title: "ESP32 Real-Time Schedulers",
      year: "2025",
      category: "embedded",
      blurb: "The same workload scheduled two ways: a 1 ms-tick cyclic executive and a preemptive FreeRTOS design.",
      points: ["60 ms hyperperiod, frequency measurement, debounced interrupts", "Task watchdog on critical jobs; timelines traced with B31DGMonitor"],
      tags: ["C++", "ESP32", "FreeRTOS"],
      links: [{ label: "Code", url: "https://github.com/mrchinnu/B31DG_Assignment-2" }]
    },
    {
      title: "ESP32 Waveform Generator",
      year: "2025",
      category: "embedded",
      blurb: "Timed digital waveforms on an ESP32, built twice — Arduino IDE and native ESP-IDF — and verified on an oscilloscope.",
      points: ["Push-button control and visual debugging LEDs"],
      tags: ["C", "ESP-IDF", "Arduino"],
      links: [{ label: "Code", url: "https://github.com/mrchinnu/B31DG_Assignment-1" }]
    },
    {
      title: "Attentiveness Detector",
      year: "2023",
      category: "ai",
      blurb: "Webcam tool that flags drowsiness or inattention using facial landmarks and the eye aspect ratio.",
      points: ["dlib 68-point landmarks, real-time OpenCV loop"],
      tags: ["Python", "OpenCV", "dlib"],
      links: [{ label: "Code", url: "https://github.com/mrchinnu/attentiveness" }]
    },
    {
      title: "Raspberry Pi Signage Network",
      year: "2022",
      category: "embedded",
      blurb: "Campus digital-signage network built from scavenged monitors and Raspberry Pis at near-zero cost.",
      points: ["Part of MCR Web Solutions"],
      tags: ["Raspberry Pi", "Linux"],
      links: []
    },
    {
      title: "Stdcon — Student Chatrooms",
      year: "2023",
      category: "web",
      blurb: "Django app where students create topic rooms and message each other.",
      points: ["Rooms, topics, members and messages modelled in Django ORM"],
      tags: ["Django", "Python", "SQLite"],
      links: [{ label: "Code", url: "https://github.com/mrchinnu/Stdcon" }]
    },
    {
      title: "Live ISS Tracker",
      year: "2022",
      category: "web",
      blurb: "three.js globe that plots the International Space Station's live position.",
      points: ["Polls the wheretheiss.at API and updates lat/long"],
      tags: ["three.js", "JavaScript"],
      links: [{ label: "Code", url: "https://github.com/mrchinnu/issearth" }]
    }
  ],

  /* ---------- Arms: Skills (left arm = skills.left, right arm = skills.right) ---------- */
  skills: {
    left: {
      title: "Code & Web",
      groups: [
        { name: "Languages", items: ["Python", "C / C++", "JavaScript", "Java (OOP, DSA)", "PHP", "SQL"] },
        { name: "Web", items: ["HTML / CSS", "React", "Node / Express", "Django", "MongoDB", "MySQL", "Supabase"] },
        { name: "Tools", items: ["Git", "Docker", "Linux", "VS Code"] }
      ]
    },
    right: {
      title: "Robots & AI",
      groups: [
        { name: "Robotics", items: ["ROS 2", "Gazebo", "Foxglove", "Localisation", "EKF / Particle filters", "Kinematics"] },
        { name: "Vision & AI", items: ["OpenCV", "DINOv2", "SuperPoint / LightGlue", "dlib", "RAG / LLMs", "Ollama", "ComfyUI"] },
        { name: "Embedded", items: ["ESP32", "FreeRTOS", "ESP-IDF", "Arduino", "Raspberry Pi"] }
      ]
    }
  },

  /* ---------- Abdomen core: Hackathons ---------- */
  hackathons: {
    log: "Log 04 — The reactor still turns over. Every pulse is a night without sleep.",
    items: [
      {
        name: "ACE Hackathon",
        when: "2023",
        result: "Participant",
        project: "Learning-outcome feedback portal",
        text: "PHP portal where students, parents and teachers log feedback against learning outcomes."
      },
      {
        name: "Smart India Hackathon 2022",
        when: "2022",
        result: "Winner",
        highlight: true,
        project: "Government of Maharashtra problem statement",
        text: "36 hours, top of 64 national teams. A school-performance platform with ML predictions."
      },
      {
        name:"NASA Space Apps Regional Challenge",
        when:"2023",
        result:"Winner",
        project:"Building a 3D model of ISS and Earth",
        text:"Website to plot 3D ISS accurately using data from NASA Apis on 3D Earth."

      },
      {
        name:"Unibots",
        when:"2026",
        result:"Participant",
        project:"Building a Robot to collect ping pong and metallic balls",
        text:"Built a robot using 3D printed parts and jetson nano. Used VLM to detect and evade collision"
      }
    ]
  },

  /* ---------- Belt: Achievements (medals) ----------
     icon: one of trophy | cap | star | bolt | rocket | book                */
  achievements: [
    { icon: "trophy", title: "SIH 2022 Winner", text: "Top of 64 national teams" },
    { icon: "cap",    title: "MSc Robotics",    text: "Heriot-Watt University" },
    { icon: "star",   title: "Distinction",     text: "BTech, First Class (8.08)" },
    { icon: "rocket", title: "Multiple startups",      text: "Helped in building and running new Startups" },
    { icon: "book",   title: "934 / 1000",      text: "Intermediate, CGPA 9.75" }
  ],

  /* ---------- Hips: Experience ---------- */
  experience: [
    {
      role: "Junior Developer",
      org: "INVYT",
      when: "Mar – May 2026",
      points: ["Audited ~50% of the core codebase against OWASP standards", "Built features in the event-creation flow"]
    },
    {
      role: "New Entrant",
      org: "MCR Web Solutions",
      when: "2021 – 2023",
      points: ["Helped in Building Multiple zero-cost campus startups", "Built a Raspberry Pi digital-signage network from scavenged monitors"]
    }
  ],

  /* ---------- Thighs + knees: Education ----------
     slot: "thigh-l" | "thigh-r" | "knee-l"   (knee-r is the 'Currently' panel) */
  education: [
    {
      slot: "thigh-l",
      degree: "MSc Robotics",
      school: "Heriot-Watt University, Edinburgh",
      when: "Jan 2025 – Jun 2026",
      grade: "64.7%",
      points: [
        "Dissertation: visual localisation for mobile robots (ROS 2, DINOv2, LightGlue, particle filters)",
        "Embedded software on ESP32 + FreeRTOS; robotic mechanical systems (DH, Jacobians, screw theory)"
      ]
    },
    {
      slot: "thigh-r",
      degree: "BTech, Computer Science & Business Systems",
      school: "S.R.K.R. Engineering College (JNTUK)",
      when: "2020 – 2024",            // TODO: confirm your exact years
      grade: "CGPA 8.08 / 10 · First Class with Distinction",
      points: ["Smart India Hackathon 2022 winner", "Helped in building startups "]
    },
    {
      slot: "knee-l",
      degree: "Intermediate (MPC)",
      school: "State Board",
      when: "2018 – 2020",
      grade: "934 / 1000 · CGPA 9.75",
      points: ["A1 in Mathematics"]
    }
  ],

  /* ---------- Right knee: Currently ---------- */
  now: [
    "Applying for fully funded PhDs in Physical AI, robotics and autonomous systems",
    "Self-studying to become an ML/AI and Robotics Researcher",
    "Open to graduate software & robotics roles in the UK"
  ],

  /* ---------- Shins: GitHub ----------
     liveFetch: when the site is hosted normally (e.g. GitHub Pages) it pulls
     your public repos from the GitHub API. If that fails (offline, rate
     limit, sandboxed preview) it falls back to the static list below.     */
  github: {
    liveFetch: true,
    hide: ["test", "github-slideshow", "Pranavtej", "solproj1", "Maker_Society", "signupform-op", "crazycoders", "videomeet","aicte-ideal-lab","java"],
    repos: [
      { name: "Visual_Localisation", lang: "Python", year: 2026, desc: "ROS 2 visual localisation service (DINOv2 + LightGlue + PnP)", url: "https://github.com/mrchinnu/Visual_Localisation" },
      { name: "Esp-32 Real-time schedulers", lang: "C++", year: 2025, desc: "Cyclic executive vs FreeRTOS on ESP32", url: "https://github.com/mrchinnu/B31DG_Assignment-2" },
      { name: "Esp-32 Waveform generator", lang: "C", year: 2025, desc: "ESP32 waveform generator, Arduino + ESP-IDF", url: "https://github.com/mrchinnu/B31DG_Assignment-1" },
      { name: "sampleform", lang: "HTML", year: 2024, desc: "Form layout practice", url: "https://github.com/mrchinnu/sampleform" },
      { name: "calculator", lang: "JavaScript", year: 2024, desc: "Calculator with click sounds", url: "https://github.com/mrchinnu/calculator" },
      { name: "etch-a-sketch", lang: "JavaScript", year: 2024, desc: "Sketch-pad grid in the DOM", url: "https://github.com/mrchinnu/etch-a-sketch" },
      { name: "rock-paper-scissors", lang: "JavaScript", year: 2024, desc: "Browser game", url: "https://github.com/mrchinnu/rock-paper-scissors" },
      { name: "robo-info-site", lang: "HTML", year: 2024, desc: "Robot info landing page", url: "https://github.com/mrchinnu/robo-info-site" },
      { name: "sample-recipes", lang: "HTML", year: 2024, desc: "Multi-page recipe site", url: "https://github.com/mrchinnu/sample-recipes" },
      { name: "Stdcon", lang: "Python", year: 2023, desc: "Django student chatrooms", url: "https://github.com/mrchinnu/Stdcon" },
      { name: "NFTbuy", lang: "JavaScript", year: 2023, desc: "React NFT storefront", url: "https://github.com/mrchinnu/NFTbuy" },
      { name: "flames", lang: "Java", year: 2023, desc: "The classic FLAMES game in Java", url: "https://github.com/mrchinnu/flames" },
      { name: "SIH-2022-Gov-of-Maharashtra", lang: "PHP", year: 2023, desc: "SIH 2022 winning platform", url: "https://github.com/Pranavtej/SIH-2022-Gov-of-Maharashtra" },
      { name: "acehackathon", lang: "PHP", year: 2023, desc: "Learning-outcome feedback portal", url: "https://github.com/mrchinnu/acehackathon" },
      { name: "attentiveness", lang: "Python", year: 2023, desc: "Eye-aspect-ratio attention detector", url: "https://github.com/mrchinnu/attentiveness" },
      { name: "issearth", lang: "JavaScript", year: 2022, desc: "Live ISS tracker on a three.js globe", url: "https://github.com/mrchinnu/issearth" },
     ]
  },

  /* ---------- Tour guide robot "Ganesh" (bottom-right) ----------
     One entry per station id (same ids as fieldLog). Each stop has a
     title and a short text. `quips` are random lines when you click him. */
  guide: {
    name: "GM-02",
    role: "Tour guide",
    stops: {
      head:   { title: "Welcome aboard!",       text: "Hi, I'm GM-02, a brand-new tour robot. My creator, Ganesh Murala, turned this old giant (unit GM-01) into his portfolio. We'll climb from its head down to its boots. Every screen on its body is a page of the site." },
      neck:   { title: "About my creator",      text: "This collar plate is the About page. Ganesh is a robotics engineer and software developer with an MSc in Robotics from Heriot-Watt." },
      chest:  { title: "The projects screen",   text: "The chest still runs a browser! Use the tabs to filter Robotics, AI & Vision, Web or Embedded. The big card is his MSc dissertation: a ROS 2 localiser that cut false positives from 47% to 8.1%. His skills are on the two forearms." },
      core:   { title: "The reactor core",      text: "This reactor counts his hackathons. The amber dots are his wins: Smart India Hackathon 2022, a 36-hour race against 64 national teams, and a NASA Space Apps regional challenge with a 3D ISS tracker." },
      belt:   { title: "The medal belt",        text: "Five medals are welded onto the belt: the SIH 2022 win, the MSc, a BTech distinction, his startup work and a 934/1000 school result. Point at one and it tilts." },
      hips:   { title: "Work history",          text: "The hip plate holds his jobs. At INVYT he checked about half of the main codebase against OWASP security rules. Before that, at MCR Web Solutions, he helped start campus startups and built screens from old monitors and Raspberry Pis." },
      thighs: { title: "Two legs, two degrees", text: "Left leg: MSc Robotics at Heriot-Watt University, Edinburgh. Right leg: BTech in Computer Science & Business Systems at S.R.K.R. Engineering College, finished with First Class with Distinction." },
      knees:  { title: "School, and right now", text: "Left knee: his Intermediate result, 934 out of 1000. Right knee: what he is doing now, applying for PhDs in Physical AI and robotics and studying ML/AI engineering. Careful, there's a frog." },
      shins:  { title: "The GitHub terminal",   text: "The left shin lists his GitHub repos. Click any name to open it. The right shin shows which languages he uses most and in which years he pushed code." },
      base:   { title: "Base camp!",            text: "We made it to the ground. His contact details are by the fire. Thanks for touring with me! Press the button below to fly back to the top." }
    },
    // When to ask "Do you want to connect?" (once per visit; base camp always offers)
    askAfterStop: 3,                         // 0-based stop index (3 = the reactor core)
    askAfterSeconds: 45,
    connect: {
      askTitle:  "Want to connect?",
      askText:   "Ganesh is open to graduate software and robotics roles, PhD conversations and collaborations. Shall I take a message to him?",
      yes:       "Yes, write a message",
      no:        "Not now",
      formTitle: "Message for Ganesh",
      formText:  "I'll fly this straight to his inbox.",
      sentTitle: "Delivered!",
      sentText:  "Your message is in Ganesh's inbox. He'll reply to {email}. Back to the tour?",
      mailtoTitle: "Almost there!",
      mailtoText:  "Your email app should open with the message already written. Just press Send there. If nothing opened, copy his address:",
      errorTitle: "Signal lost…",
      errorText:  "I couldn't deliver that one. You can email him directly at:"
    },
    // Lines for interactions (one is picked at random)
    reactions: {
      drag:  ["Whoa! Where are we going?", "Hey, put me down!", "Wheee, flying lessons!"],
      drop:  ["Phew. Back to my route.", "That was fun. Again?", "Recalibrating thrusters…"],
      roll:  ["Barrel roll!", "Did you see that? Do it again!"],
      pet:   ["Aww, thanks!", "Beep… happy beep."],
      sleep: "Zzz… scroll to wake me up."
    },
    quips: [
      "Beep boop! I'm brand new, but I know every bolt of this giant.",
      "Fun fact: all the rust here is drawn by code. No image files!",
      "Psst: I want to be an independent robot but i can't pay my electricity bills",
      "I hover because stairs are hard for robots.",
      "Every plant on GM-01 gives oxygen, so you can breath during the descent."
    ]
  },

  /* ---------- Field log (bottom-left narrator) ----------
     Keys must match data-station-id on each station in index.html.      */
  fieldLog: {
    head:    "Day 1, 06:00 — Summit reached. A tree has rooted in the skull. The eyes are still on.",
    neck:    "06:40 — Down the neck pistons. Ivy everywhere. The collar plate has writing on it.",
    chest:   "08:10 — The chest is a screen. It's still serving pages. Projects, dozens of them.",
    core:    "10:30 — The reactor hums. Hackathon logs scroll past like heartbeats.",
    belt:    "12:00 — Medals welded to the belt. Someone was proud of these.",
    hips:    "12:45 — Work records in the hip plate.",
    thighs:  "14:20 — Two legs, two degrees. The rust here is older.",
    knees:   "15:05 — Mushrooms on the knee caps. A frog watches me read.",
    shins:   "16:30 — A terminal in the shin. Every repo this machine ever pushed.",
    base:    "18:00 — Boots in the moss. Base camp. Leave a message and climb again."
  }
};
