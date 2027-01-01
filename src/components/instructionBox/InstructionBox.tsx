import { Icon } from "@iconify/react";

interface InstructionBoxProps {
  id: string;
  sections: readonly { title: string; body: string }[];
}

/**
 * Visible instructions for fields that need more than a short input caption.
 * Pass localized headings and text, and reference the box from the relevant fields.
 *
 * @example
 * <InstructionBox id={helpId} sections={[{ title: "Round order", body: orderHelp }]} />
 */
export function InstructionBox({ id, sections }: InstructionBoxProps) {
  return (
    <div
      id={id}
      className="flex gap-2.5 rounded-lg border border-accent bg-[color-mix(in_srgb,var(--color-accent)_8%,var(--color-bg-secondary))] p-3"
    >
      <Icon
        icon="ri:information-line"
        aria-hidden="true"
        className="mt-0.5 size-5 shrink-0 text-accent"
      />
      <dl className="min-w-0 space-y-2 text-sm wrap-anywhere">
        {sections.map(({ title, body }) => (
          <div key={title}>
            <dt className="font-semibold text-primary">{title}</dt>
            <dd className="text-secondary">{body}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
