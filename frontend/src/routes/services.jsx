import { createFileRoute } from "@tanstack/react-router";
import { ContentSections } from "@/components/common/ContentSections";
import { PageHero } from "@/components/common/PageHero";

export const Route = createFileRoute("/services")({ component: Page });

function Page() {
  const page = window.CONTENT.pages.services;
  return (
    <>
      <PageHero eyebrow={window.CONTENT.site.name} title={page.title} image={window.CONTENT.images["bottling"]} />
      <ContentSections sections={page.sections} />
    </>
  );
}
