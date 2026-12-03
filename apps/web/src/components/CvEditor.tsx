import { CvProject } from "@cvmaker/cv-core";
import { 
  Group, 
  Stack, 
  TextInput, 
  Title, 
  Button, 
  Text, 
} from "@mantine/core";

type CvEditorProps = {
  project: CvProject;
  onChange: (project: CvProject) => void;
  onSave: () => void;
  isDirty: boolean;
  saveStatus: "saved" | "unsaved" | "saving" | "error";
};

export default function CvEditor({
  project, 
  onChange,
  onSave,
  isDirty,
  saveStatus
}: Readonly<CvEditorProps>) {
  function updatePersonalInfo(
    filed: keyof CvProject["personalInfo"],
    value: string,
  ) {
    onChange({
      ...project,
      personalInfo: {
        ...project.personalInfo,
        [filed]: value,
      },
    })
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <Title order={2}>{project.name}</Title>
        <Group gap="sm">
          <Text>
            {saveStatus === "saved" && "Saved"}
            {saveStatus === "saving" && "Saving..."}
            {saveStatus === "error" && "Error saving"}
            {saveStatus === "unsaved" && "Unsaved changes"}
          </Text>
          <Button
            onClick={() => onSave()}
            loading={saveStatus === "saving"}
            disabled={!isDirty}
          >
            Save
          </Button>
        </Group>
        
      </Group>

      <TextInput 
        label="Project name"
        value={project.name}
        onChange={(event) =>
          onChange({ ...project, name: event.currentTarget.value })
        }
        required
      />

      <Title order={4}>Personal Information</Title>

      <TextInput
        label="Full name"
        value={project.personalInfo.fullName}
        onChange={(event) =>
          updatePersonalInfo("fullName", event.currentTarget.value)
        }
        required
      />

      <TextInput
        label="E-mail"
        type="email"
        value={project.personalInfo.email}
        onChange={(event) =>
          updatePersonalInfo("email", event.currentTarget.value)
        }
        required
      />

      <TextInput
        label="Phone"
        value={project.personalInfo.phone}
        onChange={(event) =>
          updatePersonalInfo("phone", event.currentTarget.value)
        }
      />

      <TextInput
        label="Location"
        value={project.personalInfo.location}
        onChange={(event) =>
          updatePersonalInfo("location", event.currentTarget.value)
        }
      />

      <TextInput
        label="Headline"
        value={project.personalInfo.headline}
        onChange={(event) =>
          updatePersonalInfo("headline", event.currentTarget.value)
        }
      />

      <TextInput
        label="Website"
        value={project.personalInfo.website}
        onChange={(event) =>
          updatePersonalInfo("website", event.currentTarget.value)
        }
      />
    </Stack>
  )
}