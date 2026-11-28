const buttonTag = /{{\[\[([A-Z]{4,8})\]\]}}/;
const archivedTag = "{{[[ARCHIVED]]}}";

const archivedIndex = (value: string): number => {
  const first = buttonTag.exec(value);
  return first?.[1] === "ARCHIVED" ? first.index : -1;
};

export const isArchivedText = (value: string): boolean =>
  archivedIndex(value) !== -1;

export const toggleArchived = (value: string): string => {
  const index = archivedIndex(value);
  if (index !== -1) {
    const end = index + archivedTag.length;
    return (
      value.slice(0, index) + value.slice(end + (value[end] === " " ? 1 : 0))
    );
  }
  const first = buttonTag.exec(value);
  if (first && (first[1] === "TODO" || first[1] === "DONE")) {
    return (
      value.slice(0, first.index) +
      archivedTag +
      value.slice(first.index + first[0].length)
    );
  }
  return `${archivedTag} ${value}`;
};

/** Carry the original direction across a partial save for the same selection. */
export const createBulkArchive = (
  read: (uid: string) => string,
  write: (uid: string, value: string) => Promise<unknown>,
) => {
  let retry: { key: string; archive: boolean; remaining: string[] } | undefined;
  let saving = false;
  return async (selection: string[]): Promise<number> => {
    if (saving) return 0;
    saving = true;
    try {
      const uids = [...new Set(selection)].sort();
      const key = JSON.stringify(uids);
      if (!retry || retry.key !== key) {
        retry = {
          key,
          archive: !uids.every((uid) => isArchivedText(read(uid))),
          remaining: uids,
        };
      }
      const { archive, remaining } = retry;
      const failed = await Promise.all(
        remaining.map(async (uid) => {
          try {
            const value = read(uid);
            if (isArchivedText(value) !== archive)
              await write(uid, toggleArchived(value));
            return [];
          } catch {
            return [uid];
          }
        }),
      );
      retry.remaining = failed.flat();
      const count = retry.remaining.length;
      if (!count) retry = undefined;
      return count;
    } finally {
      saving = false;
    }
  };
};
