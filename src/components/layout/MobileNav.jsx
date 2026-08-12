import { LayoutDashboard, Receipt, PiggyBank, Plus } from "lucide-react";

const NAV = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "transactions", label: "Ledger", icon: Receipt },
  { id: "budgets", label: "Budgets", icon: PiggyBank },
];

export default function MobileNav({ activeView, onNavigate, onAdd }) {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-forest-700 border-t border-white/10 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around h-16 px-2 relative">
        {NAV.slice(0, 2).map((item) => (
          <TabButton key={item.id} item={item} active={activeView === item.id} onClick={() => onNavigate(item.id)} />
        ))}

        <button
          onClick={onAdd}
          className="relative -top-5 size-14 rounded-full bg-gold text-forest-700 flex items-center justify-center shadow-pop border-4 border-canvas"
          aria-label="Add transaction"
        >
          <Plus className="size-6" strokeWidth={2.5} />
        </button>

        {NAV.slice(2).map((item) => (
          <TabButton key={item.id} item={item} active={activeView === item.id} onClick={() => onNavigate(item.id)} />
        ))}
      </div>
    </nav>
  );
}

function TabButton({ item, active, onClick }) {
  const Icon = item.icon;
  return (
    <button
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`flex flex-col items-center justify-center gap-1 w-16 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
        active ? "text-gold" : "text-white/50"
      }`}
    >
      <Icon className="size-5" strokeWidth={2} />
      {item.label}
    </button>
  );
}
