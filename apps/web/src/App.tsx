import { useDisclosure } from "@mantine/hooks";
import { 
  createDefaultCvProject, 
  type CvProject, 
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
import { useState, useEffect, useRef, useCallback } from "react";
import { Allotment } from "allotment";
import "allotment/dist/style.css";
import SidePanel from "./SidePanel";
import CvEditor from "./components/CvEditor";
import CvPreview from "./components/CvPreview";

type SaveStatus = "saved" | "unsaved" | "saving" | "error";

export default function App() {
  const [navbarOpen, { toggle: toggleNavbar }] = useDisclosure(true);
  const [activePage, setActivePage] = useState<"projects" | "editor">("projects");
  const [creatingProject, setCreatingProject] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [cvProject, setCvProject] = useState<CvProject | null>(null);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const [isDirty, setIsDirty] = useState(false);
  const revision = useRef(0);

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

      setActiveProjectId(created.id);
      setCvProject(created.project);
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

  async function handleOpenProject(id: string) {
    setError(null);

    try {
      const loaded = await window.cvMaker.projects.load(id);
      setActiveProjectId(loaded.id);
      setCvProject(loaded.project);
      setActivePage("editor");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to load project."
      );
    }
  }

  function handleEditorChange(nextProject: CvProject) {
    revision.current += 1;
    setCvProject(nextProject);
    setProjects((previousProjects) =>
      previousProjects.map((item) =>
        item.id === activeProjectId
          ? { ...item, name: nextProject.name }
          : item,
      ),
    );
    setIsDirty(true);
    setSaveStatus("unsaved");
  }

  const handleSave = useCallback(async () => {
    if (!activeProjectId || !cvProject) return;

    const savedRevision = revision.current;
    setSaveStatus("saving");
    setError(null);

    try {
      await window.cvMaker.projects.save(activeProjectId, cvProject);
      
      setProjects((previousProjects) =>
        previousProjects.map((item) =>
          item.id === activeProjectId
            ? { ...item, updatedAt: new Date().toISOString() }
            : item,
        ),
      );

      if (revision.current === savedRevision) {
        setIsDirty(false);
        setSaveStatus("saved");
      }
    } catch (cause) {
      setSaveStatus("error");
      setError(cause instanceof Error ? cause.message : "Unable to save project.");
    }
  }, [activeProjectId, cvProject, isDirty]);

  useEffect(() => {
    if (!isDirty || !activeProjectId || !cvProject) return;

    const timeout = window.setTimeout(() => {
      void handleSave();
    }, 10000);

    return () => window.clearTimeout(timeout);
  }, [activeProjectId, cvProject, isDirty, handleSave]);

  async function handleDeleteProject(): Promise<boolean> {
    if (!activeProjectId || !cvProject) return false;

    setError(null);

    try {
      if (isDirty) {
        await handleSave();
      }

      await window.cvMaker.projects.delete(activeProjectId);

      setProjects((current) => 
        current.filter((item) => item.id !== activeProjectId)
      );
      setActiveProjectId(null);
      setCvProject(null);
      setIsDirty(false);
      setSaveStatus("saved");
      setActivePage("projects");

      return true;
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to delete project."
      );
      return false;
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
        <Group h="100%" px="md" gap="sm" justify="space-between">
          <Group>
            <Burger 
              opened={navbarOpen} 
              onClick={toggleNavbar}
              size="sm"
              aria-label={navbarOpen ? "Close navigation" : "Open navigation"}
            />
            <Title order={4}>CV Maker</Title>
          </Group>
          {activePage === "editor" && (
            <Button
              variant="subtle"
              onClick={() => setActivePage("projects")}
            >
              Return to projects
            </Button>
          )}
        </Group>
      </AppShell.Header>
      
      <SidePanel
        projects={projects}
        onProjectClick={handleOpenProject} 
        onNewProject={handleNewProject}
        creatingProject={creatingProject}
        selectedProjectId={activeProjectId ?? undefined}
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
            cvProject && (
              <div style={{ height: "calc(100dvh - 100px)", minHeight: 0 }}>
                <Allotment>
                  <Allotment.Pane minSize={320}>
                    <CvEditor 
                      project={cvProject}
                      onChange={handleEditorChange}
                      onDeleteProject={handleDeleteProject}
                      onSave={handleSave}
                      isDirty={isDirty}
                      saveStatus={saveStatus}
                    />
                  </Allotment.Pane>

                  <Allotment.Pane minSize={360}>
                    <CvPreview project={cvProject} />
                  </Allotment.Pane>
                </Allotment>
              </div>
            )
          )}
        </Stack>
      </AppShell.Main>
    </AppShell>
  )
}