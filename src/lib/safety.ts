// Gridline Safety: flags cuss words in comments, chats and captions.
// Catches common tricks like "sh1t" or "f u c k". A real app would add a server-side
// moderation service and human review on top of this.

const LONG = ['fuck', 'shit', 'bitch', 'asshole', 'bastard', 'pussy', 'cunt', 'whore', 'slut', 'fag', 'nigg', 'retard', 'motherf'];
const SHORT = ['ass', 'hell', 'damn', 'crap', 'piss', 'dick', 'wtf', 'stfu'];

const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[0]/g, 'o')
    .replace(/[@4]/g, 'a')
    .replace(/[1!|]/g, 'i')
    .replace(/3/g, 'e')
    .replace(/[5$]/g, 's')
    .replace(/7/g, 't')
    .replace(/(.)\1{2,}/g, '$1$1');

export const isFlagged = (text: string): boolean => {
  const n = normalize(text);
  const squashed = n.replace(/[^a-z]/g, '');
  const words = n.split(/[^a-z]+/);
  if (LONG.some((w) => squashed.includes(w))) return true;
  return SHORT.some((w) => words.some((x) => x === w || x === `${w}s` || x === `${w}ed`));
};
