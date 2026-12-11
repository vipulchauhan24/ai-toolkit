import { notFound } from "next/navigation";
import { SAMPLE_STATES, type SampleState } from "@kit/templates/screen-state";
import { look } from "../../../matrix/look";
import { Preview } from "../../../previews/preview";
import { titles } from "../../../previews/titles";

type Props = {
  params: Promise<{ template: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props) {
  const { template } = await params;
  return { title: `${titles[template] ?? "Template"} | UI kit lab` };
}

/** A template as a whole screen, in the state ?state= names (filled by default), dealt like a matrix page. */
export default async function TemplatePage({ params, searchParams }: Props) {
  const { template } = await params;
  if (!titles[template]) notFound();
  const query = await searchParams;
  const one = (key: string) => (Array.isArray(query[key]) ? query[key][0] : query[key]);
  const asked = one("state");
  const state: SampleState = SAMPLE_STATES.includes(asked as SampleState) ? (asked as SampleState) : "filled";
  return (
    <div data-density={one("density") === "compact" ? "compact" : undefined}>
      <style>{look({ palette: one("palette"), radius: one("radius") })}</style>
      <Preview name={template} state={state} />
    </div>
  );
}
