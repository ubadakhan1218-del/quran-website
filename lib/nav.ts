export type NavItem = {
  href: string;
  label: string;
  icon: string;
  hint?: string;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Workspace",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: "layout-dashboard" },
      { href: "/chat", label: "AI Chat", icon: "messages-square" },
      { href: "/assistant", label: "My Assistant", icon: "bot" },
      { href: "/productivity", label: "Productivity", icon: "list-checks" },
    ],
  },
  {
    label: "Create",
    items: [
      { href: "/writing", label: "Writing Studio", icon: "pen-tool" },
      { href: "/creative", label: "Creative Studio", icon: "image" },
      { href: "/voice", label: "Voice Lab", icon: "audio-lines" },
    ],
  },
  {
    label: "Learn & Build",
    items: [
      { href: "/study", label: "Study Center", icon: "graduation-cap" },
      { href: "/code", label: "Coding Lab", icon: "code-2" },
      { href: "/research", label: "Research", icon: "search" },
      { href: "/documents", label: "Documents", icon: "file-text" },
      { href: "/quran", label: "Quran Studio", icon: "book-open" },
    ],
  },
  {
    label: "Account",
    items: [
      { href: "/achievements", label: "Achievements", icon: "trophy" },
      { href: "/pricing", label: "Plans", icon: "credit-card" },
      { href: "/settings", label: "Settings", icon: "settings" },
    ],
  },
];

export const ADMIN_NAV: NavItem = { href: "/admin", label: "Admin", icon: "shield" };

export const ALL_NAV = [
  ...NAV_GROUPS.flatMap((g) => g.items),
  ADMIN_NAV,
];
