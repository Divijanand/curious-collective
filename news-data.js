/* The AI news panel is built from this list, newest first. It is updated by hand.
   Before adding an item: open the source yourself, write only what it says, and link it.
   date: YYYY-MM-DD, the day it happened. Set "checked" to the day you last checked the sources.
   Leave out rumours, claims about a person's private life or background, and guesses about motives. */
window.NEWS = {
  checked: "2026-11-28",
  items: [
    {
      date: "2026-11-20",
      title: "A Riemann Hypothesis proof, made with Claude, is reported",
      text: "Levent Alpöge, a mathematician who works at Anthropic, said they proved it working with Claude. Scientific American reports that independent researchers later verified the computer-checked version.",
      sources: [{ name: "Scientific American", url: "https://www.scientificamerican.com/article/anthropic-mathematician-claims-to-prove-riemann-hypothesis-most-famous-problem-in-all-of-math/" }]
    },
    {
      date: "2026-11-19",
      title: "Anthropic starts trading on the stock market",
      text: "Shares were priced at $83, opened at $111.50 and closed the first day at $97.17, up 17% on the offer price. The company raised $81.3 billion.",
      sources: [{ name: "CBS News", url: "https://www.cbsnews.com/news/anthropic-ipo-nasdaq-debut-claude-ai/" }]
    },
    {
      date: "2026-11-17",
      title: "Nvidia reports revenue up 103% in a year",
      text: "Quarterly revenue was $115.8 billion. Nvidia also said about $227.3 billion remained approved for buying back its own shares, after its board added $150 billion in September.",
      sources: [{ name: "Nvidia's filing with the SEC", url: "https://www.sec.gov/Archives/edgar/data/0001045810/000104581026000088/q3fy27pr.htm" }]
    }
  ]
};
