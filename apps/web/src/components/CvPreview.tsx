import type { CvProject, CvSection } from "@cvmaker/cv-core";
import { 
  Stack,
  Text,
  Title,
  ActionIcon,
  Group,
} from "@mantine/core";
import "./CvPreview.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { IconZoomOut, IconZoomIn, IconZoomReset } from '@tabler/icons-react';

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2;
const ZOOM_STEP = 0.1;

type Props = {
  project: Readonly<CvProject>;
};

function hasContent(section: CvSection): boolean {
  switch (section.type) {
    case "summary":
      return section.items.some((item) => item.content.trim());
    case "experience":
      return section.items.some((item) =>
        [item.role, item.company, item.description].some((value) => value.trim()),
      );
    case "education":
      return section.items.some((item) =>
        [item.degree, item.institution, item.description ?? ""].some((value) => value.trim()),
      );
    case "skills":
      return section.items.some((item) => item.name.trim());
    case "projects":
      return section.items.some((item) =>
        [item.title, item.description].some((value) => value.trim()),
      );
    case "languages":
      return section.items.some((item) =>
        [item.name, item.proficiency].some((value) => value.trim()),
      );
    case "custom":
      return section.items.some((item) =>
        [item.label, item.content].some((value) => value.trim()),
      );
  }
}

function SectionContent({ section }: Readonly<{ section: CvSection }>) {
  switch (section.type) {
    case "summary":
      return section.items.map((item) => (
        <Text key={item.id} className="cv-page__body">
          {item.content}
        </Text>
      ));

    case "experience":
      return section.items.map((item) => (
        <div className="cv-page__entry" key={item.id}>
          <div className="cv-page__entry-heading">
            <strong>{item.role}</strong>
            <span>
              {[item.startDate, item.endDate].filter(Boolean).join(" – ")}
            </span>
          </div>
          <Text size="sm">{item.company}</Text>
          {item.description && (
            <Text className="cv-page__body">{item.description}</Text>
          )}
        </div>
      ));

    case "education":
      return section.items.map((item) => (
        <div className="cv-page__entry" key={item.id}>
          <div className="cv-page__entry-heading">
            <strong>{item.degree}</strong>
            <span>
              {[item.startDate, item.endDate].filter(Boolean).join(" – ")}
            </span>
          </div>
          <Text size="sm">{item.institution}</Text>
          {item.description && (
            <Text className="cv-page__body">{item.description}</Text>
          )}
        </div>
      ));

    case "skills":
      return (
        <ul className="cv-page__list">
          {section.items
            .filter((item) => item.name.trim())
            .map((item) => <li key={item.id}>{item.name}</li>)}
        </ul>
      );

    case "projects":
      return section.items.map((item) => (
        <div className="cv-page__entry" key={item.id}>
          <strong>{item.title}</strong>
          {item.description && (
            <Text className="cv-page__body">{item.description}</Text>
          )}
          {item.link && <Text size="sm">{item.link}</Text>}
        </div>
      ));

    case "languages":
      return (
        <ul className="cv-page__list">
          {section.items
            .filter((item) => item.name.trim())
            .map((item) => (
              <li key={item.id}>
                {item.name}
                {item.proficiency && ` — ${item.proficiency}`}
              </li>
            ))}
        </ul>
      );

    case "custom":
      return section.items.map((item) => (
        <div className="cv-page__entry" key={item.id}>
          {item.label && <strong>{item.label}</strong>}
          {item.content && (
            <Text className="cv-page__body">{item.content}</Text>
          )}
        </div>
      ));
  }
}

