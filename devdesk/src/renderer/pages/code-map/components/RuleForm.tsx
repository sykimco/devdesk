import { useState, type FormEvent } from "react";
import { Icon } from "../../../shared/components/ui";
import styles from "../HealthPage.module.css";

type RuleFormProps = {
    onAdd: (from: string, to: string) => Promise<void>;
};

export default function RuleForm({ onAdd }: RuleFormProps) {
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (saving || !from.trim() || !to.trim()) return;

        setError("");
        setSaving(true);

        try {
            await onAdd(from, to);
            setFrom("");
            setTo("");
        } catch (reason) {
            const message =
                reason instanceof Error ? reason.message : "규칙을 저장하지 못했습니다.";
            setError(message.replace(/^Error invoking remote method '[^']+': (Error: )?/, ""));
        } finally {
            setSaving(false);
        }
    }

    return (
        <>
            <form className={styles.ruleForm} onSubmit={handleSubmit}>
                <input
                    className={styles.input}
                    value={from}
                    onChange={(event) => setFrom(event.target.value)}
                    placeholder="controller"
                    aria-label="출발 폴더"
                    disabled={saving}
                />
                <span className={styles.ruleArrow} aria-hidden="true">↛</span>
                <input
                    className={styles.input}
                    value={to}
                    onChange={(event) => setTo(event.target.value)}
                    placeholder="repository"
                    aria-label="참조를 금지할 폴더"
                    disabled={saving}
                />
                <button
                    type="submit"
                    className={styles.iconButton}
                    disabled={saving || !from.trim() || !to.trim()}
                    aria-label="규칙 추가"
                >
                    <Icon name="plus" size={13} />
                </button>
            </form>
            {error && <p className={styles.errorLine} role="alert">{error}</p>}
        </>
    );
}