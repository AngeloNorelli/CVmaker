import type {
  CvProject,
  ProjectRecord,
  ProjectSummary,
} from "@cvmaker/cv-core";

declare global {
  interface Window {
    cvMaker: {
      projects: {
        list: () => Promise<ProjectSummary[]>;
        create: (project: CvProject) => Promise<ProjectRecord>;
        save: (id: string, project: CvProject) => Promise<ProjectRecord>;
        load: (id: string) => Promise<ProjectRecord>;
        delete: (id: string) => Promise<void>;
      };
    };
  }
}

export {};