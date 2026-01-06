import { cn } from "@/lib/utils"

interface StatusBadgeProps {
  status: "DRAFT" | "PENDING" | "PAID" | "OVERDUE" | "CANCELLED"
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const styles = {
    DRAFT: "bg-gray-100 text-gray-800 border-gray-300",
    PENDING: "bg-yellow-100 text-yellow-800 border-yellow-300",
    PAID: "bg-green-100 text-green-800 border-green-300",
    OVERDUE: "bg-red-100 text-red-800 border-red-300",
    CANCELLED: "bg-gray-100 text-gray-600 border-gray-300",
  }

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        styles[status]
      )}
    >
      {status}
    </span>
  )
}
