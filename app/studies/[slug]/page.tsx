import { notFound } from "next/navigation";
import StudyView from "@/components/StudyView";
import { getStudy, studies } from "@/lib/studies";

export function generateStaticParams() {
  return studies.map((study) => ({ slug: study.slug }));
}

export default async function StudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getStudy(slug);
  if (!study) notFound();
  return <StudyView study={study} />;
}
