import { useEffect, useState, type FormEvent } from "react";
import type { ProjectNote } from "../../../main/database/noteRepository";
import { EmptyState, Icon } from "../../shared/components/ui";
import { LoadingState } from "../../shared/components/Spinner/Spinner";
import styles from "./NotesPage.module.css";

type Draft = { id: string | null; title: string; body: string };

function noteDate(value: string): string {
  const date = new Date(value);
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return "오늘";
  today.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "어제";
  return date.toLocaleDateString("ko-KR");
}

export default function NotesPage({ projectId }: { projectId: string }) {
  const [notes, setNotes] = useState<ProjectNote[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string> | null>(null);

  useEffect(() => {
    let active = true;
    void window.devdesk.notes.list(projectId).then(
      (items) => {
        if (active) setNotes(items);
      },
      () => {
        if (active) setError("노트를 불러오지 못했습니다.");
      },
    ).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [projectId]);

  function openDraft(next: Draft | null) {
    setError("");
    setDraft(next);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft?.body.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const saved = await window.devdesk.notes.save(projectId, draft.id, draft.title, draft.body);
      setNotes((items) => [saved, ...items.filter((item) => item.id !== saved.id)]);
      setDraft(null);
    } catch {
      setError("노트를 저장하지 못했습니다.");
    } finally {
      setBusy(false);
    }
  }

  function toggleSelection(id: string) {
    setSelectedIds((current) => {
      if (!current) return current;
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  async function remove(ids: string[], message: string) {
    if (busy || ids.length === 0 || !window.confirm(message)) return;
    setBusy(true);
    setError("");
    try {
      await window.devdesk.notes.delete(projectId, ids);
      const removed = new Set(ids);
      setNotes((items) => items.filter((item) => !removed.has(item.id)));
      setDraft(null);
      setSelectedIds(null);
    } catch {
      setError("노트를 삭제하지 못했습니다.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.page} aria-label="Notes">
      {draft ? (
        <form onSubmit={save} className={styles.editor}>
          <div className={styles.header}>
            <button type="button" className={styles.button} disabled={busy} onClick={() => openDraft(null)}>
              ← Notes
            </button>
            <div className={styles.actions}>
              {draft.id && (
                <button type="button" className={styles.deleteButton} disabled={busy}
                  onClick={() => { if (draft.id) void remove([draft.id], "이 노트를 삭제할까요?"); }}>
                  삭제
                </button>
              )}
              <button type="button" className={styles.button} disabled={busy} onClick={() => openDraft(null)}>취소</button>
              <button type="submit" className={styles.primary} disabled={busy || !draft.body.trim()}>저장</button>
            </div>
          </div>
          <label className={styles.field}>
            제목 (선택)
            <input value={draft.title} disabled={busy} placeholder="제목"
              onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
          </label>
          <textarea aria-label="노트 내용" value={draft.body} disabled={busy} placeholder="메모를 작성하세요."
            onChange={(event) => setDraft({ ...draft, body: event.target.value })} />
        </form>
      ) : (
        <>
          <div className={styles.header}>
            <h2>Notes</h2>
            <div className={styles.actions}>
              {selectedIds ? (
                <>
                  <span className={styles.selectionCount} role="status">{selectedIds.size}개 선택</span>
                  <button type="button" className={styles.button} disabled={busy}
                    onClick={() => { setSelectedIds(null); setError(""); }}>취소</button>
                  <button type="button" className={styles.deleteButton} disabled={busy || selectedIds.size === 0}
                    onClick={() => void remove([...selectedIds], `선택한 노트 ${selectedIds.size}개를 삭제할까요?`)}>
                    삭제
                  </button>
                </>
              ) : (
                <>
                  {notes.length > 0 && (
                    <button type="button" className={styles.button}
                      onClick={() => setSelectedIds(new Set())}>선택</button>
                  )}
                  <button type="button" className={styles.primary} disabled={loading || Boolean(error)}
                    onClick={() => openDraft({ id: null, title: "", body: "" })}>
                    <Icon name="plus" size={13} /> 새 노트
                  </button>
                </>
              )}
            </div>
          </div>
          {loading && <LoadingState message="노트를 불러오는 중이에요" />}
          {!loading && !error && notes.length === 0 && <EmptyState message="아직 작성한 노트가 없어요." />}
          {notes.length > 0 && (
            <ul className={styles.list}>
              {notes.map((note) => {
                const [firstLine, ...remainingLines] = note.body.trim().split(/\r?\n/);
                const details = (
                  <>
                    <span className={styles.noteText}>
                      <strong>{note.title || firstLine}</strong>
                      <span>{note.title ? firstLine : remainingLines.find((line) => line.trim())}</span>
                    </span>
                    <time dateTime={note.updatedAt}>{noteDate(note.updatedAt)}</time>
                  </>
                );
                return (
                  <li key={note.id}>
                    {selectedIds ? (
                      <label className={styles.row}>
                        <input type="checkbox" className={styles.checkbox}
                          aria-label={`${note.title || firstLine} 선택`}
                          checked={selectedIds.has(note.id)} disabled={busy}
                          onChange={() => toggleSelection(note.id)} />
                        {details}
                      </label>
                    ) : (
                      <button type="button" className={styles.row} onClick={() => openDraft(note)}>
                        {details}
                        <Icon name="chevronRight" size={13} />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
      {error && <p className={styles.error} role="alert">{error}</p>}
    </section>
  );
}
