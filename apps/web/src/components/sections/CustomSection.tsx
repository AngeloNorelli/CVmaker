import { Stack } from "@mantine/core";
import type { CvSection } from "@cvmaker/cv-core";
import { EntryCard } from "./EntryCard";
import { 
  TextareaItemField, 
  TextInputItemField,
  ButtonAddItem,
  type Props,
} from "./SectionInput";

type CustomSection = Extract<CvSection, { type: "custom" }>;

export function CustomSectionEditor({
  section,
  onChange,
}: Props<CustomSection>) {
  return (
    <Stack gap="sm">
      {section.items.map((item, index) => (
        <EntryCard
          key={item.id}
          title={`Custom Item ${index + 1}`}
          onRemove={() =>
            onChange({
              ...section,
              items: section.items.filter((_, itemIndex) => itemIndex !== index),
            })
          }
        >
          <TextInputItemField
            label="Label"
            field="label"
            index={index}
            section={section}
            item={item}
            onChange={onChange}
          />

          <TextareaItemField
            label="Content"
            field="content"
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
          label: "",
          content: "",
        })}
      />
    </Stack>
  )
}