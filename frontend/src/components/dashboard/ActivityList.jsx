export default function ActivityList({ events = [] }) {
  return (
    <div className="space-y-3">
      {events.map((event) => (
        <div className="flex justify-between border-b border-stone-100 pb-3 text-sm" key={event.id}>
          <span>{event.eventName}</span>
          <span className="text-stone-500">{new Date(event.createdAt).toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}
