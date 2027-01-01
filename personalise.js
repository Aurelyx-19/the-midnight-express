/* THE MIDNIGHT EXPRESS • Personalise this file only. Save it as UTF-8.
   Keep the quotes. Write a line break inside a string as \n.
   To rebuild both the folder and the standalone gift, run node build.mjs --gift.
   [RECIPIENT NAME] and [SENDER NAME] inside messages follow the two names below. */
export const gift = {
  recipient: "Anika",
  sender: "Aneek",
  birthdayDate: "21st July",   // Optional day and month, as you want them printed. No date check.
  birthdayAge: "19",    // Optional. Only appears once the envelope is opened.
  title: "THE MIDNIGHT EXPRESS",
  subtitle: "Some journeys are meant for just one person.",
  introduction: "At 11:59 PM, a train drew in. There was one ticket, and it bore your name.",
  ticket: {
    line: "Meridian Night Railway", number: "Nº 1159",
    departure: "11:59 PM", destination: "Undisclosed",
    travelClass: "First Class", carriage: "01",
    journey: "A New Chapter", validity: "One Special Night",
    reverse: "Of all the people in this world, this train was waiting for you."
  },
  openingNote: "Time has a curious way of carrying us forward, even when we forget how far we've come.",
  // Keep three short scraps in reading order. The cut edges provide the puzzle clues.
  fragments: [
    "Every extraordinary story begins with an ordinary day.",
    "Growing up doesn't mean leaving every version of yourself behind.",
    "And somewhere along the way, your story became part of mine."
  ],
  hiddenMessages: [
    "Somebody has drawn a tiny train in the margin. Each page takes it one window farther.",
    "A small paper flower, folded from an old timetable. It fits in a buttonhole."
  ],
  // These optional inscriptions live on the five keepsakes, in carriage order.
  // The mechanism clues are kept separately and remain intact if you edit these.
  keepsakeMessages: [
    "The first page has your name on it.",
    "There are still so many places waiting to be discovered by you.",
    "No two flowers open at quite the same hour.",
    "Some of the most beautiful moments are the ones we barely notice.",
    "If only time could slow down for the moments worth keeping."
  ],
  // An optional personal reference for the quiet discovery in each carriage.
  references: ["", "", "", "", "", ""],
  // Optional. Add pictures to assets first. Example [{ file: "assets/portrait.jpg", caption: "..." }]
  photos: [],
  station: {
    sign: "", // Optional override. Otherwise shows birthdayDate or the fallback below.
    fallback: "A NEW CHAPTER",
    line: "Another beautiful chapter begins."
  },
  greeting: "Happy Birthday, [RECIPIENT NAME].",
  finalLetter: [
    "Dear [RECIPIENT NAME],",
    "I wanted to give you something a little different this year.",
    "Something you could explore, get curious about, occasionally get frustrated with, and hopefully smile at somewhere along the way.",
    "So I made you a little world.",
    "A train, six carriages, a handful of puzzles, and a destination that was always meant for you.",
    "There are so many things I wish for you. Places I hope you get to see, dreams I hope you get to fulfil, and ordinary little moments that I hope make you unexpectedly happy.",
    "I hope you never lose the parts of yourself that make you who you are. And I hope that, as you grow, you discover even more reasons to love the person you're becoming.",
    "There are still so many conversations I want to have with you, things I want to learn about you, and memories I hope we get to make together.",
    "I'm really glad you were born.",
    "And I'm really glad that somewhere along the way, I got to meet you.",
    "Happy Birthday, my love."
  ],
  signature: "With love,\n[SENDER NAME]",
  souvenir: {
    heading: "", // Defaults to the game title.
    edition: "Birthday Special Edition", destination: "A New Chapter",
    status: "Completed", issuedBy: "", // Empty uses sender.
    message: "May every station ahead bring you something worth remembering."
  }
};

// Name substitution is applied once, before a scene or document is rendered.
const personalise = text => text.replace(/\[(RECIPIENT|SENDER) NAME\]/g, (_,role) =>
  role === 'RECIPIENT' ? gift.recipient : gift.sender);
for (const key of ['introduction','openingNote','greeting','signature']) gift[key]=personalise(gift[key]);
for (const key of ['fragments','hiddenMessages','keepsakeMessages','references','finalLetter']) gift[key]=gift[key].map(personalise);
gift.ticket.reverse=personalise(gift.ticket.reverse);
gift.souvenir.message=personalise(gift.souvenir.message);
