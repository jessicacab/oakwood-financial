import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { User } from '@/types/user.types';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle } from 'lucide-react';

interface UsersTableProps {
  data: User[];
}

export function UsersTable({ data }: UsersTableProps) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const filtered = data.filter((u) => {
    const q = search.toLowerCase();
    return (
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.phoneNumber ?? '').toLowerCase().includes(q) ||
      (u.idNumber ?? '').toLowerCase().includes(q)
    );
  });

  return (
    <Card className="rounded-2xl border-0 shadow-sm">
      <CardHeader className="pb-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users…"
          className="border border-neutral-200 rounded-lg px-3 py-2 text-sm w-full max-w-xs outline-none focus:border-[#3B7BBF] focus:ring-2 focus:ring-[#3B7BBF]/10 transition-colors bg-white"
        />
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 border-b border-neutral-100">
              <tr>
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-neutral-400">User</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-neutral-400">Phone</th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-neutral-400">ID Number</th>
       
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-neutral-400">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-sm text-muted-foreground">
                    No users found
                  </td>
                </tr>
              ) : (
                filtered.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-neutral-50 cursor-pointer transition-colors"
                    onClick={() => navigate(`/users/${user.id}`)}
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-[#2B4B7C]/10 text-[#2B4B7C] text-xs font-semibold">
                            {user.firstName?.[0] ?? ''}{user.lastName?.[0] ?? ''}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-[13px] font-medium text-foreground">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-[11px] text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-muted-foreground tabular-nums">
                      {user.phoneNumber ?? '—'}
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-muted-foreground tabular-nums">
                      {user.idNumber ?? '—'}
                    </td>
                    
                    <td className="px-5 py-3.5 text-[13px] text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
