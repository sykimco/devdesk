import { useState } from "react";
import type { Session } from "../../../shared/types/models";
import styles from "../SessionsPage.module.css";

type Props = { sessions: Session[] };

function SessionCalendar({ sessions }: Props) {
  const [month, setMonth] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(() => new Date().getDate());
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = Array.from({ length: firstDay + daysInMonth }, (_, index) =>
    index < firstDay ? null : index - firstDay + 1,
  );
  const selectedDate = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(selectedDay).padStart(2, "0")}`;
  const selectedSessions = sessions.filter((session) =>
    session.startedAt.startsWith(selectedDate),
  );

  const changeMonth = (offset: number) => {
    setMonth(new Date(year, monthIndex + offset, 1));
    setSelectedDay(1);
  };

  return (
    <section className={styles.panel}>
      <header className={styles.panelHeader}>
        <h2>
          <img
            className={styles.blueIcon}
            src="/icons/sessions/calendar.svg"
            alt=""
          />{" "}
          캘린더
        </h2>
        <div className={styles.calendarControls}>
          <button onClick={() => changeMonth(-1)} aria-label="이전 달">
            ‹
          </button>
          <span>
            {year}년 {monthIndex + 1}월
          </span>
          <button onClick={() => changeMonth(1)} aria-label="다음 달">
            ›
          </button>
          <button
            className={styles.todayButton}
            onClick={() => {
              setMonth(new Date());
              setSelectedDay(new Date().getDate());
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
              key={day}
              onClick={() => setSelectedDay(day)}
              className={day === selectedDay ? styles.selectedDay : undefined}
            >
              {day}
              {sessions.some((session) =>
                session.startedAt.startsWith(
                  `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
                ),
              ) && <i />}
            </button>
          ),
        )}
      </div>
      <div className={styles.calendarDetail}>
        <div className={styles.calendarDetailTitle}>
          <strong>
            {monthIndex + 1}월 {selectedDay}일
          </strong>
          <span>{selectedSessions.length}개 세션</span>
        </div>
        {selectedSessions.length ? (
          selectedSessions.map((session) => (
            <div className={styles.calendarSession} key={session.id}>
              <i />
              <span>{session.summary}</span>
              <b>{session.duration}</b>
            </div>
          ))
        ) : (
          <p>이 날짜에 기록된 세션이 없습니다.</p>
        )}
      </div>
    </section>
  );
}

export default SessionCalendar;
