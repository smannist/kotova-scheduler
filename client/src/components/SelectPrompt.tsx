import { Search } from "lucide-react";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./ui/empty";

type SelectPromptProps = { title: string; description: string };

// Shown in a tab until something is picked, so nothing loads before that
export const SelectPrompt = ({ title, description }: SelectPromptProps) => (
  <Empty className="border border-dashed p-6">
    <EmptyHeader>
      <EmptyMedia variant="icon">
        <Search />
      </EmptyMedia>
      <EmptyTitle>{title}</EmptyTitle>
      <EmptyDescription>{description}</EmptyDescription>
    </EmptyHeader>
  </Empty>
);
