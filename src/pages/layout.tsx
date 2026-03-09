/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import {
  NotebookTabs,
  House,
  // Users,
  User,
  FileChartColumn,
  BookPlus,
  Users,
} from "lucide-react";
import { LayoutDashboard, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { queryClient } from "@/api/client";
import { toast } from "sonner";
import { useAuth } from "@/api/auth.context";

const Sidebar = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const { user } = useAuth();
  const businessNavItems = [
    {
      name: "Dashboard",
      to: "user/dashboard",
      icon: <LayoutDashboard size={18} />,
    },
    {
      name: "Transactions",
      to: "user/transaction",
      icon: <FileChartColumn size={18} />,
    },
    {
      name: "Submissions",
      to: "user/submission",
      icon: <NotebookTabs size={18} />,
    },
    {
      name: "Team Members",
      to: "user/member",
      icon: <Users size={18} />,
    },
    {
      name: "Compliance",
      to: "user/compliance",
      icon: <BookPlus size={18} />,
    },
  ];
  const individualNavItems = [
    {
      name: "Dashboard",
      to: "user/dashboard",
      icon: <LayoutDashboard size={18} />,
    },
    {
      name: "Transactions",
      to: "user/transaction",
      icon: <FileChartColumn size={18} />,
    },
    {
      name: "Submissions",
      to: "user/submission",
      icon: <NotebookTabs size={18} />,
    },
    {
      name: "Compliance",
      to: "user/compliance",
      icon: <BookPlus size={18} />,
    },
  ];
  const navItems = user?.business ? businessNavItems : individualNavItems;

  const sidebarRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const handleLogout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user_type");
    toast.success("Logged out successfully");
    queryClient.clear();
    navigate("/auth/sign-in", {
      replace: true,
      state: {
        from: location,
      },
    });
    window.location.reload();
  };
  // Detect click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        isOpen &&
        sidebarRef.current &&
        !(sidebarRef.current as any).contains(event.target)
      ) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  return (
    <aside
      ref={sidebarRef}
      className={`bg-green-bg fixed top-0 left-0 z-50 h-full w-64 transform space-y-6 p-4 text-white transition-transform duration-300 ease-in-out ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      } col-span-2 md:relative md:block md:w-auto md:translate-x-0`}
    >
      {/* Close Button */}
      <div className="flex items-center justify-between">
        <img src="/images/logo-text.png" alt="Logo" className="mt-2 w-36" />
        <button onClick={onClose} className="md:hidden">
          <X size={24} className="text-white" />
        </button>
      </div>

      {/* Nav Items */}
      <div className="mt-8 flex h-[85%] flex-col justify-between space-y-4 md:h-[30rem]">
        <div className="space-y-4">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={"/" + item.to}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-light-green-bg text-white"
                    : "hover:bg-light-green-bg text-green-100"
                }`
              }
              onClick={onClose}
            >
              {item.icon}
              {item.name}
            </NavLink>
          ))}
        </div>
        <Button
          type="button"
          onClick={handleLogout}
          variant="outline"
          className="bg-inherit hover:bg-green-800 hover:text-white"
        >
          Log out
        </Button>
      </div>
    </aside>
  );
};
const UserLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <main className="bg-bg relative min-h-screen md:grid md:grid-cols-12">
      {/* Sidebar */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Content */}
      <div className="ml-0 w-full md:col-span-10 md:ml-0">
        <div className="fixed z-10 mb-6 flex w-full items-center justify-between border-b px-4 py-3 backdrop-blur-lg md:static md:z-0">
          <div className="flex w-full items-center gap-3 md:w-fit">
            {/* Mobile menu toggle */}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="block md:hidden"
            >
              <svg
                className="text-dark-green h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>

            <Button
              className="mx-auto md:ml-6"
              variant="link"
              size="icon"
              asChild
            >
              <Link
                to="/"
                title="Back to Homepage"
                className="text-dark-green flex items-center gap-1 font-medium"
              >
                <House size={20} className="text-dark-green" />
                <span className="text-dark-green md:text-base">Home</span>
              </Link>
            </Button>
          </div>

          {/* Notification & Avatar */}
          <DropdownMenu>
            <div className="flex items-center gap-4">
              {/* <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="border-dark-green relative h-9 w-9 rounded-full bg-inherit"
                >
                  <Bell className="text-dark-green fill-dark-green" />
                  <div className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-600"></div>
                </Button>
              </DropdownMenuTrigger> */}
              <Link
                to="/user/profile"
                aria-label="user profile"
                title="Profile"
                className="border-dark-green flex h-9 w-9 items-center justify-center rounded-full border"
              >
                <User className="text-dark-green stroke-1" />
                {/* <Avatar className="border-dark-green h-9 w-9 border-2">
                  <AvatarImage
                    src="https://github.com/shadcn.png"
                    alt="@shadcn"
                  />
                  <AvatarFallback>N/A</AvatarFallback>
                </Avatar> */}
              </Link>
            </div>
            <Notification />
          </DropdownMenu>
        </div>
        <div className="px-4 pt-20 md:pt-0">
          <Outlet />
        </div>
      </div>
    </main>
  );
};
export default UserLayout;
const notifications = Array.from({ length: 50 }).map((_, i) => ({
  title: `User ${i} started a transaction`,
  id: i,
}));

const Notification = () => {
  return (
    <DropdownMenuContent className="mt-3 mr-12 w-80">
      <ScrollArea className="h-72 rounded-md">
        {notifications.map((notification) => (
          <>
            <DropdownMenuItem key={notification.id}>
              <DropdownMenuLabel>{notification.title}</DropdownMenuLabel>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        ))}
      </ScrollArea>
    </DropdownMenuContent>
  );
};
