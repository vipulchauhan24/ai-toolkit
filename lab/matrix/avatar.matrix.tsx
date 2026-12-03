import { Avatar, AvatarGroup } from "@kit/components/basic/Avatar";
import { Case, Row, Section } from "./ui";

const team = [{ name: "Imani Okafor" }, { name: "Joaquín Reyes" }, { name: "Priya Raman" }, { name: "Tomasz Wiśniewski" }, { name: "Elin Sørensen" }, { name: "Marcus Bell" }];

export default function AvatarMatrix() {
  return (
    <>
      <Section title="Initials" note="A pale tint that is the person's on every screen.">
        <Row>
          {team.map((p) => (
            <Case key={p.name} label={p.name}>
              <Avatar name={p.name} />
            </Case>
          ))}
        </Row>
      </Section>
      <Section title="Sizes and presence">
        <Row>
          <Avatar name="Imani Okafor" size="sm" />
          <Avatar name="Imani Okafor" size="md" />
          <Avatar name="Imani Okafor" size="lg" />
          <Avatar name="Joaquín Reyes" presence="online" />
          <Avatar name="Priya Raman" presence="away" />
          <Avatar name="Marcus Bell" presence="busy" />
          <Avatar name="Elin Sørensen" presence="offline" />
        </Row>
      </Section>
      <Section title="Group" note="The rest are counted, never dropped silently.">
        <Row>
          <AvatarGroup people={team.slice(0, 3)} />
          <AvatarGroup people={team} max={4} />
          <AvatarGroup people={team} max={3} size="lg" />
        </Row>
      </Section>
    </>
  );
}
