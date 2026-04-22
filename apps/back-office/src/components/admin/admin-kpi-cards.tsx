"use client"

import { Card, CardContent } from "@/components/ui/card"
import { AdminStats } from "@/lib/admin-mock-data"
import { Users, FileText, CheckCircle, XCircle, Clock, DollarSign, ReceiptText } from "lucide-react"

interface AdminKpiCardsProps {
  stats: AdminStats
}

export function AdminKpiCards({ stats }: AdminKpiCardsProps) {
  const kpis = [
    {
      label: "Total Users",
      value: stats.totalUsers.toString(),
      subtext: "Registered customers",
      icon: Users,
      iconBg: "bg-[#2B4B7C]/10",
      iconColor: "text-[#2B4B7C]",
    },
    {
      label: "Active Applications",
      value: stats.activeApplications.toString(),
      subtext: `${stats.pendingReview} pending review`,
      icon: FileText,
      iconBg: "bg-[#3B7BBF]/10",
      iconColor: "text-[#3B7BBF]",
    },
    {
      label: "Approved This Month",
      value: stats.approvedThisMonth.toString(),
      subtext: `${stats.rejectedThisMonth} rejected`,
      icon: CheckCircle,
      iconBg: "bg-[#7AB541]/15",
      iconColor: "text-[#7AB541]",
    },
    {
      label: "Total Loan Volume",
      value: `₪ ${(stats.totalLoanVolume / 1000).toFixed(0)}K`,
      subtext: "All time disbursed",
      icon: DollarSign,
      iconBg: "bg-[#2B4B7C]/10",
      iconColor: "text-[#2B4B7C]",
    },
    {
      label: "Check Requests",
      value: stats.totalCheckRequests.toString(),
      subtext: "Total submitted",
      icon: ReceiptText,
      iconBg: "bg-amber-500/10",
      iconColor: "text-amber-600",
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
      {kpis.map((kpi) => (
        <Card key={kpi.label} className="py-0 overflow-hidden rounded-2xl border-0 shadow-sm hover:shadow-md transition-shadow duration-200">
          <CardContent className="p-5">
            <div className="flex items-start justify-between mb-4">
              <div className={`flex items-center justify-center w-10 h-10 rounded-xl ${kpi.iconBg}`}>
                <kpi.icon className={`w-5 h-5 ${kpi.iconColor}`} strokeWidth={2} />
              </div>
            </div>
            <p className="text-[12px] font-medium text-muted-foreground uppercase tracking-wide mb-1">{kpi.label}</p>
            <p className="text-[26px] font-semibold tracking-tight text-foreground font-num leading-none tabular-nums">{kpi.value}</p>
            <p className="text-[12px] text-muted-foreground mt-2">{kpi.subtext}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
