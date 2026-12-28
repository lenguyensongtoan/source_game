import agenda from '../src/data/agenda.json';

export default function Agenda() {
  return (
    <section className="stage-content agenda">
      <div className="eyebrow">18:00 – 22:00</div>
      <h1>Lịch trình đêm tiệc</h1>
      <ol
        className="agenda-list"
        style={{ gridTemplateRows: `repeat(${Math.ceil(agenda.length / 2)}, auto)` }}
      >
        {agenda.map(({ start, title, href }) => (
          <li key={start}>
            <time dateTime={start}>{start}</time>
            {href ? (
              <a href={href} target="_blank" rel="noopener noreferrer" title="Mở game Hát tiếp nào! trong tab mới">
                {title} <span aria-hidden="true">↗</span>
              </a>
            ) : <span>{title}</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}
