import { useCallback, useState } from "react";
import { reorder } from "../utils/reorder";

type DragSortResult<T> = {
  /** 드래그 중이면 미리 옮겨본 배열, 아니면 원본 */
  preview: T[];
  draggingIndex: number | null;
  overIndex: number | null;
  /** 각 행에 그대로 펼쳐 넣는다 */
  rowProps: (index: number) => {
    draggable: boolean;
    onDragStart: (event: React.DragEvent) => void;
    onDragOver: (event: React.DragEvent) => void;
    onDragEnd: () => void;
    onDrop: (event: React.DragEvent) => void;
  };
};

/**
 * HTML5 드래그로 목록 순서를 바꾼다. 외부 라이브러리를 쓰지 않는다.
 * 드롭이 끝나면 바뀐 배열로 onCommit 을 부른다. 순서가 그대로면 부르지 않는다.
 */
export function useDragSort<T>(
  items: T[],
  onCommit: (next: T[]) => void,
): DragSortResult<T> {
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const preview =
    draggingIndex !== null && overIndex !== null
      ? reorder(items, draggingIndex, overIndex)
      : items;

  const rowProps = useCallback(
    (index: number) => ({
      draggable: true,
      onDragStart: (event: React.DragEvent) => {
        event.dataTransfer.effectAllowed = "move";
        // Firefox 는 데이터가 없으면 드래그를 시작하지 않는다.
        event.dataTransfer.setData("text/plain", String(index));
        setDraggingIndex(index);
        setOverIndex(index);
      },
      onDragOver: (event: React.DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        setOverIndex(index);
      },
      onDragEnd: () => {
        setDraggingIndex(null);
        setOverIndex(null);
      },
      onDrop: (event: React.DragEvent) => {
        event.preventDefault();
        if (draggingIndex === null || draggingIndex === index) return;
        onCommit(reorder(items, draggingIndex, index));
        setDraggingIndex(null);
        setOverIndex(null);
      },
    }),
    [draggingIndex, items, onCommit],
  );

  return { preview, draggingIndex, overIndex, rowProps };
}
