import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, it, beforeEach, expect, afterEach } from "vitest";
import { createProjectHandlers } from "../src/projects/project-ipc";
import { createDefaultCvProject } from "@cvmaker/cv-core";
import { JsonProjectStore } from "../src/projects/project-store";

describe("project IPC handlers", () => {
  let directory: string;
  let store: JsonProjectStore;
  let handlers: ReturnType<typeof createProjectHandlers>;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), "project-ipc-test-"));
    store = new JsonProjectStore(directory);
    handlers = createProjectHandlers(store);
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it("handles create, list, load, save and delete", async () => {
    const project = createDefaultCvProject();

    const created = await handlers["projects:create"](null, project);
    expect(created.project).toEqual(project);

    await expect(handlers["projects:list"]()).resolves.toContainEqual(
      expect.objectContaining({ id: created.id, name: project.name }),
    );

    await expect(
      handlers["projects:load"](null, created.id),
    ).resolves.toEqual(created);

    const changedProject = { ...project, name: "Updated CV" };
    await handlers["projects:save"](
      null,
      created.id,
      changedProject,
    );

    await handlers["projects:delete"](null, created.id);

    await expect(
      handlers["projects:load"](null, created.id),
    ).rejects.toThrow();
  });

  it("rejects invalid project data", async () => {
    const project = createDefaultCvProject();
    const invalidProject = {
      ...project,
      style: { ...project.style, fontSizePt: -1 },
    };

    await expect(
      handlers["projects:create"](null, invalidProject),
    ).rejects.toThrow();
  });
});