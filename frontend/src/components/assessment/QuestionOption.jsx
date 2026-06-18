export default function QuestionOption({ label, text, selected, onSelect }) {
  return (
    <label className={`flex cursor-pointer items-center gap-3 rounded-md border p-3 ${selected ? "border-mint bg-emerald-50" : "border-stone-200 bg-white"}`}>
      <input type="radio" name="answer" value={label} checked={selected} onChange={onSelect} />
      <span>{text}</span>
    </label>
  );
}
