import { useDisclosure } from "@mantine/hooks";
import { 
  createDefaultCvProject, 
  type ProjectRecord, 
  type ProjectSummary,
} from "@cvmaker/cv-core";
import {
  Alert, 
  AppShell, 
  Burger,
  Button, 
  Group,
  Stack,
  Text, 
  Title 
} from "@mantine/core";
import { useState, useEffect } from "react";
import SidePanel from "./SidePanel";

export default function App() {
  const [navbarOpen, { toggle: toggleNavbar }] = useDisclosure(true);
  const [activePage, setActivePage] = useState<"projects" | "editor">("projects");
  const [project, setProject] = useState<ProjectRecord | null>(null);
  const [creatingProject, setCreatingProject] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [projects, setProjects] = useState<ProjectSummary[]>([]);

  useEffect(() => {
    let cancelled = false;

    window.cvMaker.projects.list()
      .then((items) => {
        if (!cancelled) setProjects(items);
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : "Unable to load projects.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleNewProject() {
    setCreatingProject(true);
    setError(null);

    try {
      const created = await window.cvMaker.projects.create(
        createDefaultCvProject(),
      );

      setProject(created);
      setProjects((previousProjects) => [
        {
          id: created.id,
          name: created.project.name,
          updatedAt: new Date().toISOString(),
        },
        ...previousProjects.filter((item) => item.id !== created.id),
      ]);
      setActivePage("editor");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to create project.",
      );
    } finally {
      setCreatingProject(false);
    }
  }
  
  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{
        width: 250,
        breakpoint: "sm",
        collapsed: { 
          mobile: !navbarOpen, 
          desktop: !navbarOpen,
        },
      }}
      padding="lg"
    >
      <AppShell.Header>
        <Group h="100%" px="md" gap="sm">
          <Burger 
            opened={navbarOpen} 
            onClick={toggleNavbar}
            size="sm"
            aria-label={navbarOpen ? "Close navigation" : "Open navigation"}
          />
          <Title order={4}>CV Maker</Title>
        </Group>
      </AppShell.Header>
      
      <SidePanel
        projects={projects}
        onProjectClick={async (id) => {
          try {
            const loaded = await window.cvMaker.projects.load(id);
            setProject(loaded);
            setActivePage("editor");
            setError(null);
          } catch (cause) {
            setError(
              cause instanceof Error ? cause.message : "Unable to load project."
            );
          }
        }} 
        onNewProject={handleNewProject}
        creatingProject={creatingProject}
      />

      <AppShell.Main>
        <Stack gap="md">
          {error && (
            <Alert color="red" title="Error">
              {error}
            </Alert>
          )}

          {activePage === "projects" ? (
            <>
              <Title order={2}>Your projects</Title>
              <Text c="dimmed" mt="xs">
                Projects saved on this device
              </Text>
            </>
          ) : (
            <>
              <Group justify="space-between">
                <Title order={2}>{project?.project.name ?? "New Project"}</Title>
                <Button
                  variant="subtle"
                  onClick={() => setActivePage("projects")}
                >
                  Return to projects
                </Button>
              </Group>
              <Text c="dimmed">
                Project saved on this device. You can edit it here.
              </Text>
            </>
          )}
        </Stack>
      </AppShell.Main>
    </AppShell>
  )
}