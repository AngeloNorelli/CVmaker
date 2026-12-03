import { AppShell, Button, NavLink, ScrollArea, Stack, Text } from '@mantine/core';
import type { ProjectSummary } from '@cvmaker/cv-core';

type SidePanelProps = {
  projects: ProjectSummary[];
  onProjectClick: (id: string) => void;
  onNewProject?: () => void;
  creatingProject?: boolean;
  selectedProjectId?: string;
}

export default function SidePanel({
  projects,
  onProjectClick,
  onNewProject,
  creatingProject,
  selectedProjectId,
}: Readonly<SidePanelProps>) {
  return (
    <AppShell.Navbar p="md">
      <Stack gap="lg">
        <Button
          fullWidth
          loading={creatingProject}
          onClick={onNewProject}
          leftSection={<span aria-hidden="true">+</span>}
        >
          New project  
        </Button>

        <Text size="sm" fw={600}>Projects</Text>

        <ScrollArea style={{ flex: 1 }}>
          <Stack gap="xs">
            {projects.length === 0 ? (
              <Text size="sm" c="dimmed">No projects found</Text>
            ) : (
              projects.map((project) => (
                <NavLink
                  key={project.id}
                  label={project.name}
                  onClick={() => onProjectClick(project.id)}
                  active={selectedProjectId === project.id}
                />
              ))
            )}
          </Stack>
        </ScrollArea>
      </Stack>
    </AppShell.Navbar>
  );
}