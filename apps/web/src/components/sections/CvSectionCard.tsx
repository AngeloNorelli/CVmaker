import type { CvSection } from "@cvmaker/cv-core";
import { ExperienceSectionEditor } from "./ExperienceSection";
import { SummarySectionEditor } from "./SummarySection";
import { CustomSectionEditor } from "./CustomSection";
import { EducationSectionEditor } from "./EducationSection";
import { LanguagesSectionEditor } from "./LanguagesSection";
import { SkillsSectionEditor } from "./SkillsSection";
import { ProjectsSectionEditor } from "./ProjectsSection";
import { 
  Accordion,
  Group,
  Text,
  Switch,
  ActionIcon,
  Button,
  Stack,
  Badge,
  TextInput,
} from "@mantine/core";
import { IconArrowUp, IconArrowDown, IconTrash } from '@tabler/icons-react';

type Props = {
  section: CvSection;
  index: number;
  count: number;
  onChange: (section: CvSection) => void;
  onMove: (from: number, to: number) => void;
  onDelete: (id: string) => void;
};

export default function CvSectionCard({
  section,
  index,
  count,
  onChange,
  onMove,
  onDelete,
}: Readonly<Props & { count: number }>) {
  function renderEditor() {
    switch (section.type) {
      case "summary":
        return (
          <SummarySectionEditor
            section={section}
            onChange={onChange}
          />
        );
      case "experience":
        return (
          <ExperienceSectionEditor
            section={section}
            onChange={onChange}
          />
        );
      case "education":
        return (
          <EducationSectionEditor
            section={section}
            onChange={onChange}
          />
        );
      case "languages":
        return (
          <LanguagesSectionEditor
            section={section}
            onChange={onChange}
          />
        );
      case "skills":
        return (
          <SkillsSectionEditor
            section={section}
            onChange={onChange}
          />
        );
      case "projects":
        return (
          <ProjectsSectionEditor
            section={section}
            onChange={onChange}
          />
        );
      case "custom":
        return (
          <CustomSectionEditor
            section={section}
            onChange={onChange}
          />
        );
    }
  }

  return (
    <Accordion variant="separated" order={3} defaultValue={section.id}>
      <Accordion.Item value={section.id} mb="sm">
        <Group gap="xs" wrap="nowrap">
          <Accordion.Control>
            <Group>
              <Text>{section.title}</Text>
              {!section.visible && <Badge>Hidden</Badge>}
            </Group>
          </Accordion.Control>

          <Switch
            checked={section.visible}
            onChange={(event) =>
              onChange({ ...section, visible: event.currentTarget.checked })
            }
            aria-label={`Show ${section.title} section`}
          />

          <ActionIcon
            variant="subtle"
            disabled={index === 0}
            aria-label={`Move section up`}
            onClick={() => onMove(index, index - 1)}
          >
            <IconArrowUp stroke={2} />
          </ActionIcon>
          
          <ActionIcon
            variant="subtle"
            disabled={index === count - 1}
            aria-label={`Move section down`}
            onClick={() => onMove(index, index + 1)}
          >
            <IconArrowDown stroke={2} />
          </ActionIcon>

          <Button
            size="xs"
            color="red"
            variant="subtle"
            onClick={() => {
              if (window.confirm(`Are you sure you want to delete the ${section.title} section?`)) {
                onDelete(section.id);
              }
            }}
            styles={{
              root: {
                paddingLeft: 6,
                paddingRight: 6,
                marginRight: 8,
              }
            }}
          >
            <IconTrash stroke={2} />
          </Button>
        </Group>

        <Accordion.Panel>
          <Stack gap="md">
            <TextInput
              label="Section Title"
              value={section.title}
              onChange={(event) =>
                onChange({ ...section, title: event.currentTarget.value })
              }
              required
            />
            {renderEditor()}
          </Stack>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  );
}