"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Search, ChevronRight, FileText } from "lucide-react"
import { AdminLoanApplication, getApplicationStatusInfo } from "@/lib/admin-mock-data"
import { useNavigate } from "react-router-dom"

interface AdminApplicationsTableProps {
  applications: AdminLoanApplication[]
  compact?: boolean
  title?: string
}

export function AdminApplicationsTable({ applications, compact, title }: AdminApplicationsTableProps) {
  const [search, setSearch] = useState("")
  const navigate = useNavigate()
  const filteredApplications = applications.filter(app =>
    app.id.toLowerCase().includes(search.toLowerCase()) ||
    app.userName.toLowerCase().includes(search.toLowerCase()) ||
    app.userIdNumber?.toLowerCase().includes(search.toLowerCase()) ||
    app.type.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <Card className="rounded-2xl border-0 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#3B7BBF]/10">
              <FileText className="w-4 h-4 text-[#3B7BBF]" />
            </div>
            <CardTitle className="text-sm font-medium text-[#2B4B7C]">
              {title || "All Applications"}
            </CardTitle>
          </div>
          {!compact && (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search applications..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-[250px] h-9 pl-9 text-sm rounded-lg"
              />
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="px-0 pb-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-border">
                <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10 pl-6">
                  Application
                </TableHead>
                <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10">
                  Customer
                </TableHead>
                <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10">
                  Type
                </TableHead>
                {!compact && (
                  <>
                    <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10 text-right">
                      Amount
                    </TableHead>
                    <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10">
                      Assigned To
                    </TableHead>
                  </>
                )}
                <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10 text-center">
                  Status
                </TableHead>
                <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10 pr-6 text-right">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredApplications.map((application) => {
                const statusInfo = getApplicationStatusInfo(application.status)
                return (
                  <TableRow
                    key={application.id}
                    className="cursor-pointer hover:bg-muted/50 transition-colors border-border"
                    onClick={() => navigate(`/loan-applications/${application.id}`)}
                  >
                    <TableCell className="pl-6 py-3">
                      <div className="w-32">
                        <p className="text-[13px] font-medium text-primary font-mono">
                          {application.applicationNumber ?? application.id.slice(0, 8) + '…'}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {new Date(application.submittedDate).toLocaleDateString()}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="w-32">
                        <p className="text-[12px] text-primary ">{application.userName}</p>
                        <p className="text-[11px] text-muted-foreground text-ellipsis overflow-hidden whitespace-nowrap">{application.userIdNumber}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-[12px] text-primary">{application.type}</span>
                    </TableCell>
                    {!compact && (
                      <>
                        <TableCell className="text-right">
                          <span className="text-[13px] font-num tabular-nums text-primary">
                            ₪ {application.requestedAmount.toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-[12px] text-primary">
                            {application.assignedTo || "-"}
                          </span>
                        </TableCell>
                      </>
                    )}
                    <TableCell className="text-center">
                      <Badge variant="outline" className={`text-[10px] font-medium ${statusInfo.bgColor} ${statusInfo.color}`}>
                        {statusInfo.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="pr-6 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-[11px] text-muted-foreground hover:text-primary"
                        onClick={(e) => { e.stopPropagation(); navigate(`/loan-applications/${application.id}`); }}
                      >
                        View
                        <ChevronRight className="w-3.5 h-3.5 ml-1" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filteredApplications.length === 0 && (
                <TableRow>
                  <TableCell colSpan={compact ? 5 : 7} className="text-center py-8 text-muted-foreground text-sm">
                    No applications found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
