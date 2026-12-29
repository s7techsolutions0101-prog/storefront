import { createFileRoute } from "@tanstack/react-router";
import { ContentSections } from "@/components/common/ContentSections";
import { PageHero } from "@/components/common/PageHero";

export const Route = createFileRoute("/about")({ component: Page });

function Page() {
  const page = window.CONTENT.pages.about;
  return (
    <>
      <PageHero eyebrow={window.CONTENT.site.name} title={page.title} image={window.CONTENT.images["farm-sunset"]} />
      <ContentSections sections={page.sections} />
    </>
  );
}
