import type { CvSection } from "@cvmaker/cv-core";
import { Stack } from "@mantine/core";
import { EntryCard } from "./EntryCard";
import {
  TextInputItemField,
  ButtonAddItem,
  type Props } 
from "./SectionInput";

type SkillsSection = Extract<CvSection, { type: "skills" }>;

export function SkillsSectionEditor({
  section,
  onChange,
}: Props<SkillsSection>) {
  return (
    <Stack gap="sm">
      {section.items.map((item, index) => (
        <EntryCard
          key={item.id}
          title={`Skill Item ${index + 1}`}
          onRemove={() =>
            onChange({
              ...section,
              items: section.items.filter((_, itemIndex) => itemIndex !== index),
            })
          }
        >
          <TextInputItemField
            label="Skill Name"
            field="name"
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
          name: "",
        })}
      />
    </Stack>
  )
}