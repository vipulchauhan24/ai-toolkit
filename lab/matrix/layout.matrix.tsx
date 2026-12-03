import { Cluster, Container, Grid, Stack } from "@kit/components/structure/Layout";
import { Section } from "./ui";

const box = "rounded-panel border border-border bg-surface px-3 py-2 text-meta text-text-muted";

function Boxes({ n }: { n: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className={box}>
          Block {i + 1}
        </div>
      ))}
    </>
  );
}

export default function LayoutMatrix() {
  return (
    <>
      <Section title="Container" note="form 624px, reading 864px, page 1208px, full. Centred, with the canvas gutter.">
        <div className="flex flex-col gap-3 rounded-panel bg-surface-raised py-3">
          {(["form", "reading", "page", "full"] as const).map((size) => (
            <Container key={size} size={size}>
              <div className={box}>{size}</div>
            </Container>
          ))}
        </div>
      </Section>
      <Section title="Stack" note="sm 8px, md 16px, panel (the density gap), section (the density section gap).">
        <Grid columns={4}>
          {(["sm", "md", "panel", "section"] as const).map((gap) => (
            <Stack key={gap} gap={gap}>
              <span className="text-meta text-text-muted">{gap}</span>
              <Boxes n={3} />
            </Stack>
          ))}
        </Grid>
      </Section>
      <Section title="Cluster" note="Wraps. A row of buttons, a title row, a set of filters.">
        <Cluster justify="between">
          <Boxes n={3} />
        </Cluster>
        <Cluster justify="end" gap="md">
          <Boxes n={2} />
        </Cluster>
      </Section>
      <Section title="Grid" note="The column count follows the number of items. It folds on a phone.">
        {([1, 2, 3, 4, 6] as const).map((columns) => (
          <Stack key={columns} gap="sm">
            <span className="text-meta text-text-muted">{columns} columns</span>
            <Grid columns={columns}>
              <Boxes n={columns} />
            </Grid>
          </Stack>
        ))}
      </Section>
    </>
  );
}
