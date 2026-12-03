import { notFound } from "next/navigation";
import { ThemeSwitch } from "@kit/components/foundations/ThemeSwitch";
import { matrices } from "../../../matrix/registry";
import { look } from "../../../matrix/look";

type Props = {
  params: Promise<{ component: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props) {
  const { component } = await params;
  return { title: `${matrices[component]?.title ?? "Matrix"} | UI kit lab` };
}

export default async function MatrixPage({ params, searchParams }: Props) {
  const { component } = await params;
  const entry = matrices[component];
  if (!entry) notFound();
  const query = await searchParams;
  const one = (key: string) => (Array.isArray(query[key]) ? query[key][0] : query[key]);
  const density = one("density") === "compact" ? "compact" : undefined;
  const Matrix = entry.component;
  return (
    <div data-density={density}>
      <style>{look({ palette: one("palette"), radius: one("radius") })}</style>
      <main className="mx-auto flex w-full max-w-page flex-col gap-8 px-(--page-pad) py-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-title font-semibold">{entry.title}</h1>
          <ThemeSwitch />
        </header>
        <Matrix open={one("open")} />
      </main>
    </div>
  );
}
