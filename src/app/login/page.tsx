
"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, LogIn, User, ChevronsUpDown, Bell, Info } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { getAllUsers, getBranding, saveLoginHistory, getPublicNotifications } from "@/lib/storage";
import type { Role, User as UserType, PublicNotification } from "@/lib/data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { FaqChatbot } from "@/components/faq-chatbot";

const generateLogDetails = () => {
    const ips = ['103.58.12.19', '49.36.128.45', '157.32.98.101', '203.0.113.45', '198.51.100.1'];
    const locations = ['Mumbai, India', 'Delhi, India', 'Bengaluru, India', 'Chennai, India', 'Kolkata, India'];
    const randomIndex = Math.floor(Math.random() * ips.length);

    let browser = "Unknown";
    let device = "Unknown";
    if (typeof window !== 'undefined') {
        const ua = navigator.userAgent;
        if (ua.includes("Firefox")) browser = "Firefox";
        else if (ua.includes("Chrome")) browser = "Chrome";
        else if (ua.includes("Safari")) browser = "Safari";
        else if (ua.includes("MSIE") || ua.includes("Trident/")) browser = "Internet Explorer";

        if (/Mobi|Android/i.test(ua)) device = "Mobile";
        else if (/Tablet/i.test(ua)) device = "Tablet";
        else device = "Desktop";
    }

    return {
        ip: ips[randomIndex],
        location: locations[randomIndex],
        browser,
        device,
    }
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

export default function LoginPage() {
  const [isClient, setIsClient] = useState(false);
  const [branding, setBranding] = useState({ name: 'NetLink', footerText: '' });
  const [allUsers, setAllUsers] = useState<UserType[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [notifications, setNotifications] = useState<PublicNotification[]>([]);
  
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
    const activeUsers = getAllUsers().filter(u => !u.onHold);
    setAllUsers(activeUsers); 
    setBranding(getBranding());
    setNotifications(getPublicNotifications());
  }, []);

  const handleLogin = () => {
    if (!selectedUser) {
        toast({
            variant: "destructive",
            title: "No User Selected",
            description: "Please select a user from the dropdown to log in.",
        });
        return;
    }

    const logDetails = generateLogDetails();
    
    localStorage.setItem("userRole", selectedUser.role);
    localStorage.setItem("userEmail", selectedUser.email);
    setCookie("userEmail", selectedUser.email, 7);
    setCookie("userRole", selectedUser.role, 7);

    saveLoginHistory({
        ...logDetails,
        status: 'Success',
        activity: `User logged in as ${selectedUser.role} via selection.`,
        api: 'POST /api/auth/select',
        userId: selectedUser.userId,
        userEmail: selectedUser.email,
    });

    router.push("/");
  };
  
  const activeUsers = useMemo(() => allUsers.filter(u => !u.onHold), [allUsers]);
  const avatarFallback = selectedUser ? selectedUser.name.split(' ').map(n => n[0]).join('').toUpperCase() : <User />;

  if (!isClient) {
    return null;
  }

  const NotificationMarquee = ({ notifications }: { notifications: PublicNotification[] }) => {
    if (notifications.length === 0) {
      return <p className="text-sm text-muted-foreground">No recent announcements.</p>;
    }
    const marqueeDuration = notifications.length * 5; // 5s per item
    const duplicatedNotifications = [...notifications, ...notifications];

    return (
        <div className="relative h-64 w-full overflow-hidden rounded-lg bg-background/60 p-4 border">
            <div 
                className="absolute inset-0 animate-[marquee-up_var(--marquee-duration)_linear_infinite] will-change-transform"
                style={{ '--marquee-duration': `${marqueeDuration}s` } as React.CSSProperties}
            >
                {duplicatedNotifications.map((notif, index) => (
                    <div key={`${notif.id}-${index}`} className="flex items-start gap-3 mb-4">
                        <Info className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                        <div>
                            <h3 className="text-sm font-semibold">{notif.title}</h3>
                            <p className="text-xs text-muted-foreground">{notif.message}</p>
                            <p className="text-xs text-muted-foreground/80 mt-1">{new Date(notif.createdAt).toLocaleString()}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
  };


  return (
    <div className="grid lg:grid-cols-2 min-h-screen antialiased">
        <div className="relative hidden lg:flex flex-col items-center justify-center p-12 bg-gradient-animation border-r animate-in fade-in-50 duration-500">
            <div className="flex items-center gap-3 absolute top-8 left-8">
                <Briefcase className="h-8 w-8 text-primary" />
                <h1 className="text-2xl font-bold font-headline">{branding.name}</h1>
            </div>
            
            <div className="max-w-md w-full space-y-4">
                <h2 className="text-2xl font-bold font-headline flex items-center gap-3"><Bell /> Latest Updates</h2>
                <NotificationMarquee notifications={notifications} />
            </div>

            <footer className="absolute bottom-8 text-center text-sm text-muted-foreground">
              {branding.footerText || `© ${new Date().getFullYear()} ${branding.name}. All Rights Reserved.`}
            </footer>
        </div>

        <div className="flex items-center justify-center p-4 relative overflow-hidden bg-gradient-animation">
            <Card className="w-full max-w-md shadow-2xl z-10 animate-in fade-in-50 zoom-in-95 duration-500 bg-background/80 backdrop-blur-sm">
                <CardHeader className="text-center">
                    <CardTitle className="text-3xl font-headline font-bold">Welcome</CardTitle>
                    <CardDescription>Select a profile to enter the application</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-6">
                    <div className="relative w-32 h-32 transition-all duration-300 ease-in-out">
                         <Avatar className={cn(
                            "w-32 h-32 text-4xl border-4 border-muted transition-all duration-500 ease-out",
                             selectedUser ? "border-primary scale-100 opacity-100" : "scale-90 opacity-50"
                         )}>
                            <AvatarImage src={selectedUser ? `https://placehold.co/128x128.png?text=${selectedUser.name.split(' ').map(n => n[0]).join('')}` : ''} alt={selectedUser?.name} data-ai-hint="person portrait" />
                            <AvatarFallback className="bg-muted-foreground/10">{avatarFallback}</AvatarFallback>
                        </Avatar>
                    </div>
                    <div className="w-full text-center">
                        <h3 className={cn(
                            "text-xl font-semibold transition-opacity duration-300",
                             selectedUser ? "opacity-100" : "opacity-0"
                        )}>
                            {selectedUser?.name || 'Select a User'}
                        </h3>
                        <p className={cn(
                            "text-sm text-muted-foreground transition-opacity duration-300",
                            selectedUser ? "opacity-100" : "opacity-0"
                        )}>
                            {selectedUser ? `Logging in as: ${selectedUser.role.replace(/_/g, ' ')}` : "..."}
                        </p>
                    </div>

                    <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                        <PopoverTrigger asChild>
                             <Button variant="outline" role="combobox" aria-expanded={isPopoverOpen} className="w-[80%] justify-between text-base py-6">
                                {selectedUser ? (
                                    <span className="flex items-center gap-2"> <User className="h-4 w-4" /> {selectedUser.name}</span>
                                ) : "Select user..."}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0">
                            <Command>
                                <CommandInput placeholder="Search user..." />
                                <CommandList>
                                    <CommandEmpty>No user found.</CommandEmpty>
                                    <CommandGroup>
                                        {activeUsers.map((user) => (
                                            <CommandItem
                                                key={user.email}
                                                value={user.name}
                                                onSelect={() => {
                                                    setSelectedUser(user);
                                                    setIsPopoverOpen(false);
                                                }}
                                            >
                                                <div className="flex flex-col">
                                                    <span>{user.name}</span>
                                                    <span className="text-xs text-muted-foreground capitalize">{user.role.replace(/_/g, ' ')}</span>
                                                </div>
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                </CardContent>
                <CardFooter>
                     <Button className="w-full text-lg py-6" onClick={handleLogin} disabled={!selectedUser}>
                        <LogIn className="mr-2 h-5 w-5" />
                        Enter Portal
                    </Button>
                </CardFooter>
            </Card>
            <FaqChatbot />
        </div>
    </div>
  );
}
