// One quote a day, the same for everyone on that day.
const QUOTES: [string, string][] = [
  ["The only bad workout is the one that didn't happen.", "Unknown"],
  ["Strength does not come from the body. It comes from the will.", "Mahatma Gandhi"],
  ["Take care of your body. It's the only place you have to live.", "Jim Rohn"],
  ["Small steps every day add up to big results.", "Unknown"],
  ["Motivation gets you started. Habit keeps you going.", "Jim Ryun"],
  ["Discipline is choosing between what you want now and what you want most.", "Abraham Lincoln"],
  ["You don't have to be extreme, just consistent.", "Unknown"],
  ["Sweat is just fat crying.", "Unknown"],
  ["The body achieves what the mind believes.", "Napoleon Hill"],
  ["A one-hour workout is 4% of your day. No excuses.", "Unknown"],
  ["Progress, not perfection.", "Unknown"],
  ["Fall seven times, stand up eight.", "Japanese proverb"],
  ["Don't count the days, make the days count.", "Muhammad Ali"],
  ["Health is the greatest gift, contentment the greatest wealth.", "Gautama Buddha"],
  ["What seems impossible today will one day become your warm-up.", "Unknown"],
  ["Push yourself, because no one else is going to do it for you.", "Unknown"],
  ["Success starts with self-discipline.", "Unknown"],
  ["Your only limit is you.", "Unknown"],
  ["Energy and persistence conquer all things.", "Benjamin Franklin"],
  ["It never gets easier. You just get stronger.", "Unknown"],
  ["Arise, awake, and stop not till the goal is reached.", "Swami Vivekananda"],
  ["Good things come to those who sweat.", "Unknown"],
  ["The pain you feel today will be the strength you feel tomorrow.", "Unknown"],
  ["Make yourself proud.", "Unknown"],
  ["Rest if you must, but don't quit.", "Unknown"],
  ["A healthy outside starts from the inside.", "Robert Urich"],
  ["Believe you can and you're halfway there.", "Theodore Roosevelt"],
  ["Every rep counts.", "Unknown"],
  ["Wake up with determination. Go to bed with satisfaction.", "Unknown"],
  ["Results happen over time, not overnight.", "Unknown"],
];

export function quoteOfTheDay(dayISO: string): { text: string; by: string } {
  const dayNumber = Math.floor(Date.parse(`${dayISO}T00:00:00Z`) / 86_400_000);
  const [text, by] = QUOTES[dayNumber % QUOTES.length];
  return { text, by };
}
