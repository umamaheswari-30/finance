import { useState } from "react";
import Sidebar from "./Sidebar";
import MobileNav from "./MobileNav";
import Header from "./Header";
import Dashboard from "../../pages/Dashboard";
import Transactions from "../../pages/Transactions";
import Budgets from "../../pages/Budgets";
import ExpenseDrawer from "../transactions/ExpenseDrawer";
import ConfirmModal from "../ui/ConfirmModal";
import ToastStack from "../ui/ToastStack";
import { useExpenses } from "../../context/ExpenseContext";
import { getCategory } from "../../data/categories";
import { formatCurrency } from "../../utils/formatters";

export default function AppShell() {
  const [activeView, setActiveView] = useState("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { addTransaction, updateTransaction, deleteTransaction } = useExpenses();

  function openAddDrawer() {
    setEditingTransaction(null);
    setDrawerOpen(true);
  }

  function openEditDrawer(transaction) {
    setEditingTransaction(transaction);
    setDrawerOpen(true);
  }

  function closeDrawer() {
    setDrawerOpen(false);
    setEditingTransaction(null);
  }

  function handleSubmit(data) {
    if (editingTransaction) {
      updateTransaction(editingTransaction.id, data);
    } else {
      addTransaction(data);
    }
    closeDrawer();
  }

  function confirmDelete() {
    if (deleteTarget) {
      deleteTransaction(deleteTarget.id);
      setDeleteTarget(null);
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-canvas">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((c) => !c)}
        onAdd={openAddDrawer}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header activeView={activeView} onAdd={openAddDrawer} />

        <main className="flex-1 overflow-y-auto pb-24 md:pb-4">
          {activeView === "overview" && <Dashboard onNavigate={setActiveView} />}
          {activeView === "transactions" && (
            <Transactions onEdit={openEditDrawer} onRequestDelete={setDeleteTarget} />
          )}
          {activeView === "budgets" && <Budgets />}
        </main>
      </div>

      <MobileNav activeView={activeView} onNavigate={setActiveView} onAdd={openAddDrawer} />

      <ExpenseDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        onSubmit={handleSubmit}
        editingTransaction={editingTransaction}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this transaction?"
        description={
          deleteTarget
            ? `“${deleteTarget.description}” (${getCategory(deleteTarget.category).label}, ${formatCurrency(
                deleteTarget.amount
              )}) will be permanently removed from your ledger.`
            : ""
        }
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ToastStack />
    </div>
  );
}
