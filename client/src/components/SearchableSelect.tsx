import { cn } from "cn";
import { ChevronsUpDown } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Button } from "./ui/button";
import { Field, FieldLabel } from "./ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./ui/command";

type SearchableSelectProps<Item extends { id: number }> = {
  label: string;
  items: Item[];
  selectedId: number | undefined;
  nameOf: (item: Item) => string;
  // Shown greyed after the name, and searchable too (e.g. the area)
  detailOf: (item: Item) => string;
  placeholder: string;
  searchPlaceholder: string;
  emptyText: string;
  onChange: (item: Item) => void;
};

// A select you can type into, so it stays usable with hundreds of options
export const SearchableSelect = <Item extends { id: number }>({
  label,
  items,
  selectedId,
  nameOf,
  detailOf,
  placeholder,
  searchPlaceholder,
  emptyText,
  onChange,
}: SearchableSelectProps<Item>) => {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const selected = items.find((item) => item.id === selectedId);

  const select = (item: Item) => {
    onChange(item);
    setIsOpen(false);
  };

  // The best match is first, so a new search starts from the top of the list
  const scrollToTop = () => listRef.current?.scrollTo({ top: 0 });

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            variant="outline"
            role="combobox"
            aria-expanded={isOpen}
            className="w-full justify-between font-normal"
          >
            <span
              className={cn("truncate", !selected && "text-muted-foreground")}
            >
              {selected
                ? `${nameOf(selected)} (${detailOf(selected)})`
                : placeholder}
            </span>
            <ChevronsUpDown className="opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-(--radix-popover-trigger-width) min-w-64 p-0"
        >
          <Command>
            <CommandInput
              placeholder={searchPlaceholder}
              onValueChange={scrollToTop}
            />
            <CommandList ref={listRef}>
              <CommandEmpty>{emptyText}</CommandEmpty>
              <CommandGroup>
                {items.map((item) => (
                  <CommandItem
                    key={item.id}
                    // The id keeps two options with the same name and detail apart
                    value={`${nameOf(item)} ${detailOf(item)} ${item.id}`}
                    data-checked={item.id === selectedId}
                    onSelect={() => select(item)}
                  >
                    <span className="truncate">{nameOf(item)}</span>
                    <span className="text-xs text-muted-foreground">
                      {detailOf(item)}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </Field>
  );
};
