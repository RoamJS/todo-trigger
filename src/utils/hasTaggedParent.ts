type PulledPage = { ":node/title"?: string };
type PulledParent = { ":block/refs"?: PulledPage[] };
type PulledBlock = { ":block/parents"?: PulledParent[] };

// Follows links up from the block. A query would read every reference in the
// graph once a block has more than one parent, and done styling asks this for
// each finished task it draws.
const hasTaggedParent = (blockUid: string, tags: string[]): boolean => {
  const block = window.roamAlphaAPI.pull(
    "[{:block/parents [{:block/refs [:node/title]}]}]",
    [":block/uid", blockUid],
  ) as PulledBlock | null;
  return (block?.[":block/parents"] || []).some((parent) =>
    (parent[":block/refs"] || []).some((page) =>
      tags.includes(page[":node/title"] || ""),
    ),
  );
};

export default hasTaggedParent;
