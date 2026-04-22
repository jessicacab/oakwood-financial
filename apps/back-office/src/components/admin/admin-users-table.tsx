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
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Search, ChevronRight, Users } from "lucide-react"
import type { AdminUser } from "@/lib/admin-mock-data"
import { useNavigate } from "react-router-dom"

interface AdminUsersTableProps {
  users: AdminUser[]
  compact?: boolean
  title?: string
}

function getStatusBadge(status: AdminUser["status"]) {
  const styles = {
    verified: "bg-emerald-50 text-emerald-700 border-emerald-200",
    not_verified: "bg-slate-50 text-slate-600 border-slate-200",
    suspended: "bg-red-50 text-red-700 border-red-200",
  }
  const labels = {
    verified: "Verified",
    not_verified: "Not Verified",
    suspended: "Suspended",
  }
  return (
    <Badge variant="outline" className={`text-[10px] font-medium ${styles[status]}`}>
      {labels[status]}
    </Badge>
  )
}

export function AdminUsersTable({ users, compact, title }: AdminUsersTableProps) {
  const [search, setSearch] = useState("")
  const navigate = useNavigate()
  const filteredUsers = users.filter(user =>
    user.firstName.toLowerCase().includes(search.toLowerCase()) ||
    user.lastName.toLowerCase().includes(search.toLowerCase()) ||
    user.email.toLowerCase().includes(search.toLowerCase()) ||
    user.id.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <Card className="rounded-2xl border-0 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#3B7BBF]/10">
              <Users className="w-4 h-4 text-[#3B7BBF]" />
            </div>
            <CardTitle className="text-sm font-medium text-[#2B4B7C]">
              {title || "All Users"}
            </CardTitle>
          </div>
          {!compact && (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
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
                  User
                </TableHead>
                <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10">
                  Contact
                </TableHead>
                {!compact && (
                  <>
                    <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10 text-right">
                      Active Loans
                    </TableHead>
                    <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10 text-right">
                      Outstanding
                    </TableHead>
                  </>
                )}
              
                <TableHead className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground h-10 pr-6 text-right">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow
                  key={user.id}
                  className="cursor-pointer hover:bg-muted/50 transition-colors border-border"
                  onClick={() => navigate(`/users/${user.id}`)}
                >
                  <TableCell className="pl-6 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className="bg-[#2B4B7C]/10 text-[#2B4B7C] text-[10px] font-semibold">
                          {user.firstName[0]}{user.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-[13px] font-medium text-primary">
                          {user.firstName} {user.lastName}
                        </p>
                        <p className="text-[11px] text-muted-foreground font-num">{user.idNumber}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="text-[12px] text-primary">{user.email}</p>
                      <p className="text-[11px] text-muted-foreground font-num">{user.phone}</p>
                    </div>
                  </TableCell>
                  {!compact && (
                    <>
                      <TableCell className="text-right">
                        <span className="text-[13px] font-num tabular-nums text-primary">
                          {user.activeLoans}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-[13px] font-num tabular-nums text-primary">
                          ₪ {user.outstandingBalance.toLocaleString()}
                        </span>
                      </TableCell>
                    </>
                  )}
                  <TableCell className="pr-6 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-[11px] text-muted-foreground hover:text-primary"
                      onClick={() => navigate(`/users/${user.id}`)}
                    >
                      View
                      <ChevronRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredUsers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={compact ? 4 : 6} className="text-center py-8 text-muted-foreground text-sm">
                    No users found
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
