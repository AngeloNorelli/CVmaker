import { Stack } from "@mantine/core";
import type { CvSection } from "@cvmaker/cv-core";
import { EntryCard } from "./EntryCard";
import { 
  TextareaItemField, 
  TextInputItemField,
  ButtonAddItem,
  type Props,
} from "./SectionInput";

type EducationSection = Extract<CvSection, { type: "education" }>;

export function EducationSectionEditor({
  section,
  onChange,
}: Props<EducationSection>) {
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
            label="Institution"
            field="institution"
            index={index}
            section={section}
            item={item}
            onChange={onChange}
          />

          <TextInputItemField
            label="Degree"
            field="degree"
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
          institution: "",
          degree: "",
          startDate: "",
          endDate: "",
          description: "",
        })}
      />
    </Stack>
  )
}