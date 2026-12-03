import Link from "next/link";
import { matrices } from "../matrix/registry";

export default function Index() {
  const groups = Object.entries(matrices).reduce<Record<string, [string, string][]>>((all, [name, { title, group }]) => {
    (all[group] ??= []).push([name, title]);
    return all;
  }, {});
  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-8 px-(--page-pad) py-8">
      <h1 className="text-title font-semibold">UI kit lab</h1>
      <p className="max-w-reading text-text-muted">Every component of the kit in every variant, size and state. Add ?density=compact, ?radius=sharp|soft|round or ?palette=&lt;id&gt; to a matrix page to see it dealt differently.</p>
      {Object.entries(groups).map(([group, items]) => (
        <section key={group} className="flex flex-col gap-2" aria-label={group}>
          <h2 className="text-lead font-semibold capitalize">{group}</h2>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {items.map(([name, title]) => (
              <li key={name}>
                <Link className="text-link underline underline-offset-2" href={`/matrix/${name}`}>
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
