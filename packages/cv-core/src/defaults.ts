import type { CvProject } from "./schema.js";

export function createDefaultCvProject(): CvProject {
  return {
    schemaVersion: 2,
    name: "New CV Project",

    personalInfo: {
      fullName: "Name and Surname",
      email: "",
      phone: "",
      location: "",
      headline: "",
      website: "",
    },

    page: {
      size: "A4",
      marginsMm: {
        top: 18,
        right: 18,
        bottom: 18,
        left: 18,
      },
    },

    style: {
      fontFamily: "Arial",
      fontSizePt: 10,
      lineHeight: 1.2,
      textColor: "#222222",
      accentColor: "#2457A6",
    },

    sections: [
      {
        id: "summary",
        type: "summary",
        title: "Summary",
        visible: true,
        items: [],
      },
      {
        id: "experience",
        type: "experience",
        title: "Experience",
        visible: true,
        items: [],
      },
      {
        id: "education",
        type: "education",
        title: "Education",
        visible: true,
        items: [],
      },
      {
        id: "skills",
        type: "skills",
        title: "Skills",
        visible: true,
        items: [],
      },
      {
        id: "projects",
        type: "projects",
        title: "Projects",
        visible: true,
        items: [],
      },
      {
        id: "languages",
        type: "languages",
        title: "Languages",
        visible: true,
        items: [],
      },
    ],
  };
}