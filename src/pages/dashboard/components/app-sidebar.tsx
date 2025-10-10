"use client"

import * as React from "react"
import {
  IconCamera,
  IconChartBar,
  IconDashboard,
  IconDatabase,
  IconFileAi,
  IconFileDescription,
  IconFileWord,
  IconFolder,
  IconHelp,
  IconInnerShadowTop,
  IconListDetails,
  IconReport,
  IconSearch,
  IconSettings,
  IconUsers,
  IconMessages,
  IconVideo,
  IconPlayerPlay,
  IconTarget,
  IconBooks,
} from "@tabler/icons-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/registry/new-york-v4/ui/sidebar"
import { NavDocuments } from "./nav-documents"
import { NavMain } from "./nav-main"
import { NavSecondary } from "./nav-secondary"
import { NavUser } from "./nav-user"
import { useAuth } from "@/context/AuthContext"
import { getUnreadMessagesCount } from "@/api/messagingService"
import { useState, useEffect } from "react"
import { IconRobot } from "@tabler/icons-react"

const getNavMain = (userRole: string | undefined) => {
  const commonItems = [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: IconDashboard,
    },
    {
      title: "Resources",
      url: "/dashboard/resources",
      icon: IconBooks,
    },
    {
      title: "Profile",
      url: "/dashboard/profile",
      icon: IconUsers,
    },
    {
      title: "Sprints",
      url: "/dashboard/sprints",
      icon: IconTarget,
    },
    {
      title: "Messages",
      url: "/dashboard/messages",
      icon: IconMessages,
    },
    {
      title: "Meetings",
      url: "/dashboard/meetings",
      icon: IconVideo,
    },
    {
      title: "Recordings",
      url: "/dashboard/recordings",
      icon: IconPlayerPlay,
    },
  ];

  const menteeItems = [
    {
      title: "My Requests",
      url: "/dashboard/mentee-requests",
      icon: IconListDetails,
    },
    {
      title: "My Mentors",
      url: "/dashboard/my-mentors",
      icon: IconUsers,
    },
  ];

  const mentorItems = [
    {
      title: "Mentor Requests",
      url: "/dashboard/mentor-requests",
      icon: IconListDetails,
    },
    {
      title: "My Mentees",
      url: "/dashboard/my-mentees",
      icon: IconUsers,
    },
  ];

  const additionalItems = [
    {
      title: "AI Assistant",
      url: "/dashboard/ai-assistant",
      icon: IconRobot,
    },
    // {
    //   title: "Lifecycle",
    //   url: "#",
    //   icon: IconListDetails,
    // },
    // {
    //   title: "Analytics",
    //   url: "#",
    //   icon: IconChartBar,
    // },
    // {
    //   title: "Projects",
    //   url: "#",
    //   icon: IconFolder,
    // },
    // {
    //   title: "Team",
    //   url: "#",
    //   icon: IconUsers,
    // },
  ];

  if (userRole === 'mentor') {
    return [...commonItems, ...mentorItems, ...additionalItems];
  } else {
    return [...commonItems, ...menteeItems, ...additionalItems];
  }
};

const data = {
  navClouds: [
    {
      title: "Capture",
      icon: IconCamera,
      isActive: true,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Proposal",
      icon: IconFileDescription,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Prompts",
      icon: IconFileAi,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
  ],
  navSecondary: [
    {
      title: "Settings",
      url: "#",
      icon: IconSettings,
    },
    {
      title: "Get Help",
      url: "#",
      icon: IconHelp,
    },
    {
      title: "Search",
      url: "#",
      icon: IconSearch,
    },
  ],
  documents: [
    // {
    //   name: "Data Library",
    //   url: "#",
    //   icon: IconDatabase,
    // },
    // {
    //   name: "Reports",
    //   url: "#",
    //   icon: IconReport,
    // },
    // {
    //   name: "Word Assistant",
    //   url: "#",
    //   icon: IconFileWord,
    // },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const navMain = getNavMain(user?.role);

  // Load unread count
  useEffect(() => {
    const loadUnreadCount = async () => {
      try {
        const data = await getUnreadMessagesCount();
        setUnreadCount(data.unread_count);
      } catch (error) {
        // Silent error
      }
    };

    if (user) {
      loadUnreadCount();
      const interval = setInterval(loadUnreadCount, 30000); // Update every 30 seconds
      return () => clearInterval(interval);
    }
  }, [user]);

  // Update navMain with badge for messages
  const navMainWithBadge = navMain.map(item => {
    if (item.title === "Messages") {
      return {
        ...item,
        badge: unreadCount > 0 ? unreadCount : undefined
      };
    }
    return item;
  });

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <a href="/">
                <IconInnerShadowTop className="!size-5" />
                <span className="text-base font-semibold">Mentoree.</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMainWithBadge} />
        <NavDocuments items={data.documents} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}
