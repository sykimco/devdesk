import { useEffect, useState } from "react";
import styles from "./Spinner.module.css";

/** 이보다 빨리 끝나는 요청은 스피너를 보여주지 않는다. 로컬 앱은 대부분 금방 끝나서 깜빡이면 거슬린다. */
export const SPINNER_DELAY_MS = 300;

type SpinnerSize = "sm" | "md" | "lg";

/** delay 가 지나면 true. 0.3초 안에 끝나는 대기에서는 아무것도 보이지 않게 한다. */
function useDelayed(delay: number) {
  const [shown, setShown] = useState(delay <= 0);
  useEffect(() => {
    if (delay <= 0) return;
    const timer = window.setTimeout(() => setShown(true), delay);
    return () => window.clearTimeout(timer);
  }, [delay]);
  return shown;
}

/**
 * 돌아가는 고리. 혼자 두지 않고 무엇을 기다리는지 글자와 같이 쓴다.
 * 늦게 나타나도 자리는 처음부터 차지해서, 버튼 너비나 줄 높이가 흔들리지 않는다.
 */
export function Spinner({
  size = "md",
  delay = SPINNER_DELAY_MS,
}: {
  size?: SpinnerSize;
  delay?: number;
}) {
  const shown = useDelayed(delay);
  return (
    <span
      className={`${styles.spinner} ${styles[size]} ${shown ? "" : styles.hidden}`}
      aria-hidden="true"
    />
  );
}

/** 글자 옆 작은 스피너. 폴더 분석, 목록 불러오기처럼 한 줄로 알리는 곳. */
export function InlineLoading({ message }: { message: string }) {
  const shown = useDelayed(SPINNER_DELAY_MS);
  if (!shown) return null;
  return (
    <p className={styles.inline} role="status" aria-label="불러오는 중">
      <Spinner size="sm" delay={0} />
      <span>{message}</span>
    </p>
  );
}

/** 영역 가운데 큰 스피너. 탭을 처음 열 때나 분석처럼 화면 전체가 기다릴 때. */
export function LoadingState({ message, hint }: { message: string; hint?: string }) {
  const shown = useDelayed(SPINNER_DELAY_MS);
  if (!shown) return null;
  return (
    <div className={styles.state} role="status" aria-label="불러오는 중">
      <Spinner size="lg" delay={0} />
      <p className={styles.stateMessage}>{message}</p>
      {hint && <p className={styles.stateHint}>{hint}</p>}
    </div>
  );
}

export default Spinner;
