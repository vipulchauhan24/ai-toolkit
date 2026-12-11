import Link from "next/link";
import { matrices } from "../matrix/registry";
import { titles } from "../previews/titles";

export default function Index() {
  const groups = Object.entries(matrices).reduce<Record<string, [string, string][]>>((all, [name, { title, group }]) => {
    (all[group] ??= []).push([name, title]);
    return all;
  }, {});
  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-8 px-(--page-pad) py-8">
      <h1 className="text-title font-semibold">UI kit lab</h1>
      <p className="max-w-reading text-text-muted">Every component of the kit in every variant, size and state. Add ?density=compact, ?radius=sharp|soft|round or ?palette=&lt;id&gt; to a matrix page to see it dealt differently.</p>
      <section className="flex flex-col gap-2" aria-label="specimen">
        <h2 className="text-lead font-semibold">Specimen</h2>
        <p className="max-w-reading text-text-muted">One screen of the key parts. <code className="font-mono">pnpm specimen</code> exports it as the static page in <code className="font-mono">shared/kit/specimen/</code>.</p>
        <Link className="text-link underline underline-offset-2" href="/specimen">
          Open the specimen
        </Link>
      </section>
      <section className="flex flex-col gap-2" aria-label="templates">
        <h2 className="text-lead font-semibold">Templates</h2>
        <p className="max-w-reading text-text-muted">Whole screens in the app shell, each in its four states: add ?state=empty, loading or error.</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {Object.entries(titles).map(([name, title]) => (
            <li key={name}>
              <Link className="text-link underline underline-offset-2" href={`/templates/${name}`}>
                {title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {Object.entries(groups).map(([group, items]) => (
        <section key={group} className="flex flex-col gap-2" aria-label={group}>
          <h2 className="text-lead font-semibold capitalize">{group}</h2>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {items.map(([name, title]) => (
              <li key={name} className="flex flex-wrap items-center gap-x-3">
                <Link className="text-link underline underline-offset-2" href={`/matrix/${name}`}>
                  {title}
                </Link>
                {(matrices[name]?.open ?? []).map((kase) => (
                  <Link key={kase} className="text-meta text-text-muted underline underline-offset-2" href={`/matrix/${name}?open=${kase}`}>
                    {kase} open
                  </Link>
                ))}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
