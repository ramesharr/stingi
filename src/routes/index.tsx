import { createFileRoute } from "@tanstack/react-router";
import { App, type Tab } from "@/components/app";

const TABS: Tab[] = ["flyers", "items", "list", "grok"];

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>) => {
    const tab = TABS.includes(search.tab as Tab) ? (search.tab as Tab) : "flyers";
    return { tab };
  },
  component: Home,
});

function Home() {
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <App
      tab={tab}
      onTab={(next) => {
        void navigate({ search: { tab: next }, replace: true });
      }}
    />
  );
}
