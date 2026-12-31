<a href="https://roamjs.com/">
    <img src="https://avatars.githubusercontent.com/u/138642184" alt="RoamJS Logo" title="RoamJS" align="right" height="60" />
</a>

# TODO Trigger

**Automate what happens when tasks move from TODO → DONE (and back). Append timestamps, replace tags, strike through or style completed items, play a fun "explode" animation, or auto-file finished tasks to a chosen page/block.**

[![RoamJS](https://roamjs.com/badges/website.svg)](https://roamjs.com/) [![DeepWiki](https://roamjs.com/badges/deepwiki.svg)](https://deepwiki.com/RoamJS/todo-trigger) [![#roam-js on Slack](https://roamjs.com/badges/slack.svg)](https://roamresearch.slack.com/archives/C016N2B66JU)

## Usage

This extension supports the following configuration options, to be specified in the `TODO Triggers Home` settings panel within Roam Depot:

- `Append Text` - (Optional) The text to add to the end of a block when an item flips from TODO to DONE. It supports the following place holders:
  - `/Current Time` - inserts the current time

  - `/Today` **(deprecated)** - inserts the current day

  - `{now}`- inserts the current day. Use `{now:skip dnp}` to skip adding the current day when the TODO is on a daily note page.

- `On Todo` - (Optional) The text to add to the end of a block, when a block first becomes a TODO. It supports the following place holders:
  - `/Current Time` - inserts the current time

  - `/Today` **(deprecated)** - inserts the current day

  - `{now}`- inserts the current day. Use `{now:skip dnp}` to skip adding the current day when the TODO is on a daily note page.

- `Replace Tags` - (Optional) The set of pairs that you would want to be replaced upon switching between todo and done. Multiple pairs are deliminited by `|` and each pair is delimited by `,`. For example, `Replace Tags:: #toRead, #Read | #toWrite, #Written`
  - There are a couple of placeholders this option supports. `{date}` maps to any date tag and `{today}` maps to today. So you could configure `Replace Tags:: {date}, {today}` to replace a date tag with today's date.

- `Ignore Tags` - (Optional) Comma- or pipe-separated list of tags that skip TODO/DONE triggers and done styling for the block or any of its parent blocks (for example, `#no-trigger, #skip`). A TODO nested under `Project #no-trigger` skips triggers and done styling, even if it is several levels deep. A page whose title contains the tag, like `Templates [[no-trigger]]`, counts as a parent of everything on it. When you tag or untag a parent, finished tasks already on screen change their styling the next time you open the page.

- `Strikethrough` - (Optional) Set to `True` to strikethrough blocks with `{{[[DONE]]}}`.

- `Classname` - (Optional) Set to `True` to add a `roamjs-done` classname to blocks with `{{[[DONE]]}}`. You could then style the block to your liking with `roam/css`.

- `Explode` - (Optional) Set to `True` to play a fun animation when the TODO is finished

- `Send To Block` - (Optiona) Set to a page name or a block reference to send the completed TODO to be a child of that node.

Anytime a TODO checkbox becomes DONE, either by user click or keyboard shortbut, the "Done" action fires. Similarly, when a DONE checkbox becomes TODO, the "Todo" action fires. This extension also works on multiple blocks at once.

When "Append Text" is configured, the "Done" action appends the configured text to the end of the block. The "Todo" action removes the configured text from the end of the block.

When "Replace Tags" is configured, the "Done" action replaces each pair's first tag with the second tag. The "Todo" action does the same replacement in reverse.

When "Strikethrough" is configured the "Done" action adds a strikethrough to the block. The "Todo" action removes it.

When None are configured, nothing happens.

## TODONT Mode

TODONT Mode allows users to archive todos, by replacing the `{{[[TODO]]}}` with a `{{[[ARCHIVED]]}}`. To enable, switch on `icon` in the `TODONT MODE` field in your Roam Depot Settings.

With TODONT Mode on, run **TODONT Hotkey** from the command palette. The command has no default keyboard shortcut. To assign one, open **Settings → Hotkeys** and find **TODONT Hotkey**. If you previously used Cmd+Shift+Enter (Ctrl+Shift+Enter on Windows) to archive, choose your preferred binding there.

Archiving replaces TODO or DONE with ARCHIVED and adds ARCHIVED to a plain block. Using the command on an archived block clears the marker. With several blocks selected, the command archives the remaining blocks. Running it on an entirely archived selection clears the markers.

To change the CSS styling of the archive display, you'll want to change the CSS associated with the `roamjs-todont` class.

If the value is `strikethrough`, the extension will strikethrough the blocks marked with `{{[[ARCHIVED]]}}`.

## Demo

<video src="https://firebasestorage.googleapis.com/v0/b/firescript-577a2.appspot.com/o/imgs%2Fapp%2Froamjs%2F7LAMTNJU8a.mp4?alt=media&token=e008cb7f-105a-4033-9858-258cc13e283b" controls="controls" height="600"></video>
