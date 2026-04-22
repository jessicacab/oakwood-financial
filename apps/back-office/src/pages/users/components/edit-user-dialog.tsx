import { useState } from 'react';
import type { User } from '@/types/user.types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Pencil } from 'lucide-react';


interface Props {
  user: User;
}

export function EditUserDialog({ user }: Props) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    firstName: user.firstName ?? '',
    lastName: user.lastName ?? '',
    email: user.email ?? '',
    phoneNumber: user.phoneNumber ?? '',
    idNumber: user.idNumber ?? '',
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
  
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 text-[12px] gap-1.5">
          <Pencil className="w-3.5 h-3.5" />
          Edit Info
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit User Information</DialogTitle>
          <DialogDescription>
            Update the client's personal details.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-3 py-1">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="firstName" className="text-[11px] text-muted-foreground uppercase tracking-widest font-semibold">
                First Name
              </Label>
              <Input
                id="firstName"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                placeholder="First name"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="lastName" className="text-[11px] text-muted-foreground uppercase tracking-widest font-semibold">
                Last Name
              </Label>
              <Input
                id="lastName"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                placeholder="Last name"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email" className="text-[11px] text-muted-foreground uppercase tracking-widest font-semibold">
              Email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              value={form.email}
              disabled
              onChange={handleChange}
              placeholder="Email address"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="phoneNumber" className="text-[11px] text-muted-foreground uppercase tracking-widest font-semibold">
              Phone Number
            </Label>
            <Input
              id="phoneNumber"
              name="phoneNumber"
              value={form.phoneNumber}
              onChange={handleChange}
              placeholder="+972..."
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="idNumber" className="text-[11px] text-muted-foreground uppercase tracking-widest font-semibold">
              ID Number
            </Label>
            <Input
              id="idNumber"
              name="idNumber"
              value={form.idNumber}
              onChange={handleChange}
              placeholder="National ID"
            />
          </div>
          <DialogFooter>
            <Button type="submit" size="sm">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
