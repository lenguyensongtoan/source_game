import agenda from '../src/data/agenda.json';

export default function Agenda({ onOpenRules }: { onOpenRules: () => void }) {
  return (
    <section className="stage-content agenda">
      <div className="eyebrow">18:00 – 22:00</div>
      <h1>Lịch trình đêm tiệc</h1>
      <ol
        className="agenda-list"
        style={{ gridTemplateRows: `repeat(${Math.ceil(agenda.length / 2)}, auto)` }}
      >
        {agenda.map(({ start, title, action, note }) => (
          <li key={start}>
            <time dateTime={start}>{start}</time>
            <div>
              {action === 'games' ? (
                <button aria-haspopup="dialog" onClick={onOpenRules} title="Mở luật chơi">
                  {title} <span aria-hidden="true">↗</span>
                </button>
              ) : title}
              {note && <small>{note}</small>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
