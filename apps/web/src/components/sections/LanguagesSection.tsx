import { Stack } from "@mantine/core";
import type { CvSection } from "@cvmaker/cv-core";
import { EntryCard } from "./EntryCard";
import {
  TextInputItemField,
  ButtonAddItem,
  type Props } 
from "./SectionInput";

type LanguagesSection = Extract<CvSection, { type: "languages" }>;

export function LanguagesSectionEditor({
  section,
  onChange,
}: Props<LanguagesSection>) {
  return (
    <Stack gap="sm">
      {section.items.map((item, index) => (
        <EntryCard
          key={item.id}
          title={`Education Item ${index + 1}`}
          onRemove={() =>
            onChange({
              ...section,
              items: section.items.filter((_, itemIndex) => itemIndex !== index),
            })
          }
        >
          <TextInputItemField
            label="Language"
            field="name"
            index={index}
            section={section}
            item={item}
            onChange={onChange}
          />

          <TextInputItemField
            label="Proficiency"
            field="proficiency"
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
          proficiency: "",
        })}
      />
    </Stack>
  )
}