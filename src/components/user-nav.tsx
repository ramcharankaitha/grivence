
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSubContent
} from "@/components/ui/dropdown-menu";
import { LogOut, User as UserIcon, History, Bell, KeyRound, ChevronsUpDown } from "lucide-react";
import { getUserByEmail, saveUser } from "@/lib/storage";
import type { User } from "@/lib/data";

export const roleDetails = {
  student: {
    name: "Student User",
    email: "student.user@netlink.edu",
    avatar: "S"
  },
  faculty: {
    name: "Faculty User",
    email: "faculty.user@netlink.edu",
    avatar: "F"
  },
  developer: {
    name: "Developer User",
    email: "developer.user@netlink.edu",
    avatar: "D"
  },
  admin: {
    name: "Admin User",
    email: "admin.user@netlink.edu",
    avatar: "A"
  },
  auditor: {
    name: "Auditor User",
    email: "auditor.user@netlink.edu",
    avatar: "U"
  },
  certification_officer: {
      name: "Certification Officer",
      email: "officer.certs@netlink.edu",
      avatar: "CO",
  },
  hod: {
      name: "HOD User",
      email: "hod.user@netlink.edu",
      avatar: "HOD",
  },
  dean: {
      name: "Dean User",
      email: "dean.user@netlink.edu",
      avatar: "DN",
  }
}

interface CurrentUser extends User {
    avatar: string;
}

function deleteCookie(name: string) {
    document.cookie = name + '=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
}

function setCookie(name: string, value: string, days: number) {
    let expires = "";
    if (days) {
        const date = new Date();
        date.setTime(date.getTime() + (days*24*60*60*1000));
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + (value || "")  + expires + "; path=/";
}

export function UserNav() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const email = localStorage.getItem("userEmail");
    if (email) {
      const user = getUserByEmail(email);
      if (user) {
        setCurrentUser({
            ...user,
            avatar: user.name.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'
        });
      } else {
         router.push("/login");
      }
    } else {
        router.push("/login");
    }
  }, [pathname, router]);

  const handleLogout = () => {
    if (currentUser) {
        const user = getUserByEmail(currentUser.email);
        // Reset role to default on logout
        if(user && user.defaultRole) {
            saveUser({...user, role: user.defaultRole});
        }
    }
    localStorage.removeItem("userRole");
    localStorage.removeItem("userEmail");
    deleteCookie("userEmail");
    deleteCookie("userRole");
    router.push("/login");
  };

  if (!currentUser) {
    return null;
  }
  
  const avatarFallback = currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
  
  return (
    <>
    <Link href="/notifications">
      <Button variant="ghost" size="icon">
        <Bell className="h-5 w-5" />
        <span className="sr-only">Notifications</span>
      </Button>
    </Link>
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-9 w-9 rounded-full">
          <Avatar className="h-9 w-9">
            <AvatarImage src={`https://placehold.co/40x40.png?text=${avatarFallback}`} alt={currentUser.name} data-ai-hint="person portrait" />
            <AvatarFallback>{avatarFallback}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none font-headline">{currentUser.name}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {currentUser.email}
            </p>
             <div className="text-xs leading-none text-muted-foreground pt-1 capitalize flex flex-wrap gap-1">
              <span>Roles:</span>
              {currentUser.allowedRoles?.map(role => (
                <span key={role} className="font-medium text-foreground">{role.replace(/_/g, ' ')}</span>
              ))}
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href="/profile">
              <UserIcon className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </Link>
          </DropdownMenuItem>
           <DropdownMenuItem asChild>
            <Link href="/profile/change-password">
              <KeyRound className="mr-2 h-4 w-4" />
              <span>Change Password</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
             <Link href="/login-history">
              <History className="mr-2 h-4 w-4" />
              <span>Login History</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    </>
  );
}
