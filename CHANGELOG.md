# Changelog

## 1.3.0

- **Ignore Tags** now also looks at the parent blocks, at any depth. Tag a project once and every task under it is left alone, including the done styling. If you already use Ignore Tags and have such a tag on a parent block, the tasks under it no longer change, and reopening one that was finished earlier keeps the text it got.
- Restoring an archived task now removes the archived marker even when Ignore Tags leaves the task alone.

## 1.2.0

- Restore an archived block to TODO with Cmd+Enter on Mac or Ctrl+Enter on Windows. The archived marker is removed and your On Todo settings apply.
- Choose TODO from the slash menu by clicking its label, icon, or highlighted search text. Your On Todo text is applied once, including when you insert the TODO in the middle of a block.
- With TODONT Mode enabled, use **TODONT Hotkey** from the command palette or assign it a shortcut in Roam’s Hotkeys settings. The shortcut starts unbound. The command toggles the focused block and preserves the change when you leave the editor.
- Archive a mixed selection together, or clear the archive markers when every selected block is archived. If some blocks fail to save, run the command again on the same selection to retry the outstanding changes.
- Archived markers have an accessible label. Strikethrough follows the archived block or block reference, updates as individual blocks change, and clears when you turn TODONT Mode off.
