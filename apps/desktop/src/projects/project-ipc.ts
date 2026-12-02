import { cvProjectSchema } from "@cvmaker/cv-core";
import {
  InvalidProjectDataError,
  InvalidProjectIdError,
  JsonProjectStore,
} from "./project-store";

function requireId(value: unknown): string {
  if (typeof value !== "string") {
    throw new InvalidProjectIdError("Project ID must be a string");
  }

  return value;
}

export function createProjectHandlers(store: JsonProjectStore) {
  return {
    "projects:list": () => store.list(),
    "projects:create": async (_event: unknown, input: unknown) => {
      const result = cvProjectSchema.safeParse(input);
      
      if (!result.success) {
        throw new InvalidProjectDataError(result.error.message);
      }
  
      return store.create(result.data);
    },
    "projects:load": async (_event: unknown, inputId: unknown) => {
      const id = requireId(inputId);
      const project = await store.load(id);

      return { id, project };
    },
    "projects:save": async (_event: unknown, inputId: unknown, inputProject: unknown) => {
      const id = requireId(inputId);
      const result = cvProjectSchema.safeParse(inputProject);

      if (!result.success) {
        throw new InvalidProjectDataError(result.error.message);
      }

      return store.save(id, result.data);
    },
    "projects:delete": async (_event: unknown, inputId: unknown) => {
      const id = requireId(inputId);
      await store.delete(id);
    },
  };
}