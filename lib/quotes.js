const QUOTES = [
  { text: "Success is the sum of small efforts repeated.", author: "R. Collier" },
  { text: "The best time to start was yesterday. The next best is now.", author: "Unknown" },
  { text: "Dream big. Start small. Act now.", author: "Robin Sharma" },
  { text: "It always seems impossible until it’s done.", author: "Nelson Mandela" },
  { text: "Discipline equals freedom.", author: "Jocko Willink" },
];

export function randomQuote() {
  const i = Math.floor(Math.random() * QUOTES.length);
  return QUOTES[i];
}
