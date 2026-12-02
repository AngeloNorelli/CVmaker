import { app, BrowserWindow, ipcMain } from "electron";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { cvProjectSchema } from "@cvmaker/cv-core";
import {
  InvalidProjectDataError,
  InvalidProjectIdError,
  JsonProjectStore,
} from "./projects/project-store";

const currentDirectory = join(
  fileURLToPath(new URL(".", import.meta.url)),
);

const store = new JsonProjectStore(join(app.getPath("userData"), "projects"));

function requireId(value: unknown): string {
  if (typeof value !== "string") {
    throw new InvalidProjectIdError("Project ID must be a string");
  }

  return value;
}

function registerProjectHandlers(): void {
  ipcMain.handle("projects:list", () => store.list());

  ipcMain.handle("projects:create", (_event, input: unknown) => {
    const result = cvProjectSchema.safeParse(input);

    if (!result.success) {
      throw new InvalidProjectDataError(result.error.message);
    }

    return store.create(result.data);
  });

  ipcMain.handle("projects:load", async (_event, inputId: unknown) => {
    const id = requireId(inputId);
    const project = await store.load(id);

    return { id, project };
  });

  ipcMain.handle(
    "projects:save",
    async (_event, inputId: unknown, inputProject: unknown) => {
      const id = requireId(inputId);
      const result = cvProjectSchema.safeParse(inputProject);

      if (!result.success) {
        throw new InvalidProjectDataError(result.error.message);
      }

      return store.save(id, result.data);
    }
  );

  ipcMain.handle("projects:delete", async (_event, inputId: unknown) => {
    const id = requireId(inputId);
    await store.delete(id);
  });
}

async function createWindow(): Promise<void> {
  const window = new BrowserWindow({
    width: 1200,
    height: 850,
    webPreferences: {
      preload: join(currentDirectory, "../preload/index.js"),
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