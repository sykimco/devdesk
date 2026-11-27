import { useState } from "react";
import { getLocalDateKey } from "../../../features/time-tracker/timeTracker";
import type { DailyWorkTime } from "../../../shared/types/timeTracker";
import styles from "../TimeTrackerPage.module.css";

type Props = {
  days: DailyWorkTime[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
};

function TimeTrackerCalendar({ days, selectedDate, onSelectDate }: Props) {
  const [month, setMonth] = useState(() => new Date());
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = Array.from({ length: firstDay + daysInMonth }, (_, index) =>
    index < firstDay ? null : index - firstDay + 1,
  );
  const selectedSeconds =
    days.find((day) => day.workDate === selectedDate)?.totalSeconds ?? 0;
  const changeMonth = (offset: number) => {
    const next = new Date(year, monthIndex + offset, 1);
    setMonth(next);
    onSelectDate(getLocalDateKey(next.getTime()));
  };

  return (
    <section className={styles.panel}>
      <header className={styles.panelHeader}>
        <h2>
          <img src="/icons/time-tracker/calendar.svg" alt="" />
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
            (() => {
              const dateKey = getLocalDateKey(
                new Date(year, monthIndex, day).getTime(),
              );
              return (
                <button
                  type="button"
                  key={dateKey}
                  onClick={() => onSelectDate(dateKey)}
                  className={
                    dateKey === selectedDate ? styles.selectedDay : undefined
                  }
                  aria-label={`${year}년 ${monthIndex + 1}월 ${day}일`}
                >
                  {day}
                  {days.some((entry) => entry.workDate === dateKey) && <i />}
                </button>
              );
            })()
          ),
        )}
      </div>
      <div className={styles.calendarDetail}>
        <strong>
          {Number(selectedDate.slice(5, 7))}월{" "}
          {Number(selectedDate.slice(8, 10))}일
        </strong>
        <p>
          {selectedSeconds > 0
            ? `${Math.floor(selectedSeconds / 3600)}시간 ${Math.floor((selectedSeconds % 3600) / 60)}분 작업했습니다.`
            : "기록된 작업 시간이 없습니다."}
        </p>
      </div>
    </section>
  );
}

export default TimeTrackerCalendar;