export default function CvPreview({ project }: Readonly<Props>) {
  const stageRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [autoFit, setAutoFit] = useState(true);
  const [pageDimensions, setPageDimensions] = useState({ 
    width: 0, 
    height: 0, 
  });

  const measureAndFit = useCallback((forceFit = false) => {
    const stage = stageRef.current;
    const page = pageRef.current;

    if (!stage || !page) return;

    const width = page.offsetWidth;
    const height = page.offsetHeight;

    if (width === 0 || height === 0) return;

    setPageDimensions((current) =>
      current.width === width && current.height === height
        ? current
        : { width, height },
    );

    if (!autoFit && !forceFit) return;

    const availableWidth = stage.clientWidth - 48;
    const availableHeight = stage.clientHeight - 32;

    if (availableWidth <= 0 || availableHeight <= 0) return;

    const fittedZoom = Math.min(
      availableWidth / width,
      availableHeight / height,
      MAX_ZOOM,
    );

    setZoom(Math.max(0.01, fittedZoom));
  }, [autoFit]);

  useEffect(() => {
    const stage = stageRef.current;
    const page = pageRef.current;

    if (!stage || !page) return;

    const observer = new ResizeObserver(() => measureAndFit());
    observer.observe(stage);
    observer.observe(page);
    measureAndFit();

    return () => observer.disconnect();
  }, [measureAndFit]);

  function changeZoom(amount: number) {
    setAutoFit(false);
    setZoom((current) =>
      Math.min(
        MAX_ZOOM,
        Math.max(MIN_ZOOM, Math.round((current + amount) * 100) / 100),
      ),
    );
  }

  function fitToView() {
    setAutoFit(true);
    measureAndFit(true);
  }

  const pageSize =
    project.page.size === "A4"
      ? { width: "210mm", minHeight: "297mm" }
      : { width: "8.5in", minHeight: "11in" };

  return (
    <div className="cv-preview">
      <Group
        className="cv-preview__toolbar"
        gap="xs"
        role="group"
        aria-label="Preview zoom controls"
      >
        <ActionIcon
          variant="default"
          aria-label="Zoom out"
          disabled={zoom <= MIN_ZOOM}
          onClick={() => changeZoom(-ZOOM_STEP)}
        >
          <IconZoomOut stroke={2} />
        </ActionIcon>

        <Text size="sm" className="cv-preview__zoom-value">
          {Math.round(zoom * 100)}%
        </Text>

        <ActionIcon
          variant="default"
          aria-label="Zoom in"
          disabled={zoom >= MAX_ZOOM}
          onClick={() => changeZoom(ZOOM_STEP)}
        >
          <IconZoomIn stroke={2} />
        </ActionIcon>

        <ActionIcon
          variant="default"
          aria-label="Fit to view"
          disabled={autoFit}
          aria-pressed={autoFit}
          onClick={fitToView}
        >
          <IconZoomReset stroke={2} />
        </ActionIcon>
      </Group>

      <div ref={stageRef} className="cv-preview__stage">
        <div
          className="cv-preview__canvas"
          style={{
            width: pageDimensions.width * zoom,
            height: pageDimensions.height * zoom,
          }}
        >
          <div
            className="cv-page"
            ref={pageRef}
            style={{
              ...pageSize,
              padding: `${project.page.marginsMm.top}mm ${project.page.marginsMm.right}mm ${project.page.marginsMm.bottom}mm ${project.page.marginsMm.left}mm`,
              fontFamily: project.style.fontFamily,
              fontSize: `${project.style.fontSizePt}pt`,
              lineHeight: project.style.lineHeight,
              color: project.style.textColor,
              transform: `scale(${zoom})`,
            }}
          >
            <header className="cv-page__header">
              <Title
                order={1}
                className="cv-page__name"
                style={{ color: project.style.accentColor }}
              >
                {project.personalInfo.fullName}
              </Title>

              {project.personalInfo.headline && (
                <Text size="lg">{project.personalInfo.headline}</Text>
              )}

              <Text size="sm" c="dimmed">
                {[
                  project.personalInfo.email,
                  project.personalInfo.phone,
                  project.personalInfo.location,
                  project.personalInfo.website,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
            </header>

            <Stack gap="md">
              {project.sections
                .filter((section) => section.visible && hasContent(section))
                .map((section) => (
                  <section className="cv-page__section" key={section.id}>
                    <Title
                      order={2}
                      className="cv-page__section-title"
                      style={{ color: project.style.accentColor }}
                    >
                      {section.title}
                    </Title>
                    <SectionContent section={section} />
                  </section>
                ))}
            </Stack>
          </div>
        </div>
        </div>
      </div>
  );
}