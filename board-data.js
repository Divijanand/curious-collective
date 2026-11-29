/* Board content. All entries are placeholders until real notebooks, essays and people are linked.
   Square order is clockwise from Holloway Ave (0). Later this moves to the database. */
window.BOARD = {
  fields: {
    business: { label: "Business", suggest: [1, 3] },
    biology: { label: "Biology and health", suggest: [3, 5] },
    humanities: { label: "Humanities", suggest: [9, 13] },
    cs: { label: "Computer science", suggest: [17, 19] },
    undecided: { label: "Not sure yet", suggest: [1, 9] }
  },
  tokens: [
    { id: "disc", label: "Disc" },
    { id: "block", label: "Block" },
    { id: "peak", label: "Peak" },
    { id: "gem", label: "Gem" }
  ],
  squares: [
    { n: 0, artAlt: "A tram stop sign beside a small campus building.", name: "Holloway Ave", type: "start", summary: "Where every game begins. Pick a token and a field in the middle of the board, then roll." },
    { n: 1, artAlt: "A palm tree over a low wave.", activity: "temp", name: "Ocean Avenue", type: "learn", level: "Beginner", minutes: "45 minutes", know: "Nothing", tools: "A browser and a Google account", cost: "Free", field: "Any major", summary: "Python for the curious: your first notebook, no experience needed.", link: "learn.html" },
    { n: 2, artAlt: "A closed card with a band of fog across it.", name: "Fog Card", type: "chance", summary: "Draw a random challenge, notebook or essay." },
    { n: 3, artAlt: "Pastel houses in a row under a low sun.", activity: "chart", name: "Sunset District", type: "learn", level: "Beginner", minutes: "60 minutes", know: "Basic Python", tools: "Colab", cost: "Free", field: "Business, biology", summary: "Data basics: load a table, make a chart, notice what is missing.", link: "learn.html" },
    { n: 4, artAlt: "A cable car climbing a slope.", name: "Powell-Hyde Cable Car", type: "resource", summary: "Colab and starter templates, so you can run any notebook in your browser.", link: "learn.html" },
    { n: 5, artAlt: "A foggy hillside with a single tree.", activity: "knn", name: "Richmond District", type: "learn", level: "Intermediate", minutes: "90 minutes", know: "Basic Python, data basics", tools: "Colab", cost: "Free", field: "Biology and health", summary: "Train your first machine learning model, then check whether you can trust it.", link: "learn.html" },
    { n: 6, artAlt: "A toll booth and a coin.", name: "Bridge Toll", type: "tax", summary: "The token tax: every AI answer costs tokens. Here is roughly what your last question cost, and why that matters." },
    { n: 7, artAlt: "Rooftops under a bank of fog.", name: "The Fog", type: "utility", summary: "Our Substack newsletter. New posts will appear here automatically.", link: "media.html" },
    { n: 8, artAlt: "The island of Alcatraz with its lighthouse.", name: "Alcatraz", type: "jail", summary: "Hallucination lesson: a model that sounds sure and is wrong." },
    { n: 9, artAlt: "A shop with a striped awning.", activity: "prompt", name: "Haight Street", type: "question", group: "question", kind: "Tutorial", minutes: "20 minutes", summary: "Prompting and failure modes: how to ask, and how to tell when the answer is off.", link: "media.html" },
    { n: 10, artAlt: "A domed civic building with columns.", activity: "deck", name: "Town Hall", type: "community", summary: "A concern a student shared, and what we found." },
    { n: 11, artAlt: "A mural wall made of abstract shapes.", activity: "missing", name: "The Mission", type: "question", group: "question", kind: "Essay", minutes: "8 minutes", summary: "Machine learning and bias: who is in the data, and who is missing.", link: "media.html" },
    { n: 12, artAlt: "A cable car on a steep street.", name: "California Cable Car", type: "resource", summary: "Our code on GitHub, open for anyone to read and contribute to.", link: "projects.html" },
    { n: 13, artAlt: "A small cafe table with a cup.", activity: "both", name: "North Beach", type: "question", group: "question", kind: "Interview", minutes: "35 minutes", summary: "Critical essays and conversations, including with people who disagree with us.", link: "media.html" },
    { n: 14, artAlt: "A closed card with a band of fog across it.", name: "Fog Card", type: "chance", summary: "Draw a random challenge, notebook or essay." },
    { n: 15, artAlt: "A ferry terminal clock tower by the water.", name: "The Ferry", type: "utility", summary: "The podcast feed. Each episode will have guests listed and a full transcript.", link: "media.html" },
    { n: 16, artAlt: "A windmill in a park.", name: "Golden Gate Park", type: "park", summary: "A square for open ideas. Pitch a project or an essay; there are no wrong answers." },
    { n: 17, artAlt: "A sailboat on the water.", activity: "nextword", name: "Marina", type: "build", level: "Intermediate", minutes: "60 minutes", know: "Basic Python", tools: "Colab, an API key", cost: "Free tier available", field: "CS and engineering", summary: "Language models basics: send a prompt from code and read what comes back.", link: "learn.html" },
    { n: 18, artAlt: "A closed card with a band of fog across it.", name: "Fog Card", type: "chance", summary: "Draw a random challenge, notebook or essay." },
    { n: 19, artAlt: "Cypress trees beside a low barracks building.", activity: "agent", name: "Presidio", type: "build", level: "Advanced", minutes: "2 hours", know: "Python, calling an API", tools: "Colab, an API key", cost: "Free tier available", field: "CS and engineering", summary: "Agents basics: connect a model to a few tools and see where it breaks.", link: "learn.html" },
    { n: 20, artAlt: "A train seen from the front on its rails.", name: "BART", type: "resource", summary: "Our Discord: ask for help, find a team, argue with us.", link: "get-involved.html" },
    { n: 21, artAlt: "A three-pronged radio tower in fog.", activity: "tests", name: "Sutro Tower", type: "build", level: "Advanced", minutes: "90 minutes", know: "Agents basics", tools: "Colab", cost: "Free", field: "CS and engineering", summary: "Evaluating and testing agents: how do you know it works?", link: "learn.html" },
    { n: 22, artAlt: "Two rounded peaks with a path and a sun.", activity: "brief", name: "Twin Peaks", type: "build", level: "Advanced", minutes: "3 hours", know: "Agents basics", tools: "Colab, GitHub", cost: "Free", field: "CS and engineering", summary: "An agent project walkthrough from idea to demo.", link: "projects.html" },
    { n: 23, artAlt: "A bridge tower with sweeping cables.", activity: "ship", name: "Golden Gate Bridge", type: "build", level: "All levels", minutes: "30 minutes", know: "Nothing", tools: "None", cost: "Free", field: "Any major", summary: "Responsible deployment: the questions to answer before anything ships.", link: "media.html" },
    { n: 24, artAlt: "A calm lake with reeds.", name: "Lake Merced", type: "rest", summary: "Take a breath. Tell us what you thought of the board so far." },
    { n: 25, artAlt: "A hill with a picnic blanket and a palm.", name: "Dolores Park", type: "events", summary: "Next hack night and workshops. Date and room to be announced.", link: "events.html" },
    { n: 26, artAlt: "A domed civic building with columns.", activity: "deck", name: "Town Hall", type: "community", summary: "A concern a student shared, and what we found." },
    { n: 27, artAlt: "A boutique storefront with a big window.", name: "Hayes Valley", type: "people", summary: "The leadership team. Headshots and bios will appear here.", link: "about.html" },
    { n: 28, artAlt: "A light rail car on its track.", name: "Muni Metro", type: "resource", summary: "Club email and social links are coming soon.", link: "get-involved.html" },
    { n: 29, artAlt: "A Victorian house with front steps.", name: "Noe Valley", type: "people", summary: "Members and contributors. Photos appear only with consent.", link: "about.html" },
    { n: 30, artAlt: "A closed card with a band of fog across it.", name: "Fog Card", type: "chance", summary: "Draw a random challenge, notebook or essay." },
    { n: 31, artAlt: "A warehouse with a large door.", name: "SoMa", type: "people", summary: "Sponsors and partners, each with an exact relationship label.", link: "about.html" }
  ],
  // type -> color family; "done" is only offered for these types
  doneTypes: ["learn", "question", "build"],
  fog: [
    { kind: "Challenge", text: "Ask a chatbot a question you already know the answer to. Did it get every detail right?", reason: "Finding its mistakes is the fastest way to learn when to trust it." },
    { kind: "Challenge", text: "Ask the same question twice, with the second one worded very differently. Compare the answers.", reason: "Small changes in wording can change what you get back." },
    { kind: "Notebook", text: "Run the Python notebook at Ocean Avenue.", reason: "It takes 45 minutes and needs no experience.", open: 1 },
    { kind: "Essay", text: "Read the essay at The Mission about who is missing from the data.", reason: "A model can only reflect the examples it was shown.", open: 11 },
    { kind: "Question", text: "Name one task in your own field you would not want an AI to do alone. Why?", reason: "Knowing where you draw the line is the start of using AI on your terms." },
    { kind: "Challenge", text: "Ask a model for a source, then try to find that source yourself.", reason: "Models sometimes invent references that look real." },
    { kind: "Notebook", text: "Try the data basics notebook at Sunset District.", reason: "Most useful AI work begins with understanding a table.", open: 3 },
    { kind: "Question", text: "What is one thing about AI you would like us to investigate?", reason: "Concerns like yours are what our campaign is for. Leave it at Town Hall.", open: 10 },
    { kind: "Detour", text: "The fog rolled in. You are sent to Alcatraz for a short lesson.", reason: "Everyone gets a visit, and it is a good one.", goto: 8 },
    { kind: "Challenge", text: "Explain what an AI agent is to someone who has never heard the term, in two sentences.", reason: "If you can say it plainly, you understand it." },
    { kind: "Shortcut", text: "A cable car takes you to the Golden Gate Park. Bring an idea.", reason: "Pitches are welcome from every major.", goto: 16 },
    { kind: "Essay", text: "Read the interview at North Beach, then decide whether you agree.", reason: "We include voices that push back on us.", open: 13 }
  ],
  // Community deck: scenario cards. Tallies are made-up placeholders so the reveal has something to show.
  scenarios: [
    { id: "c1", text: "A classmate used AI to summarize a reading before class, then joined the discussion.", base: { ok: 14, no: 3, dep: 9 } },
    { id: "c2", text: "A student used AI to fix the grammar in an essay they wrote themselves.", base: { ok: 17, no: 2, dep: 8 } },
    { id: "c3", text: "A professor used AI to draft first-pass feedback on student papers.", base: { ok: 5, no: 12, dep: 11 } },
    { id: "c4", text: "A club made a poster with AI-generated art and did not say so.", base: { ok: 4, no: 13, dep: 10 } },
    { id: "c5", text: "A student asked AI to explain a topic, then wrote the answer in their own words.", base: { ok: 19, no: 1, dep: 6 } },
    { id: "c6", text: "A company offered students a gift card to test its new AI tool.", base: { ok: 7, no: 6, dep: 15 } },
    { id: "c7", text: "A student used an AI detector to accuse a classmate of cheating.", base: { ok: 3, no: 16, dep: 8 } },
    { id: "c8", text: "A professor allowed AI on homework but banned it on exams.", base: { ok: 15, no: 4, dep: 9 } },
    { id: "c9", text: "A student pasted their private journal into a chatbot to get advice.", base: { ok: 6, no: 8, dep: 14 } },
    { id: "c10", text: "A group project used AI to write all the code, and nobody read it.", base: { ok: 2, no: 15, dep: 9 } },
    { id: "c11", text: "A campus office used an AI chatbot to answer financial aid questions.", base: { ok: 8, no: 7, dep: 14 } },
    { id: "c12", text: "A student used AI to translate a reading from their first language.", base: { ok: 20, no: 1, dep: 5 } }
  ],
  concerns: [
    { text: "Placeholder concern: \"If I use AI for my essays, how will I know it is still my own thinking?\"", finding: "Not investigated yet. This is a sample of how a concern and our finding will appear." },
    { text: "Placeholder concern: \"Will employers expect me to know AI tools I have never been taught?\"", finding: "Not investigated yet. This is a sample of how a concern and our finding will appear." }
  ]
};
(window.CCOk = window.CCOk || {})["board-data.js"] = 1;  /* keep last: net.js uses it to see that the whole file arrived */
