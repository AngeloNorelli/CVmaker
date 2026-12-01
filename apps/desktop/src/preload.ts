import { contextBridge, ipcRenderer } from "electron";
import type {
  CvProject,
  ProjectRecord,
  ProjectSummary, 
} from "@cvmaker/cv-core";

const cvMakerApi = {
  projects: {
    list: (): Promise<ProjectSummary[]> =>
      ipcRenderer.invoke("projects:list"),

    create: (project: CvProject): Promise<ProjectRecord> =>
      ipcRenderer.invoke("projects:create", project),

    save: (id: string, project: CvProject): Promise<ProjectRecord> =>
      ipcRenderer.invoke("projects:save", id, project),

    load: (id: string): Promise<CvProject> =>
      ipcRenderer.invoke("projects:load", id),
  }
};

contextBridge.exposeInMainWorld("cvMaker", cvMakerApi);