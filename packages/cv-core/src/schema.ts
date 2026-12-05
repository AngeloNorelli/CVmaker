import { z } from "zod";

const requiredText = z.string().trim().min(1);
const text = z.string().trim();
const itemId = z.uuid();

const experienceItemSchema = z.object({
  id: itemId,
  role: requiredText,
  company: requiredText,
  startDate: text,
  endDate: text,
  description: text,
}).strict();

const EducationItemSchema = z.object({
  id: itemId,
  degree: requiredText,
  institution: requiredText,
  startDate: text,
  endDate: text,
  description: text.optional(),
}).strict();

const skillItemSchema = z.object({
  id: itemId,
  name: requiredText,
}).strict();

const projectItemSchema = z.object({
  id: itemId,
  title: requiredText,
  description: text,
  link: text.optional(),
}).strict();

const languageItemSchema = z.object({
  id: itemId,
  name: requiredText,
  proficiency: text,
}).strict();

const customItemSchema = z.object({
  id: itemId,
  label: text,
  content: text,
}).strict();

const sectionBase = {
  id: requiredText,
  title: requiredText,
  visible: z.boolean(),
};

export const cvSectionSchema = z.discriminatedUnion("type", [
  z.object({
    ...sectionBase,
    type: z.literal("summary"),
    items: z.array(
      z.object({
        id: itemId,
        content: text, 
      }).strict()),
  }).strict(),

  z.object({
    ...sectionBase,
    type: z.literal("experience"),
    items: z.array(experienceItemSchema),
  }).strict(),

  z.object({
    ...sectionBase,
    type: z.literal("education"),
    items: z.array(EducationItemSchema),
  }).strict(),

  z.object({
    ...sectionBase,
    type: z.literal("skills"),
    items: z.array(skillItemSchema),
  }).strict(),

  z.object({
    ...sectionBase,
    type: z.literal("projects"),
    items: z.array(projectItemSchema),
  }).strict(),

  z.object({
    ...sectionBase,
    type: z.literal("languages"),
    items: z.array(languageItemSchema),
  }).strict(),

  z.object({
    ...sectionBase,
    type: z.literal("custom"),
    items: z.array(customItemSchema),
  }).strict()
]);

export const cvProjectSchema = z.object({
  schemaVersion: z.literal(3),
  name: requiredText,

  personalInfo: z.object({
    fullName: requiredText,
    email: z.union([z.email(), z.literal("")]),
    phone: text,
    location: text,
    headline: text,
    website: text,
  }).strict(),

  page: z.object({
    size: z.enum(["A4", "Letter"]),
    marginsMm: z.object({
      top: z.number().min(0).max(50),
      right: z.number().min(0).max(50),
      bottom: z.number().min(0).max(50),
      left: z.number().min(0).max(50),
    }).strict(),
  }).strict(),

  style: z.object({
    fontFamily: requiredText,
    fontSizePt: z.number().min(6).max(36),
    lineHeight: z.number().min(1).max(3),
    textColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  }).strict(),

  sections: z.array(cvSectionSchema),
}).strict();

export type CvProject = z.infer<typeof cvProjectSchema>;
export type CvSection = z.infer<typeof cvSectionSchema>;