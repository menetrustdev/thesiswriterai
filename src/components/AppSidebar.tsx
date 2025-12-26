import React, { useState } from "react";
import { Home, FileText, Star, User, FolderOpen, FilePlus } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { GraduationCap, LogOut } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { getMockProfile, clearMockUser } from "@/lib/mockData";

// TODO: Replace with Supabase profile and auth when backend is connected

const mainItems = [
  { title: "Dashboard", url: "/dashboard", icon: Home },
  { title: "Thesis Generator", url: "/dashboard/generator", icon: FilePlus },
  { title: "My Documents", url: "/dashboard/documents", icon: FolderOpen },
  { title: "Drafts", url: "/dashboard/drafts", icon: FileText },
  { title: "Thesis Scorer", url: "/dashboard/scorer", icon: Star },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const navigate = useNavigate();
  const collapsed = state === "collapsed";
  const [planName, setPlanName] = useState("Free");

  // Fetch real plan
  React.useEffect(() => {
    const fetchPlan = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: sub } = await supabase
        .from('user_subscriptions')
        .select('stripe_price_id, status')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .single();

      if (sub) {
        const { data: plan } = await supabase
          .from('subscription_plans')
          .select('name')
          .eq('stripe_price_id', sub.stripe_price_id)
          .single();
        if (plan) setPlanName(plan.name);
      }
    };
    fetchPlan();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out successfully");
    navigate("/auth");
  };

  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive ? "bg-sidebar-accent text-sidebar-primary font-medium" : "hover:bg-sidebar-accent/50";

  return (
    <Sidebar className={`${collapsed ? "w-14" : "w-60"} print:hidden`} data-panel="sidebar">
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary rounded-xl">
            <GraduationCap className="h-5 w-5 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div>
              <p className="font-semibold text-sm">AI Thesis Writer</p>
              <p className="text-xs text-muted-foreground">
                {planName} Plan
              </p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url} end className={getNavCls}>
                      <item.icon className="h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}

            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4 space-y-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <NavLink to="/dashboard/profile" className={getNavCls}>
                <User className="h-4 w-4" />
                {!collapsed && <span>Profile</span>}
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <ThemeToggle collapsed={collapsed} />
        <Button
          variant="ghost"
          onClick={handleSignOut}
          className="w-full justify-start"
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && <span className="ml-2">Sign Out</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
