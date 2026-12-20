import { useState } from "react";
import styles from "./MonthSection.module.css";
import { Card, EmptyState, SectionHeader } from "../../../shared/components/ui";
import { formatDuration } from "../utils/formatDuration";
import type { ProjectTotal } from "../utils/monthStats";

type DailyTotal = { workDate: string; totalSeconds: number };

type MonthSectionProps = {
    daily: DailyTotal[];
    byProject: ProjectTotal[];
    perDayProjects: Map<string, ProjectTotal[]>;
    activeDays: number;
    monthDays: number;
    monthSeconds: number;
};

export default function MonthSection({
    daily,
    byProject,
    perDayProjects,
    activeDays,
    monthDays,
    monthSeconds,
}: MonthSectionProps) {
    const [hovered, setHovered] = useState<string | null>(null);
    const maxDaily = Math.max(1, ...daily.map((day) => day.totalSeconds));
    const maxProject = Math.max(1, ...byProject.map((item) => item.totalSeconds));
    const hoveredDay = daily.find((day) => day.workDate === hovered);

    return (
        <section>
            <SectionHeader title="This month" />
            <Card className={styles.card}>
                <div className={styles.stats}>
                    <div>
                        <p className={styles.statLabel}>Active days</p>
                        <p className={styles.statValue}>
                            {activeDays}
                            <span className={styles.statSub}> / {monthDays}</span>
                        </p>
                    </div>
                    <div>
                        <p className={styles.statLabel}>Tracked</p>
                        <p className={styles.statValue}>{formatDuration(monthSeconds)}</p>
                    </div>
                </div>

                <div className={styles.bars}>
                    {daily.map((day) => (
                        <button
                            key={day.workDate}
                            type="button"
                            aria-label={`${day.workDate} ${formatDuration(day.totalSeconds)}`}
                            className={day.totalSeconds > 0 ? styles.bar : styles.barEmpty}
                            style={{
                                height: `${Math.max(8, (day.totalSeconds / maxDaily) * 100)}%`,
                            }}
                            onMouseEnter={() => setHovered(day.workDate)}
                            onMouseLeave={() => setHovered(null)}
                            onFocus={() => setHovered(day.workDate)}
                            onBlur={() => setHovered(null)}
                        />
                    ))}
                </div>

                {hoveredDay ? (
                    <div className={styles.tooltip}>
                        <span className={styles.tooltipDate}>
                            {hoveredDay.workDate} / {formatDuration(hoveredDay.totalSeconds)}
                        </span>
                        {(perDayProjects.get(hoveredDay.workDate) ?? []).map((item) => (
                            <span key={item.projectId} className={styles.tooltipRow}>
                                {item.projectName} {formatDuration(item.totalSeconds)}
                            </span>
                        ))}
                    </div>
                ) : (
                    <p className={styles.caption}>
                        최근 4주 일별 합계 / 막대에 올리면 그날 프로젝트별 분해
                    </p>
                )}

                <div className={styles.projectList}>
                    {byProject.length === 0 ? (
                        <EmptyState message="기록된 작업 시간이 없습니다" />
                    ) : (
                        byProject.map((item) => (
                            <div key={item.projectId} className={styles.projectRow}>
                                <span className={styles.projectName}>{item.projectName}</span>
                                <div className={styles.projectTrack}>
                                    <div
                                        className={styles.projectFill}
                                        style={{
                                            width: `${(item.totalSeconds / maxProject) * 100}%`,
                                        }}
                                    />
                                </div>
                                <span className={styles.projectValue}>
                                    {formatDuration(item.totalSeconds)}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </Card>
        </section>
    );
}