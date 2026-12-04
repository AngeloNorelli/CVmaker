import { Stack } from "@mantine/core";
import type { CvSection } from "@cvmaker/cv-core";
import { EntryCard } from "./EntryCard";
import { 
  TextareaItemField, 
  TextInputItemField,
  ButtonAddItem,
  type Props } 
from "./SectionInput";

type ProjectsSection = Extract<CvSection, { type: "projects" }>;

export function ProjectsSectionEditor({
  section,
  onChange,
}: Props<ProjectsSection>) {
  return (
    <Stack gap="sm">
      {section.items.map((item, index) => (
        <EntryCard
          key={item.id}
          title={`Project Item ${index + 1}`}
          onRemove={() =>
            onChange({
              ...section,
              items: section.items.filter((_, itemIndex) => itemIndex !== index),
            })
          }
        >
          <TextInputItemField
            label="Project Title"
            field="title"
            index={index}
            section={section}
            item={item}
            onChange={onChange}
          />

          <TextareaItemField
            label="Description / Field of Study"
            field="description"
            index={index}
            section={section}
            item={item}
            onChange={onChange}
          />
        </EntryCard>
      ))}
      <ButtonAddItem
        section={section}
        onChange={onChange}
        createItem={() => ({
          id: crypto.randomUUID(),
          title: "",
          description: "",
        })}
      />
    </Stack>
  )
}