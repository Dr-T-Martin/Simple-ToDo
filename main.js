const { app, BrowserWindow, ipcMain, screen, shell } = require('electron');
const { execFile } = require('child_process');
const path = require('path');

let win;

const MIN_W = 280;
const MIN_H = 220;
const SIDE_W = 260; // must match .side width in index.html
let sideShift = 0; // how far the window moved left when the side panel opened

function createWindow() {
  win = new BrowserWindow({
    width: 360,
    height: 520,
    minWidth: MIN_W,
    minHeight: MIN_H,
    frame: false,
    transparent: true,
    resizable: true,
    alwaysOnTop: true,
    skipTaskbar: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Stay above normal windows (including most full-window apps).
  win.setAlwaysOnTop(true, 'floating');

  // Windows can drop the topmost flag after minimize/restore — re-apply it.
  win.on('restore', () => win.setAlwaysOnTop(true, 'floating'));
  win.on('show', () => win.setAlwaysOnTop(true, 'floating'));

  win.loadFile('index.html');
}

ipcMain.on('window:minimize', () => win && win.minimize());
ipcMain.on('window:pin', () => {
  if (!win) return;
  // Toggle off/on: Windows ignores re-setting a flag it thinks is already set.
  win.setAlwaysOnTop(false);
  win.setAlwaysOnTop(true, 'floating');
  win.moveTop();
  win.focus();
});
ipcMain.on('window:close', () => win && win.close());

// Grow the window to the left for the GitHub side panel, and shrink it back.
ipcMain.handle('window:side', (e, open) => {
  if (!win) return;
  // Content bounds: window bounds drift a pixel per resize on scaled displays.
  const b = win.getContentBounds();
  if (open) {
    const area = screen.getDisplayMatching(b).workArea;
    const x = Math.max(area.x, b.x - SIDE_W);
    sideShift = b.x - x;
    win.setContentBounds({ x, y: b.y, width: b.width + SIDE_W, height: b.height });
    win.setMinimumSize(MIN_W + SIDE_W, MIN_H);
  } else {
    win.setMinimumSize(MIN_W, MIN_H);
    win.setContentBounds({
      x: b.x + sideShift,
      y: b.y,
      width: Math.max(MIN_W, b.width - SIDE_W),
      height: b.height,
    });
    sideShift = 0;
  }
});

// Repositories (personal, organisation and collaborator) with their open PR count,
// through the GitHub CLI. One-time setup: install gh and run `gh auth login`.
const REPO_QUERY = `query($endCursor: String) {
  viewer {
    login
    repositories(first: 100, after: $endCursor,
                 ownerAffiliations: [OWNER, ORGANIZATION_MEMBER, COLLABORATOR],
                 orderBy: { field: PUSHED_AT, direction: DESC }) {
      nodes {
        nameWithOwner name url isArchived
        owner { login __typename }
        pullRequests(states: OPEN) { totalCount }
      }
      pageInfo { hasNextPage endCursor }
    }
  }
}`;
const REPO_JQ = '.data.viewer.login as $me | .data.viewer.repositories.nodes[] | select(.isArchived | not) '
  + '| {id: .nameWithOwner, name, url, owner: .owner.login, org: (.owner.__typename == "Organization"), '
  + 'prs: .pullRequests.totalCount, me: $me}';

ipcMain.handle('github:repos', () => new Promise((resolve) => {
  execFile('gh', ['api', 'graphql', '--paginate', '-f', `query=${REPO_QUERY}`, '--jq', REPO_JQ],
    { windowsHide: true, timeout: 60000, maxBuffer: 32 * 1024 * 1024 },
    (err, stdout, stderr) => {
      if (err) {
        if (err.code === 'ENOENT') {
          return resolve({ error: 'GitHub CLI (gh) not found. Install it and run "gh auth login" once.' });
        }
        const msg = (stderr || err.message).trim().split('\n')[0];
        return resolve({ error: /auth|login|token/i.test(msg) ? `${msg} Run "gh auth login" once.` : msg });
      }
      try {
        const repos = stdout.split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
        resolve({ repos });
      } catch (parseErr) {
        resolve({ error: `Could not read gh output: ${parseErr.message}` });
      }
    });
}));

ipcMain.on('github:open', (e, url) => {
  if (typeof url === 'string' && url.startsWith('https://github.com/')) shell.openExternal(url);
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => app.quit());
