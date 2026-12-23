import type {
  DailyWorkTime,
  TimeTrackerSnapshot,
} from "../../shared/types/timeTracker";

import { getLocalDateKey } from "./timeTracker";

// DB 기록 + 현재 실행 중인 오늘 기록
export function mergeDailyTimes(
    savedDays: DailyWorkTime[],
    snapshot: TimeTrackerSnapshot | null,
    today: string,
    ): DailyWorkTime[] {
    const savedToday =
        savedDays.find((day) => day.workDate === today)
        ?.totalSeconds ?? 0;

    // snapshot은 DB 저장분을 이미 포함한 오늘의 총시간
    const todaySeconds =
        snapshot?.workDate === today
        ? snapshot.totalSeconds
        : savedToday;

    const result = savedDays.filter(
        (day) => day.workDate !== today,
    );

    if (todaySeconds > 0) {
        result.push({
        workDate: today,
        totalSeconds: todaySeconds,
        });
    }

    return result;
    }

    // 주간·월간·누적·작업일 평균 계산
    export function calculateTimeStats(
    days: DailyWorkTime[],
    now = new Date(),
    ) {
    // 월요일을 이번 주 시작으로 계산
    const monday = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - ((now.getDay() + 6) % 7),
    );

    const nextMonday = new Date(
        monday.getFullYear(),
        monday.getMonth(),
        monday.getDate() + 7,
    );

    // 이번 달 1일과 다음 달 1일
    const monthStart = new Date(
        now.getFullYear(),
        now.getMonth(),
        1,
    );

    const nextMonth = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        1,
    );

    const weekStartKey = getLocalDateKey(monday.getTime());
    const weekEndKey = getLocalDateKey(nextMonday.getTime());
    const monthStartKey = getLocalDateKey(monthStart.getTime());
    const monthEndKey = getLocalDateKey(nextMonth.getTime());

    let weekSeconds = 0;
    let monthSeconds = 0;
    let totalSeconds = 0;
    let workedDays = 0;

    for (const day of days) {
        if (day.totalSeconds <= 0) continue;

        // 프로젝트 전체 누적
        totalSeconds += day.totalSeconds;
        workedDays += 1;

        // 이번 주
        if (
        day.workDate >= weekStartKey &&
        day.workDate < weekEndKey
        ) {
        weekSeconds += day.totalSeconds;
        }

        // 이번 달
        if (
        day.workDate >= monthStartKey &&
        day.workDate < monthEndKey
        ) {
        monthSeconds += day.totalSeconds;
        }
    }

    const averageSeconds =
        workedDays > 0
        ? Math.round(totalSeconds / workedDays)
        : 0;

    return {
        weekSeconds,
        monthSeconds,
        totalSeconds,
        averageSeconds,
        workedDays,
    };
    }
