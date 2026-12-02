import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultCvProject } from "@cvmaker/cv-core";
import {
  InvalidProjectDataError,
  InvalidProjectIdError,
  JsonProjectStore,
  ProjectNotFoundError,
} from "../src/projects/project-store";

describe("JsonProjectStore", () => {
  let directory: string;
  let store: JsonProjectStore;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), "project-store-test-"));
    store = new JsonProjectStore(directory);
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it("creates and loads a project", async () => {
    const project = createDefaultCvProject();
    const created = await store.create(project);

    expect(created.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
    await expect(store.load(created.id)).resolves.toEqual(project);
  });

  it("lists projects", async () => {
    const created = await store.create(createDefaultCvProject());

    await expect(store.list()).resolves.toContainEqual(
      expect.objectContaining({
        id: created.id,
        name: created.project.name,
        updatedAt: expect.any(String),
      }),
    );
  });

  it("saves changes to an existing project", async () => {
    const created = await store.create(createDefaultCvProject());
    const changedProject = { ...created.project, name: "Updated CV" };

    await store.save(created.id, changedProject);
    await expect(store.load(created.id)).resolves.toEqual(changedProject);
  });

  it("deletes a project", async () => {
    const created = await store.create(createDefaultCvProject());

    await expect(store.delete(created.id)).resolves.toBeUndefined();
    await expect(store.load(created.id)).rejects.toBeInstanceOf(
      ProjectNotFoundError,
    );
  });

  it("rejects an invalid project ID", async () => {
    await expect(store.load("../outside")).rejects.toBeInstanceOf(
      InvalidProjectIdError,
    );
  });

  it("rejects project data that violates the schema", async () => {
    const project = createDefaultCvProject();
    const invalidProject = {
      ...project,
      style: { ...project.style, fontSizePt: -1 },
    };

    await expect(store.create(invalidProject)).rejects.toBeInstanceOf(
      InvalidProjectDataError,
    );
  });
});