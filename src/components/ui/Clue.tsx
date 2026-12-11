/** A clue note on the detective board. */
export function Clue({ text, from }: { text: string; from: string }) {
  return <div className="clue">“{text}”<small>{from}</small></div>;
}
