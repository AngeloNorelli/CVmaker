import { Accordion, Stack, TextInput } from "@mantine/core";
import type { CvProject } from "@cvmaker/cv-core";

type PersonalInfo = CvProject["personalInfo"];

type Props = {
  value: PersonalInfo;
  onChange: (value: PersonalInfo) => void;
}

export default function PersonalInfoSectionEditor({ value, onChange }: Readonly<Props>) {
  function update<K extends keyof PersonalInfo>(field: K, nextValue: string) {
    onChange({ ...value, [field]: nextValue });
  }
  
  return (
    <Accordion defaultValue="personal-info" variant="separated" order={3}>
      <Accordion.Item value="personal-info">
        <Accordion.Control>Personal Information</Accordion.Control>

        <Accordion.Panel>
          <Stack gap="sm">
            <TextInput
              label="Full name"
              value={value.fullName}
              onChange={(event) =>
                update("fullName", event.currentTarget.value)
              }
              required
            />

            <TextInput
              label="E-mail"
              type="email"
              value={value.email}
              onChange={(event) =>
                update("email", event.currentTarget.value)
              }
              required
            />

            <TextInput
              label="Phone"
              value={value.phone}
              onChange={(event) =>
                update("phone", event.currentTarget.value)
              }
            />

            <TextInput
              label="Location"
              value={value.location}
              onChange={(event) =>
                update("location", event.currentTarget.value)
              }
            />

            <TextInput
              label="Headline"
              value={value.headline}
              onChange={(event) =>
                update("headline", event.currentTarget.value)
              }
            />

            <TextInput
              label="Website"
              value={value.website}
              onChange={(event) =>
                update("website", event.currentTarget.value)
              }
            />
          </Stack>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  );
}