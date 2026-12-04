import { Stack } from "@mantine/core";
import type { CvSection } from "@cvmaker/cv-core";
import { EntryCard } from "./EntryCard";
import { 
  TextInputItemField, 
  TextareaItemField,
  ButtonAddItem,
  type Props 
} from "./SectionInput";

type ExperienceSection = Extract<CvSection, { type: "experience" }>;



export function ExperienceSectionEditor({
  section,
  onChange,
}: Props<ExperienceSection>) {
  return (
    <Stack gap="sm">
      {section.items.map((item, index) => (
        <EntryCard
          key={item.id}
          title={`Experience Item ${index + 1}`}
          onRemove={() =>
            onChange({
              ...section,
              items: section.items.filter((_, itemIndex) => itemIndex !== index),
            })
          }
        >
          <TextInputItemField
            label="Company"
            field="company"
            index={index}
            section={section}
            item={item}
            onChange={onChange}
          />

          <TextInputItemField
            label="Position / Role"
            field="role"
            index={index}
            section={section}
            item={item}
            onChange={onChange}
          />

          <TextInputItemField
            label="Start Date"
            field="startDate"
            index={index}
            section={section}
            item={item}
            onChange={onChange}
          />

          <TextInputItemField
            label="End Date"
            field="endDate"
            index={index}
            section={section}
            item={item}
            onChange={onChange}
          />

          <TextareaItemField
            label="Description"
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
          company: "",
          role: "",
          startDate: "",
          endDate: "",
          description: "",
        })}
      />
    </Stack>
  )
}