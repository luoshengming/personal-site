"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Command } from "cmdk";
import { Copy, ExternalLink, Moon, Search, Sun } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { toast } from "sonner";

import { siteConfig } from "@/config/site";

const itemClass =
  "flex cursor-default items-center gap-2 rounded-md px-2 py-2 text-sm text-foreground outline-none data-[selected=true]:bg-muted data-[selected=true]:text-foreground";

const groupClass =
  "[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[0.62rem] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.18em] [&_[cmdk-group-heading]]:text-muted-foreground";

export function CommandPaletteDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const run = (action: () => void) => {
    onOpenChange(false);
    action();
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("当前链接已复制");
    } catch {
      toast.error("复制失败，请手动复制地址栏");
    }
  };

  const jumpTo = (id: string) => {
    if (window.location.pathname !== "/") {
      router.push("/");
      window.setTimeout(() => {
        document
          .getElementById(id)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
      return;
    }

    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-[18%] z-50 w-[min(92vw,36rem)] -translate-x-1/2 overflow-hidden rounded-xl border border-border/80 bg-popover text-popover-foreground shadow-2xl outline-none">
          <Dialog.Title className="sr-only">命令面板</Dialog.Title>
          <Dialog.Description className="sr-only">
            搜索并执行站内导航、链接和主题操作
          </Dialog.Description>
          <Command label="命令面板">
            <Command.Input
              autoFocus
              placeholder="搜索命令…"
              className="h-12 w-full border-b border-border/70 bg-transparent px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            <Command.List
              label="命令列表"
              className="max-h-80 overflow-y-auto p-2"
            >
              <Command.Empty className="px-3 py-8 text-center text-sm text-muted-foreground">
                没有匹配的命令
              </Command.Empty>

              <Command.Group heading="导航" className={groupClass}>
                <Command.Item
                  className={itemClass}
                  onSelect={() => run(() => jumpTo("work"))}
                >
                  <Search className="size-4 text-muted-foreground" />
                  跳到项目
                </Command.Item>
                <Command.Item
                  className={itemClass}
                  onSelect={() => run(() => jumpTo("github"))}
                >
                  <Search className="size-4 text-muted-foreground" />
                  跳到 GitHub 最近更新
                </Command.Item>
                <Command.Item
                  className={itemClass}
                  onSelect={() => run(() => jumpTo("about"))}
                >
                  <Search className="size-4 text-muted-foreground" />
                  跳到关于
                </Command.Item>
                <Command.Item
                  className={itemClass}
                  onSelect={() => run(() => router.push("/"))}
                >
                  <Search className="size-4 text-muted-foreground" />
                  回到首页
                </Command.Item>
              </Command.Group>

              <Command.Separator className="my-1 h-px bg-border/70" />

              <Command.Group heading="链接" className={groupClass}>
                <Command.Item
                  className={itemClass}
                  onSelect={() =>
                    run(() =>
                      window.open(
                        siteConfig.author.github,
                        "_blank",
                        "noreferrer",
                      ),
                    )
                  }
                >
                  <ExternalLink className="size-4 text-muted-foreground" />
                  打开 GitHub
                </Command.Item>
                {siteConfig.siblings.map((sibling) => (
                  <Command.Item
                    key={sibling.href}
                    className={itemClass}
                    onSelect={() =>
                      run(() =>
                        window.open(sibling.href, "_blank", "noreferrer"),
                      )
                    }
                  >
                    <ExternalLink className="size-4 text-muted-foreground" />
                    打开 {sibling.label} 站点
                  </Command.Item>
                ))}
              </Command.Group>

              <Command.Separator className="my-1 h-px bg-border/70" />

              <Command.Group heading="操作" className={groupClass}>
                <Command.Item
                  className={itemClass}
                  onSelect={() => run(copyLink)}
                >
                  <Copy className="size-4 text-muted-foreground" />
                  复制当前链接
                </Command.Item>
                <Command.Item
                  className={itemClass}
                  onSelect={() =>
                    run(() => setTheme(isDark ? "light" : "dark"))
                  }
                >
                  {isDark ? (
                    <Sun className="size-4 text-muted-foreground" />
                  ) : (
                    <Moon className="size-4 text-muted-foreground" />
                  )}
                  切换到{isDark ? "浅色" : "深色"}模式
                </Command.Item>
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
