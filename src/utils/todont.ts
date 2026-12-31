import createObserver from "roamjs-components/dom/createObserver";
import getUids from "roamjs-components/dom/getUids";
import getTextByBlockUid from "roamjs-components/queries/getTextByBlockUid";
import showToast from "roamjs-components/components/Toast";
import { OnloadArgs } from "roamjs-components/types";
import { createBulkArchive, toggleArchived } from "./archiveText";

const CLASSNAMES_TO_CHECK = [
  "rm-block-ref",
  "kanban-title",
  "kanban-card",
  "roam-block",
];

const createMobileIcon = (id: string, iconType: string): HTMLButtonElement => {
  const iconButton = document.createElement("button");
  iconButton.id = id;
  iconButton.className =
    "bp3-button bp3-minimal rm-mobile-button dont-unfocus-block";
  iconButton.style.padding = "6px 4px 4px;";
  const icon = document.createElement("i");
  icon.className = `zmdi zmdi-hc-fw-rc zmdi-${iconType}`;
  icon.style.cursor = "pointer";
  icon.style.color = "rgb(92, 112, 128)";
  icon.style.fontSize = "18px";
  icon.style.transform = "scale(1.2)";
  icon.style.fontWeight = "1.8";
  icon.style.margin = "8px 4px";
  iconButton.appendChild(icon);
  return iconButton;
};

const toggleFocusedBlock = async (): Promise<void> => {
  const location = window.roamAlphaAPI.ui.getFocusedBlock();
  if (!location) return;
  const uid = location["block-uid"];
  const editor = document.getElementById(
    `block-input-${location["window-id"]}-${uid}`,
  );
  if (!(editor instanceof HTMLTextAreaElement)) {
    await window.roamAlphaAPI.updateBlock({
      block: { uid, string: toggleArchived(getTextByBlockUid(uid)) },
    });
    return;
  }
  const oldValue = editor.value;
  const text = toggleArchived(oldValue);
  const start = editor.selectionStart;
  const end = editor.selectionEnd;
  // Roam keeps the editor mounted behind the palette. Update its controlled
  // input too, so a later blur cannot save the previous draft over this change.
  const setValue = Object.getOwnPropertyDescriptor(
    HTMLTextAreaElement.prototype,
    "value",
  )?.set;
  setValue?.call(editor, text);
  editor.dispatchEvent(new Event("input", { bubbles: true }));
  await window.roamAlphaAPI.updateBlock({ block: { string: text, uid } });
  if (document.activeElement !== editor) return;
  const diff = text.length - oldValue.length;
  if (diff !== 0) {
    let index = 0;
    const maxIndex = Math.min(
      Math.max(oldValue.length, text.length),
      Math.max(start, end) + 1,
    );
    for (index = 0; index < maxIndex; index++) {
      if (oldValue.charAt(index) !== text.charAt(index)) {
        break;
      }
    }
    const newStart = index > start ? start : start + diff;
    const newEnd = index > end ? end : end + diff;
    if (newStart !== start || newEnd !== end) {
      window.roamAlphaAPI.ui.setBlockFocusAndSelection({
        location,
        selection: { start: newStart, end: newEnd },
      });
    }
  }
};

export const TODONT_MODES = ["off", "icon", "strikethrough"] as const;

const ARCHIVE_COMMAND_LABEL = "TODONT Hotkey";

