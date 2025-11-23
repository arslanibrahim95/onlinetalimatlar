"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command as CommandPrimitive } from "cmdk";
import {
  File,
  Settings,
  Sun,
  Moon,
  Search as SearchIcon,
} from "lucide-react";
import { useTheme } from "next-themes"; // Assume next-themes is used or will be added

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface Instruction {
  id: string;
  code: string;
  title: string;
}

const CommandPalette = () => {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const { setTheme } = useTheme();
  const [instructions, setInstructions] = React.useState<Instruction[]>([]);

  // Toggle the menu when cmd+k is pressed
  React.useEffect(() => {
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", onKeydown);
    return () => document.removeEventListener("keydown", onKeydown);
  }, []);

  // Fetch instructions when the palette is opened
  React.useEffect(() => {
    if (open) {
      fetch("/api/instructions")
        .then((res) => res.json())
        .then((data) => setInstructions(data.instructions || []));
    }
  }, [open]);

  // Function to run a command and close the palette
  const runCommand = React.useCallback((command: () => unknown) => {
    setOpen(false);
    command();
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="overflow-hidden p-0 shadow-lg">
        <CommandPrimitive className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5">
          <div className="flex items-center border-b px-3" cmdk-input-wrapper="">
            <SearchIcon className="mr-2 shrink-0 opacity-50" />
            <CommandPrimitive.Input
              className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Bir komut yazın veya arama yapın..."
            />
          </div>
          <CommandPrimitive.List>
            <CommandPrimitive.Empty>Sonuç bulunamadı.</CommandPrimitive.Empty>
            <CommandPrimitive.Group heading="Öneriler">
              <CommandPrimitive.Item
                onSelect={() => runCommand(() => router.push("/dashboard/instructions"))}
              >
                <File className="mr-2" />
                <span>Tüm Talimatlar</span>
              </CommandPrimitive.Item>
              <CommandPrimitive.Item
                onSelect={() => runCommand(() => router.push("/dashboard/settings"))}
              >
                <Settings className="mr-2" />
                <span>Ayarlar</span>
              </CommandPrimitive.Item>
            </CommandPrimitive.Group>
            <CommandPrimitive.Group heading="Tema">
              <CommandPrimitive.Item onSelect={() => runCommand(() => setTheme("light"))}>
                <Sun className="mr-2" />
                Gündüz Modu
              </CommandPrimitive.Item>
              <CommandPrimitive.Item onSelect={() => runCommand(() => setTheme("dark"))}>
                <Moon className="mr-2" />
                Gece Modu
              </CommandPrimitive.Item>
            </CommandPrimitive.Group>
            {instructions.length > 0 && (
              <CommandPrimitive.Group heading="Talimatlar">
                {instructions.map((instruction) => (
                  <CommandPrimitive.Item
                    key={instruction.id}
                    onSelect={() =>
                      runCommand(() => router.push(`/dashboard/instructions/${instruction.id}/modern`))
                    }
                    value={`${instruction.title} ${instruction.code}`}
                  >
                    <File className="mr-2" />
                    <span>{instruction.title}</span>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {instruction.code}
                    </span>
                  </CommandPrimitive.Item>
                ))}
              </CommandPrimitive.Group>
            )}
          </CommandPrimitive.List>
        </CommandPrimitive>
      </DialogContent>
    </Dialog>
  );
};

export default CommandPalette;
