const statusClasses: Record<string, string> = {
  active: "bg-[#e8f4ff] text-[#075985] ring-[#a8d7f4] dark:bg-[#123247] dark:text-[#8dcfff] dark:ring-[#28658a]",
  open: "bg-[#e8f4ff] text-[#075985] ring-[#a8d7f4] dark:bg-[#123247] dark:text-[#8dcfff] dark:ring-[#28658a]",
  confirmed: "bg-[#e8f4ff] text-[#075985] ring-[#a8d7f4] dark:bg-[#123247] dark:text-[#8dcfff] dark:ring-[#28658a]",
  dispatched: "bg-[#e7f7fb] text-[#075b70] ring-[#a4dce8] dark:bg-[#153746] dark:text-[#83ddf3] dark:ring-[#28677b]",
  completed: "bg-[#e9f8ef] text-[#176b3a] ring-[#a9d8b8] dark:bg-[#153b2a] dark:text-[#9be7b4] dark:ring-[#2b7650]",
  delivered: "bg-[#e9f8ef] text-[#176b3a] ring-[#a9d8b8] dark:bg-[#153b2a] dark:text-[#9be7b4] dark:ring-[#2b7650]",
  paid: "bg-[#e9f8ef] text-[#176b3a] ring-[#a9d8b8] dark:bg-[#153b2a] dark:text-[#9be7b4] dark:ring-[#2b7650]",
  valid: "bg-[#e9f8ef] text-[#176b3a] ring-[#a9d8b8] dark:bg-[#153b2a] dark:text-[#9be7b4] dark:ring-[#2b7650]",
  pending: "bg-[#fff4d6] text-[#8a5200] ring-[#f2ce75] dark:bg-[#443319] dark:text-[#ffd27a] dark:ring-[#8a652b]",
  unpaid: "bg-[#fff4d6] text-[#8a5200] ring-[#f2ce75] dark:bg-[#443319] dark:text-[#ffd27a] dark:ring-[#8a652b]",
  refund_pending: "bg-[#f3edff] text-[#6437a3] ring-[#d2bdf7] dark:bg-[#332449] dark:text-[#d4b8ff] dark:ring-[#694d91]",
  failed: "bg-[#fff0ef] text-[#a12b24] ring-[#efb0aa] dark:bg-[#442524] dark:text-[#ffaaa5] dark:ring-[#8c4a46]",
  closed: "bg-[#eef2f6] text-[#536273] ring-[#c6d0dc] dark:bg-[#27394d] dark:text-[#c0d0e0] dark:ring-[#4a6179]",
  cancelled: "bg-[#eef2f6] text-[#536273] ring-[#c6d0dc] dark:bg-[#27394d] dark:text-[#c0d0e0] dark:ring-[#4a6179]",
  canceled: "bg-[#eef2f6] text-[#536273] ring-[#c6d0dc] dark:bg-[#27394d] dark:text-[#c0d0e0] dark:ring-[#4a6179]",
  inactive: "bg-[#eef2f6] text-[#536273] ring-[#c6d0dc] dark:bg-[#27394d] dark:text-[#c0d0e0] dark:ring-[#4a6179]",
  sold_out: "bg-[#eef2f6] text-[#536273] ring-[#c6d0dc] dark:bg-[#27394d] dark:text-[#c0d0e0] dark:ring-[#4a6179]",
};

function normalizeStatus(status: string): string {
  return status.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

function formatStatus(status: string): string {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function DashboardStatusBadge({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  const key = normalizeStatus(status);
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${
        statusClasses[key] ??
        "bg-[#eef2f6] text-[#536273] ring-[#c6d0dc] dark:bg-[#27394d] dark:text-[#c0d0e0] dark:ring-[#4a6179]"
      }`}
    >
      {label ?? formatStatus(status)}
    </span>
  );
}
