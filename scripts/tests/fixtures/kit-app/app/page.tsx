import { Button } from "../components/kit/basic/Button";
import { Container, Stack } from "../components/kit/structure/Layout";
import { PageHeader } from "../components/kit/structure/PageHeader";

export default function Page() {
  return (
    <main>
      <Container>
        <Stack>
          <PageHeader title="Invoices" description="Three invoices are due this week." primary={<Button variant="primary">New invoice</Button>} />
          <p>Brightfield Studio owes $1,250.00, due on Friday.</p>
          <p>Harbour Foods owes $899.00, due on Monday.</p>
        </Stack>
      </Container>
    </main>
  );
}
