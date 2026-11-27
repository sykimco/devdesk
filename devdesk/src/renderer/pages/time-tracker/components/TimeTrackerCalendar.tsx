import { useState } from "react";
import { getLocalDateKey } from "../../../features/time-tracker/timeTracker";
import type { Session } from "../../../shared/types/models";
import styles from "../TimeTrackerPage.module.css";

type Props = {
  sessions: Session[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
};

function TimeTrackerCalendar({ sessions, selectedDate, onSelectDate }: Props) {
  const [month, setMonth] = useState(() => new Date());
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = Array.from({ length: firstDay + daysInMonth }, (_, index) =>
    index < firstDay ? null : index - firstDay + 1,
  );
  const selectedSessions = sessions.filter((session) =>
    session.startedAt.startsWith(selectedDate),
  );
  const selectedDay = Number(selectedDate.slice(8, 10));
  const isSelectedMonth = selectedDate.startsWith(
    `${year}-${String(monthIndex + 1).padStart(2, "0")}`,
  );

  const changeMonth = (offset: number) => {
    const nextMonth = new Date(year, monthIndex + offset, 1);
    setMonth(nextMonth);
    onSelectDate(getLocalDateKey(nextMonth.getTime()));
  };

  return (
    <section className={styles.panel}>
      <header className={styles.panelHeader}>
        <h2>
          <img
            className={styles.blueIcon}
            src="/icons/time-tracker/calendar.svg"
            alt=""
          />
          캘린더
        </h2>
        <div className={styles.calendarControls}>
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="이전 달"
          >
            ‹
          </button>
          <span>
            {year}년 {monthIndex + 1}월
          </span>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="다음 달"
          >
            ›
          </button>
          <button
            type="button"
            className={styles.todayButton}
            onClick={() => {
              const today = new Date();
              setMonth(today);
              onSelectDate(getLocalDateKey(today.getTime()));
            }}
          >
            오늘
          </button>
        </div>
      </header>
      <div className={styles.calendarGrid}>
        {["일", "월", "화", "수", "목", "금", "토"].map((day) => (
          <span className={styles.weekday} key={day}>
            {day}
          </span>
        ))}
        {cells.map((day, index) =>
          day === null ? (
            <span key={`blank-${index}`} />
          ) : (
            <button
              type="button"
              key={day}
              onClick={() =>
                onSelectDate(
                  getLocalDateKey(new Date(year, monthIndex, day).getTime()),
                )
              }
              className={
                isSelectedMonth && day === selectedDay
                  ? styles.selectedDay
                  : undefined
              }
              aria-label={`${year}년 ${monthIndex + 1}월 ${day}일`}
            >
              {day}
              {sessions.some((session) =>
                session.startedAt.startsWith(
                  getLocalDateKey(new Date(year, monthIndex, day).getTime()),
                ),
              ) && <i />}
            </button>
          ),
        )}
      </div>
      <div className={styles.calendarDetail}>
        <strong>
          {monthIndex + 1}월 {isSelectedMonth ? selectedDay : 1}일
        </strong>
        <p>{selectedSessions.length}개의 작업 기록이 있습니다.</p>
      </div>
    </section>
  );
}

export default TimeTrackerCalendar;
