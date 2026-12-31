import { BrainCircuit, Factory, Globe, Sprout } from "lucide-react";

const ICONS = {
  agriculture: Sprout,
  industry: Factory,
  information: Globe,
  intelligence: BrainCircuit,
} as const;

interface RevolutionIconProps {
  name: keyof typeof ICONS;
}

export function RevolutionIcon({ name }: RevolutionIconProps) {
  const Icon = ICONS[name];
  return (
    <Icon
      aria-hidden="true"
      strokeWidth={1.75}
      className="mr-2 inline-block size-[1em] -translate-y-[0.08em] align-middle text-amber-500"
    />
  );
}
