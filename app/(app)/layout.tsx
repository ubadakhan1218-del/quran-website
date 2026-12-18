import { redirect } from "next/navigation";
import { currentUser, publicUser } from "@/lib/auth";
import { usageSummary } from "@/lib/usage";
import { isAiConfigured } from "@/lib/ai";
import { UserProvider } from "@/components/shell/UserProvider";
import { AppShell } from "@/components/shell/AppShell";

export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const usage = await usageSummary(user);

  return (
    <UserProvider
      initialUser={publicUser(user) as never}
      initialUsage={usage}
      aiReady={isAiConfigured()}
    >
      <AppShell>{children}</AppShell>
    </UserProvider>
  );
}
