import { app, BrowserWindow, ipcMain } from "electron";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { JsonProjectStore } from "./projects/project-store";
import { createProjectHandlers } from "./projects/project-ipc";

const currentDirectory = join(
  fileURLToPath(new URL(".", import.meta.url)),
);

const store = new JsonProjectStore(join(app.getPath("userData"), "projects"));

function registerProjectHandlers(): void {
  for (const [channel, handler] of Object.entries(createProjectHandlers(store))) {
    ipcMain.handle(channel, handler);
  }
}

async function createWindow(): Promise<void> {
  const window = new BrowserWindow({
    width: 1200,
    height: 850,
    webPreferences: {
      preload: join(currentDirectory, "../preload/index.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  const rendererUrl = process.env.ELECTRON_RENDERER_URL;

  if (rendererUrl) {
    await window.loadURL(rendererUrl);
  } else {
    await window.loadFile(join(currentDirectory, "../renderer/index.html"));
  }
}

app.whenReady()
  .then(async () => {
    registerProjectHandlers();
    await createWindow();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        void createWindow();
      }
    });
  })
  .catch((error: unknown) => {
    console.error("Failed th start the CVmaker app:", error);
    app.quit();
  });

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});