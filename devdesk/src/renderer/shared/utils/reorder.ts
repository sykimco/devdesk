/** 배열에서 from 위치의 항목을 to 위치로 옮긴 새 배열을 돌려준다. 원본은 바꾸지 않는다. */
export function reorder<T>(list: T[], from: number, to: number): T[] {
  if (
    from === to ||
    from < 0 ||
    to < 0 ||
    from >= list.length ||
    to >= list.length
  ) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}
