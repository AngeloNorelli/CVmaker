import { Button, Textarea, TextInput } from "@mantine/core";
import type { CvSection } from "@cvmaker/cv-core";

export type Props<T extends CvSection> = Readonly<{
  section: T;
  onChange: (section: T) => void;
}>;

type TextInputItemFieldProps<
  TSection extends CvSection,
  TItem,
  TField extends keyof TItem,
> = {
  label: string;
  field: TField;
  index: number;
  section: TSection;
  item: TItem;
  onChange: (section: TSection) => void;
};

export const TextInputItemField = <
  TSection extends CvSection,
  TItem,
  TField extends keyof TItem,
>({
  label,
  field,
  index,
  section,
  onChange,
  item,
}: TextInputItemFieldProps<TSection, TItem, TField>) => (
  <TextInput
    label={label}
    value={typeof item[field] === "string" ? item[field] : ""}
    required
    onChange={(event) => 
      onChange({
        ...section,
        items: section.items.map((current, itemIndex) =>
          itemIndex === index
            ? { ...current, [field]: event.currentTarget.value }
            : current,
        ),
      })
    }
  />
);

export const TextareaItemField = <
  TSection extends CvSection, 
  TItem,
  TField extends keyof TItem
>({
  section,
  label,
  index,
  item,
  field,
  onChange,
}: TextInputItemFieldProps<TSection, TItem, TField>) => (
  <Textarea
    label={label}
    placeholder="Enter description..."
    value={typeof item[field] === "string" ? item[field] : ""}
    autosize
    minRows={2}
    onChange={(event) =>
      onChange({
        ...section,
        items: section.items.map((current, itemIndex) =>
          itemIndex === index
            ? { ...current, [field]: event.currentTarget.value }
            : current,
        ),
      })
    }
  />
);

type ButtonAddItemProps<TSection extends CvSection> = {
  section: TSection;
  onChange: (section: TSection) => void;
  createItem: () => TSection["items"][number];
};

export const ButtonAddItem = <TSection extends CvSection>({
  section,
  onChange,
  createItem,
}:ButtonAddItemProps<TSection>) => (
  <Button
    variant="light"
    onClick={() =>
      onChange({
        ...section,
        items: [...section.items, createItem()],
      })
    }
  >
    Add Position
  </Button>
);