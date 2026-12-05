import type { CvProject, CvSection } from "@cvmaker/cv-core";
import { Stack, Text, Title } from "@mantine/core";
import "./CvPreview.css";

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
  const pageSize =
    project.page.size === "A4"
      ? { width: "210mm", minHeight: "297mm" }
      : { width: "8.5in", minHeight: "11in" };

  return (
    <div className="cv-preview">
      <div
        className="cv-page"
        style={{
          ...pageSize,
          padding: `${project.page.marginsMm.top}mm ${project.page.marginsMm.right}mm ${project.page.marginsMm.bottom}mm ${project.page.marginsMm.left}mm`,
          fontFamily: project.style.fontFamily,
          fontSize: `${project.style.fontSizePt}pt`,
          lineHeight: project.style.lineHeight,
          color: project.style.textColor,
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
  );
}