const initializeTodont = (extensionAPI: OnloadArgs["extensionAPI"]) => {
  const unloads = new Set<() => void>();
  const cleanup = () => {
    unloads.forEach((u) => {
      void u();
    });
    unloads.clear();
  };

  const toggle = (todontMode: (typeof TODONT_MODES)[number]) => {
    cleanup();
    if (todontMode === "off") return;

    const bulkArchive = createBulkArchive(getTextByBlockUid, (uid, string) =>
      window.roamAlphaAPI.updateBlock({ block: { uid, string } }),
    );
    const todontCallback = async (): Promise<void> => {
      try {
        const selected = Array.from(
          document.getElementsByClassName("block-highlight-blue"),
        );
        if (!selected.length) {
          await toggleFocusedBlock();
          return;
        }
        const uids = selected
          .map(
            (el) =>
              getUids(el.querySelector<HTMLDivElement>(".roam-block")).blockUid,
          )
          .filter(Boolean);
        const failed = await bulkArchive(uids);
        if (failed)
          showToast({
            id: "todont-save",
            intent: "warning",
            content: `Could not save ${failed} selected ${failed === 1 ? "block" : "blocks"}. Run TODONT again on the same selection to retry.`,
          });
      } catch {
        showToast({
          id: "todont-save",
          intent: "warning",
          content: "Could not save the archive change. Please try again.",
        });
      }
    };

    const archiveCommand = {
      label: ARCHIVE_COMMAND_LABEL,
      callback: todontCallback,
    };
    extensionAPI.ui.commandPalette.addCommand(archiveCommand);
    unloads.add(() => {
      extensionAPI.ui.commandPalette.removeCommand({
        label: ARCHIVE_COMMAND_LABEL,
      });
    });

    const TODONT_CLASSNAME = "roamjs-todont";
    const css = document.createElement("style");
    css.textContent = `.bp3-button.bp3-small.${TODONT_CLASSNAME} {
    padding: 0;
    min-height: 0;
    min-width: 0;
    top: -1px;
    left: -2px;
    height: 14px;
    border-radius: 4px;
    width: 14px;
    color: transparent;
    background-color: #EF5151;
    border: #EA666656;
    border-width: 0 2px 2px 0;
    font-size: 0;
    line-height: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}
.bp3-button.bp3-small.${TODONT_CLASSNAME}::before {
    content: "x" / "";
    color: #2E2E2E;
    font-size: 12px;
    line-height: 14px;
    font-weight: 700;
}`;
    document.getElementsByTagName("head")[0].appendChild(css);
    unloads.add(() => {
      css.remove();
    });

    const isArchivedButton = (button: HTMLButtonElement): boolean =>
      button.textContent?.trim() === "ARCHIVED";
    const labelledButtons = new WeakSet<HTMLButtonElement>();
    const unstyleButton = (button: HTMLButtonElement): void => {
      button.classList.remove(TODONT_CLASSNAME);
      if (
        labelledButtons.delete(button) &&
        button.getAttribute("aria-label") === "ARCHIVED"
      ) {
        button.removeAttribute("aria-label");
      }
    };
    const syncArchivedButton = (button: HTMLButtonElement) => {
      if (isArchivedButton(button)) {
        button.classList.add(TODONT_CLASSNAME);
        if (!button.hasAttribute("aria-label")) {
          button.setAttribute("aria-label", "ARCHIVED");
          labelledButtons.add(button);
        }
      } else {
        unstyleButton(button);
      }
    };
    const strikeClass = "roamjs-todont-strike";
    const ownerSelector = [...CLASSNAMES_TO_CHECK, "rm-zoom-item-content"]
      .map((name) => `.${name}`)
      .join(", ");
    const strike = todontMode === "strikethrough";
    const buttonSelector = `button.${TODONT_CLASSNAME}`;
    const syncOwner = (owner: HTMLElement): void => {
      const archived = Array.from(owner.querySelectorAll(buttonSelector)).some(
        (button) => button.closest(ownerSelector) === owner,
      );
      owner.classList.toggle(strikeClass, archived);
    };
    document.body.querySelectorAll("button").forEach(syncArchivedButton);
    if (strike) {
      // Ordinary TODO styling may set an inline decoration on the same block.
      css.textContent += `.${strikeClass} { text-decoration: line-through !important; }`;
      document.querySelectorAll(buttonSelector).forEach((button) => {
        button.closest(ownerSelector)?.classList.add(strikeClass);
      });
    }
    unloads.add(() => {
      document
        .querySelectorAll<HTMLButtonElement>(buttonSelector)
        .forEach(unstyleButton);
      document
        .querySelectorAll(`.${strikeClass}`)
        .forEach((el) => el.classList.remove(strikeClass));
    });

    let previousActiveElement: HTMLElement | null = null;
    const todontIconButton = createMobileIcon(
      "mobile-todont-icon-button",
      "minus-square",
    );
    todontIconButton.onclick = () => {
      if (previousActiveElement?.tagName === "TEXTAREA") {
        previousActiveElement.focus();
        todontCallback();
      }
    };

    todontIconButton.onmousedown = () => {
      previousActiveElement = document.activeElement as HTMLElement;
    };
    unloads.add(() => {
      todontIconButton.remove();
    });

    const iconObserver = createObserver((mutationList: MutationRecord[]) => {
      const owners = new Set<HTMLElement>();
      const markOwner = (el: Element): void => {
        if (!strike) return;
        const owner = el.closest<HTMLElement>(ownerSelector);
        if (owner) owners.add(owner);
      };
      const visit = (button: HTMLButtonElement): void => {
        syncArchivedButton(button);
        markOwner(button);
      };
      mutationList.forEach(({ target, addedNodes, removedNodes }) => {
        if (!(target instanceof Element)) return;
        const changedButton = target.closest<HTMLButtonElement>("button");
        if (changedButton) visit(changedButton);
        if (removedNodes.length) markOwner(target);
        addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node instanceof HTMLButtonElement) visit(node);
          else node.querySelectorAll("button").forEach(visit);
          if (strike) {
            if (
              node instanceof HTMLElement &&
              node.classList.contains(strikeClass)
            )
              owners.add(node);
            node
              .querySelectorAll<HTMLElement>(`.${strikeClass}`)
              .forEach((el) => owners.add(el));
          }
        });
      });
      owners.forEach(syncOwner);
      const mobileBackButton = document.getElementById(
        "mobile-back-icon-button",
      );
      if (
        !!mobileBackButton &&
        !document.getElementById("mobile-todont-icon-button")
      ) {
        const mobileBar = document.getElementById("rm-mobile-bar");
        if (mobileBar) {
          mobileBar.insertBefore(todontIconButton, mobileBackButton);
        }
      }
    });
    unloads.add(() => {
      iconObserver.disconnect();
    });
  };

  return {
    toggle,
    cleanup,
  };
};

export default initializeTodont;
