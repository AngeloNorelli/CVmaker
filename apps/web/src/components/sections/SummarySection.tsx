import {  Stack } from "@mantine/core";
import type { CvSection } from "@cvmaker/cv-core";
import { EntryCard } from "./EntryCard";
import {
  TextareaItemField,
  ButtonAddItem,
  type Props
} from "./SectionInput";

type SummarySection = Extract<CvSection, { type: "summary" }>;

export function SummarySectionEditor({
  section,
  onChange,
}: Props<SummarySection>) {
  return (
    <Stack gap="sm">
      {section.items.map((item, index) => (
        <EntryCard
          key={item.content}
          title={`Summary Item ${index + 1}`}
          onRemove={() =>
            onChange({
              ...section,
              items: section.items.filter((_, itemIndex) => itemIndex !== index),
            })
          }
        >
          <TextareaItemField
            label="Summary"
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
          content: "",
        })}
      />
    </Stack>
  );
}