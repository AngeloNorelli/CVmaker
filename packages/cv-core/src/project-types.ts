import type { CvProject } from "./schema.js";

export interface ProjectSummary {
  id: string;
  name: string;
  updatedAt: string;
}

export interface ProjectRecord {
  id: string;
  project: CvProject;
}