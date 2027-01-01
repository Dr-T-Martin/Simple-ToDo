# Glass Todo

A tiny always-on-top to-do list for Windows, in a dark glass style.

## First-time setup

1. Install [Node.js](https://nodejs.org) (LTS).
2. Open a terminal in this folder and run `npm install` (only needed once).
3. Double-click **Add to Start Menu.cmd**.

From then on, start **Glass Todo** from the Start Menu like any other app. No terminal is needed, and you can pin it to Start or the taskbar.

If you move this folder, run **Add to Start Menu.cmd** again so the shortcut points to the new location. To remove the shortcut, right-click it in the Start Menu and choose **Uninstall** (or delete it from `%APPDATA%\Microsoft\Windows\Start Menu\Programs`).

## Running from a terminal (for development)

```
npm start
```

## Using it

- Type a task and press **Enter**. The input stays focused, so you can keep adding.
- **✕** (left) deletes a task, **✓** (right) completes it.
- Drag a task up or down to reorder the list.
- Click a task's text to show or hide a small timer with how long it has been on the list.
- The counter at the top shows how many tasks you completed this session. It resets when you close the app.
- Drag the window by its top bar. Use the **–** button to minimize, which is the only time it stops staying on top.

## GitHub panel

Click the small **‹** arrow on the left edge to fold out the GitHub panel (the window grows to the left). Click it again to fold it back.

One-time setup: install the [GitHub CLI](https://cli.github.com) and run `gh auth login` once. The panel uses your `gh` login to read your personal, organisation and collaborator repositories.

- **Repositories** lists your repos with their number of open pull requests. Use the dropdown to show one owner (personal or an organisation), and the checkbox to hide repos without open PRs. Click a repo to open its pull requests in the browser.
- The lower part shows a coloured banner for each repo with open PRs. Drag a task onto a banner to link it: the task gets that colour and a thin line connects it to the banner. Drop it on the same banner again, or click the coloured dot on the task, to unlink it.
- The panel refreshes every 5 minutes while open; use **↻** to refresh now.
