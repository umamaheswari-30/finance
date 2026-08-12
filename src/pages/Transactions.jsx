import TransactionTable from "../components/transactions/TransactionTable";

export default function Transactions({ onEdit, onRequestDelete }) {
  return (
    <div className="px-4 sm:px-6 lg:px-8 pt-5 pb-8">
      <TransactionTable onEdit={onEdit} onRequestDelete={onRequestDelete} />
    </div>
  );
}
