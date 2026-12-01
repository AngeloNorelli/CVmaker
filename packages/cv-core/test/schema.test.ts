import { describe, expect, it } from "vitest";
import { createDefaultCvProject, cvProjectSchema } from "../src";

describe("cvProjectSchema", () => {
  it("accepts the default project", () => {
    const result = cvProjectSchema.safeParse(createDefaultCvProject());

    expect(result.success).toBe(true);
  });

  it("rejects an invalid project", () => {
    const project = createDefaultCvProject();
    const invalidProject = {
      ...project,
      style: {
        ...project.style,
        fontSizePt: -1,
      },
    };

    const result = cvProjectSchema.safeParse(invalidProject);
    expect(result.success).toBe(false);
  });
});