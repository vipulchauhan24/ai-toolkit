import { Button } from "@kit/components/basic/Button";
import { IdentityTile } from "@kit/components/basic/IdentityTile";
import { TextLink } from "@kit/components/basic/TextLink";
import { ErrorPage } from "@kit/components/feedback/ErrorPage";
import { Case } from "./ui";

export default function ErrorPageMatrix() {
  return (
    <div className="grid grid-cols-1 gap-8">
      <Case label="not found">
        <div className="rounded-panel border border-border bg-page">
          <ErrorPage embedded kind="not-found" product={<><IdentityTile name="Northwind" size="sm" /> Northwind</>} action={<Button variant="primary">Go to overview</Button>} />
        </div>
      </Case>
      <Case label="server error, with an ID">
        <div className="rounded-panel border border-border bg-page">
          <ErrorPage embedded kind="server" reference="err_7Hc2Qx91" action={<Button variant="primary">Try again</Button>} secondary={<TextLink variant="standalone" href="#support">Contact support</TextLink>} />
        </div>
      </Case>
      <Case label="no access">
        <div className="rounded-panel border border-border bg-page">
          <ErrorPage embedded kind="no-access" action={<Button>Request access</Button>} secondary={<TextLink variant="standalone" href="#switch">Switch workspace</TextLink>} />
        </div>
      </Case>
    </div>
  );
}
