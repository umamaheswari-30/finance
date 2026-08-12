import { ToastProvider } from "./context/ToastContext";
import { ExpenseProvider } from "./context/ExpenseContext";
import AppShell from "./components/layout/AppShell";

export default function App() {
  return (
    <ToastProvider>
      <ExpenseProvider>
        <AppShell />
      </ExpenseProvider>
    </ToastProvider>
  );
}
