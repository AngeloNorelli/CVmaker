import { useState } from "react";
import { 
  Group, 
  Stack, 
  TextInput, 
  Title, 
  Button, 
  Text, 
  Accordion,
  Menu,
  ActionIcon,
  Select,
  Modal,
  ScrollArea,
} from "@mantine/core";
import { 
  IconSettings,
  IconPencil,
  IconPencilX 
} from '@tabler/icons-react';
import { useDisclosure } from "@mantine/hooks";
import type { CvSection, CvProject } from "@cvmaker/cv-core";
import CvSectionCard from "./sections/CvSectionCard";
import PersonalInfoSectionEditor from "./sections/PersonalInfoSection";

type SaveStatus = "saved" | "unsaved" | "saving" | "error";

type Props = {
  project: CvProject;
  onChange: (project: CvProject) => void;
  onSave: () => void | Promise<void>;
  onDeleteProject: () => Promise<boolean>;
  isDirty: boolean;
  saveStatus: SaveStatus;
};

const SECTION_OPTIONS: { value: CvSection["type"]; label: string }[] = [
  { value: "summary", label: "Summary" },
  { value: "experience", label: "Experience" },
  { value: "education", label: "Education" },
  { value: "skills", label: "Skills" },
  { value: "projects", label: "Projects" },
  { value: "languages", label: "Languages" },
  { value: "custom", label: "Custom" },
];

function createSection(type: CvSection["type"]): CvSection {
  const base = { id: crypto.randomUUID(), visible: true };

  switch (type) {
    case "summary":
      return { ...base, type, title: "Summary", items: [] };
    case "experience":
      return { ...base, type, title: "Experience", items: [] };
    case "education":
      return { ...base, type, title: "Education", items: [] };
    case "skills":
      return { ...base, type, title: "Skills", items: [] };
    case "projects":
      return { ...base, type, title: "Projects", items: [] };
    case "languages":
      return { ...base, type, title: "Languages", items: [] };
    case "custom":
      return { ...base, type, title: "Custom", items: [] };
  }
};

type ProjectNameEditorProps = {
  isEditing: boolean;
  projectName: string;
  onChange: (name: string) => void;
};

const ProjectNameEditor = ({
  isEditing,
  projectName,
  onChange,
}: ProjectNameEditorProps) => {
  return isEditing? (
    <TextInput
      value={projectName}
      onChange={(event) =>
        onChange(event.currentTarget.value)
      }
      autoFocus
      variant="unstyled"
      size="xl"
      styles={{
        root: {
          margin: 0,
        },
        wrapper: {
          margin: 0,
        },
        input: {
          fontWeight: 700,
          fontSize: "var(--mantine-h3-font-size)",
          lineHeight: "var(--mantine-h3-line-height)",
          padding: 0,
          height: "auto",
          minHeight: 0,
        },
      }}
    />
  ) : (
    <Title order={3}>{projectName}</Title>
  )
};

export default function CvEditor({
  project, 
  onChange,
  onSave,
  onDeleteProject,
  isDirty,
  saveStatus,
}: Readonly<Props>) {
  const [deleteOpened, deleteModal] = useDisclosure(false);
  const [deleting, setDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const avaliableSectionOptions = SECTION_OPTIONS.filter(
    ({ value }) =>
      value === "custom" ||
      !project.sections.some((section) => section.type === value),
  );

  function updateSection(updatedSection: CvSection) {
    onChange({
      ...project,
      sections: project.sections.map((section) =>
        section.id === updatedSection.id ? updatedSection : section,
      ),
    });
  }

  function moveSection(from: number, to: number) {
    if (to < 0 || to >= project.sections.length) return;

    const sections = [...project.sections];
    [sections[from], sections[to]] = [sections[to], sections[from]];
    onChange({ ...project, sections });
  }

  async function confirmDeleteProject() {
    setDeleting(true);
    try {
      const deleted = await onDeleteProject();
      if (deleted) deleteModal.close();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Stack gap="md" mr="sm">
      <Group justify="space-between">
        <Group>
          <ProjectNameEditor
            isEditing={isEditing}
            projectName={project.name}
            onChange={(name) => onChange({ ...project, name })}
          />
          <ActionIcon
            variant="subtle"
            color="gray"
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? <IconPencilX stroke={2} /> : <IconPencil stroke={2} />}
          </ActionIcon>
        </Group>
        
        <Group gap="sm">
          <Text>
            {saveStatus === "saved" && "Saved"}
            {saveStatus === "saving" && "Saving..."}
            {saveStatus === "error" && "Error"}
            {saveStatus === "unsaved" && "Unsaved"}
          </Text>
          <Button
            onClick={() => onSave()}
            loading={saveStatus === "saving"}
            disabled={!isDirty}
          >
            Save
          </Button>

          <Menu position="bottom-end">
            <Menu.Target>
              <ActionIcon variant="default" aria-label="Project settings">
                <IconSettings />
              </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Item color="red" onClick={deleteModal.open}>
                Delete Project
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
      </Group>

      <ScrollArea h="calc(100dvh - 180px)" type="scroll">
        <PersonalInfoSectionEditor
          value={project.personalInfo}
          onChange={(personalInfo) => onChange({ ...project, personalInfo })}
        />

        <Accordion
          variant="separated" 
          multiple defaultValue={project.sections.map((section) => section.id)}
          mt="sm"
        >
          {project.sections.map((section, index) => (
            <CvSectionCard
              key={section.id}
              section={section}
              index={index}
              count={project.sections.length}
              onChange={updateSection}
              onMove={moveSection}
              onDelete={(id) =>
                onChange({
                  ...project,
                  sections: project.sections.filter((item) => item.id !== id),
                })
              }
            />
          ))}
        </Accordion>

        <Group align="end">
          <Select
            label="Add Section"
            placeholder="Select a section"
            data={avaliableSectionOptions}
            value={null}
            onChange={(value) => {
              const option = avaliableSectionOptions.find(
                (item) => item.value === value,
              );
              if (!option) return;

              onChange({
                ...project,
                sections: [...project.sections, createSection(option.value)],
              })
            }}
            style={{ flex: 1 }}
          />
        </Group>
        
        <Modal
          opened={deleteOpened}
          onClose={deleteModal.close}
          title="Delete Project?"
          centered
        >
          <Stack>
            <Text>
              Project will be permanently deleted. This action cannot be undone.
            </Text>
            <Group justify="flex-end">
              <Button variant="default" onClick={deleteModal.close} disabled={deleting}>
                Cancel
              </Button>
              <Button color="red" onClick={() => confirmDeleteProject()} loading={deleting}>
                Delete
              </Button>
            </Group>
          </Stack>
        </Modal>
      </ScrollArea>
    </Stack>
  )
}