import { randomUUID } from "node:crypto";
import {
  mkdir,
  readFile,
  readdir,
  rename,
  rm,
  stat,
  unlink,
  writeFile,
} from "node:fs/promises";
import { join } from "node:path";
import {
  cvProjectSchema,
  type CvProject,
  type ProjectRecord,
  type ProjectSummary,
} from "@cvmaker/cv-core";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class ProjectNotFoundError extends Error {}
export class InvalidProjectIdError extends Error {}
export class InvalidProjectDataError extends Error {}

export class JsonProjectStore {
  constructor(private readonly directory: string) {}

  async list(): Promise<ProjectSummary[]> {
    await mkdir(this.directory, { recursive: true });

    const entries = await readdir(this.directory, { withFileTypes: true });
    const projects: ProjectSummary[] = [];

    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith(".json")) {
        continue;
      }

      const id = entry.name.slice(0, -".json".length);
      this.assertValidId(id);

      const project = await this.load(id);
      const fileInfo = await stat(join(this.directory, entry.name));

      projects.push({
        id,
        name: project.name,
        updatedAt: fileInfo.mtime.toISOString(),
      });
    }

    return projects.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async create(project: CvProject): Promise<ProjectRecord> {
    const validProject = this.validate(project);
    const id = randomUUID();

    await this.writeAtomically(id, validProject);

    return { id, project: validProject };
  }

  async load(id: string): Promise<CvProject> {
    this.assertValidId(id);

    let contents: string;

    try {
      contents = await readFile(this.filePath(id), "utf-8");
    } catch (error) {
      if (isNodeErrorWithCode(error, "ENOENT")) {
        throw new ProjectNotFoundError(`Project with ID ${id} not found`);
      }

      throw error;
    }

    let data: unknown;

    try {
      data = JSON.parse(contents);
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new InvalidProjectDataError(`Project ${id} contains invalid JSON`);
      }

      throw error;
    }

    const result = cvProjectSchema.safeParse(data);

    if (!result.success) {
      throw new InvalidProjectDataError(
        `Project ${id} contains invalid data: ${result.error.message}`
      );
    }

    return result.data;
  }

  async save(id: string, project: CvProject): Promise<ProjectRecord> {
    this.assertValidId(id);

    const validProject = this.validate(project);

    await this.load(id);
    await this.writeAtomically(id, validProject);

    return { id, project: validProject };
  }

  async delete(id: string): Promise<void> {
    this.assertValidId(id);

    try {
      await unlink(this.filePath(id));
    } catch (error) {
      if (isNodeErrorWithCode(error, "ENOENT")) {
        throw new ProjectNotFoundError(`Project with ID ${id} not found`);
      }
      
      throw error;
    }
  }

  private validate(project: CvProject): CvProject {
    const result = cvProjectSchema.safeParse(project);

    if (!result.success) {
      throw new InvalidProjectDataError(result.error.message);
    }

    return result.data;
  }

  private filePath(id: string): string {
    return join(this.directory, `${id}.json`);
  }

  private assertValidId(id: string): void {
    if(!uuidPattern.test(id)) {
      throw new InvalidProjectIdError(`Invalid project ID: ${id}. Must be a valid UUID.`);
    }
  }

  private async writeAtomically(id: string, project: CvProject): Promise<void> {
    await mkdir(this.directory, { recursive: true });

    const destination = this.filePath(id);
    const temporaryFile = `${destination}.${randomUUID()}.tmp`;

    try {
      await writeFile(temporaryFile, JSON.stringify(project, null, 2), {
        encoding: "utf-8",
        flag: "wx",
      });
      await rename(temporaryFile, destination);
    } finally {
      await rm(temporaryFile, { force: true });
    }
  }
}

function isNodeErrorWithCode(
  error: unknown,
  code: string
): error is NodeJS.ErrnoException {
  return (
    error instanceof Error &&
    "code" in error &&
    error.code === code
  );
}