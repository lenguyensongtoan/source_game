import React from 'react';

/**
 * Agenda component displays the schedule for the Year End Party. Each item
 * contains a time range and a description of the activity. Typed via
 * `ScheduleItem` to enable type safety in TypeScript.
 */
interface ScheduleItem {
  time: string;
  activity: string;
}

const schedule1: ScheduleItem[] = [
  { time: '11:00 – 11:15', activity: 'Đón khách' },
  { time: '11:15 – 11:30', activity: 'Ổn định chỗ ngồi, chuẩn bị mở màn' },
  { time: '11:30 – 11:35', activity: 'MC chào mở đầu' },
  { time: '11:35 – 11:45', activity: 'Video tổng kết 1 năm qua của công ty' },
  { time: '11:45 – 11:50', activity: 'Giám đốc phát biểu' },
  { time: '11:50 – 11:55', activity: 'Nâng ly chúc mừng' },
  { time: '11:55 – 12:00', activity: 'Chụp ảnh kỷ niệm' },
  { time: '12:00 – 13:00', activity: 'Mini game: Lucky draw' },
  { time: '13:00 – 14:30', activity: 'Lễ hội bia' },
];

const schedule2: ScheduleItem[] = [
  { time: '14:30 – 17:00', activity: 'Dân ca và nhạc cổ truyền' },
];

const schedule3: ScheduleItem[] = [
  { time: '17:00 – 23:50', activity: 'Chill cùng OQ' },
];

const schedules = [
  {
    id: 'schedule-1',
    title: 'Chương trình 1',
    location: '15-17 Bình Minh 2, Hoà Cường, Đà Nẵng',
    items: schedule1
  },
  {
    id: 'schedule-2',
    title: 'Chương trình 2 (*)',
    location: '179 Xô Viết Nghệ Tĩnh, Khuê Trung, Cẩm Lệ, Đà Nẵng 550000, Việt Nam',
    note: '(*) Công ty chi trả toàn bộ chi phí cho member',
    items: schedule2
  },
  {
    id: 'schedule-3',
    title: 'Chương trình 3',
    location: '18-20 Bạch Đằng, Thạch Thang, Hải Châu, Đà Nẵng 550000, Việt Nam',
    items: schedule3
  }
];

const Agenda: React.FC = () => {
  return (
    <section id="agenda" className="section">
      <h2>Chương trình cụ thể</h2>
      {schedules.map((schedule) => (
        <div key={schedule.id} className="agenda-block">
          <h3>{schedule.title}</h3>
          <p className="agenda-note">Địa điểm: {schedule.location}</p>
          {schedule.note && (
            <p className="agenda-note-2">{schedule.note}</p>
          )}
          <table className="agenda-table">
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Nội dung</th>
              </tr>
            </thead>
            <tbody>
              {schedule.items.map((item, idx) => (
                <tr key={`${schedule.id}-${idx}`}>
                  <td>{item.time}</td>
                  <td>{item.activity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </section>
  );
};

export default Agenda;
