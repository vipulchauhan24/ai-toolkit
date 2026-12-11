"use client";

import { useState } from "react";
import { MembersList, type Member } from "@kit/components/data/MembersList";
import { Case, Section } from "./ui";

const roles = [
  { value: "owner", label: "Owner" },
  { value: "admin", label: "Admin" },
  { value: "member", label: "Member" },
  { value: "viewer", label: "Viewer" },
];

const start: Member[] = [
  { id: "m1", name: "Imani Okafor", email: "imani@northwind-freight.test", role: "owner", you: true, meta: "Last active today" },
  { id: "m2", name: "Tomás Ferreira", email: "tomas@northwind-freight.test", role: "admin", meta: "Last active yesterday" },
  { id: "m3", name: "Aiko Tanaka", email: "aiko@northwind-freight.test", role: "member", meta: "Last active 3 days ago" },
  { id: "i1", name: "lars@northwind-freight.test", email: "lars@northwind-freight.test", role: "viewer", invited: true, meta: "Invited 2 days ago" },
];

export default function MembersListMatrix() {
  const [members, setMembers] = useState(start);
  return (
    <>
      <Section title="Members list" note="Each person with their role and, for an admin, a role menu and row actions. You cannot change your own role here. Invites wait with resend and revoke.">
        <div className="grid grid-cols-1 gap-8">
          <Case label="an admin's view">
            <MembersList
              label="Members of Northwind Freight"
              members={members}
              roles={roles}
              canManage
              onRoleChange={(id, role) => setMembers((all) => all.map((m) => (m.id === id ? { ...m, role } : m)))}
              onRemove={(m) => setMembers((all) => all.filter((x) => x.id !== m.id))}
              onResend={() => undefined}
            />
          </Case>
          <Case label="read only">
            <MembersList label="Members of Northwind Freight" members={start} roles={roles} />
          </Case>
          <Case label="loading">
            <MembersList label="Members of Northwind Freight" members={[]} roles={roles} loading />
          </Case>
        </div>
      </Section>
    </>
  );
}
