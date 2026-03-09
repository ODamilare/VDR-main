import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import DataTable from "../components/utils/table";

import { useNavigate } from "react-router";
import { Award, BookCheck, Clock, FileChartColumn } from "lucide-react";
import { Button } from "../components/ui/button";
import { useAuth } from "@/api/auth.context";
import { useGetCompliance, useGetUserStat } from "@/api/hooks/user.hook";
import { Skeleton } from "@/components/ui/skeleton";
import InviteUser from "@/components/modals/invite.modal";
import { Dialog } from "@/components/ui/dialog";
import { AlertDialog } from "@/components/ui/alert-dialog";
// import ManageAccessModal from "@/components/modals/manage-access.modal";
import { toast } from "sonner";
import { Organisation, useGetTeamMembers } from "@/api/hooks/organisation.hook";
import { formatDate } from "@/components/utils";
// interface MonthlyData {
//   month: string;
//   completed: number;
//   failed: number;
// }
// interface WeeklyData {
//   week: string;
//   completed: number;
//   failed: number;
// }
// interface DailyData {
//   day: string;
//   completed: number;
//   failed: number;
// }
// const monthlyData: MonthlyData[] = [
//   { month: "Jan", completed: 30, failed: 40 },
//   { month: "Feb", completed: 45, failed: 50 },
//   { month: "Mar", completed: 68, failed: 65 },
//   { month: "Apr", completed: 52, failed: 70 },
//   { month: "May", completed: 55, failed: 66 },
//   { month: "Jun", completed: 58, failed: 67 },
//   { month: "Jul", completed: 75, failed: 60 },
// ];
// const weeklyData: WeeklyData[] = [
//   { week: "W1", completed: 10, failed: 15 },
//   { week: "W2", completed: 15, failed: 18 },
//   { week: "W3", completed: 22, failed: 20 },
//   { week: "W4", completed: 18, failed: 25 },
// ];

// const dailyData: DailyData[] = [
//   { day: "D1", completed: 5, failed: 7 },
//   { day: "D2", completed: 8, failed: 9 },
//   { day: "D3", completed: 11, failed: 10 },
//   { day: "D4", completed: 9, failed: 12 },
//   { day: "D5", completed: 5, failed: 7 },
//   { day: "D6", completed: 8, failed: 9 },
//   { day: "D7", completed: 11, failed: 10 },
//   { day: "D8", completed: 9, failed: 12 },
// ];

const UserDashboard = () => {
  // const [chartMode, setChartMode] = useState("Deal Success Rate");
  // const [timeframe, setTimeframe] = useState("Monthly");
  const [openAccessModal, setOpenAccessModal] = useState(false);
  const [openInviteModal, setOpenInviteModal] = useState(false);
  // const [memberId, setMemberId] = useState("");
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(0);
  // const [chartData, setChartData] = useState<
  //   MonthlyData[] | WeeklyData[] | DailyData[]
  // >(monthlyData);
  const { user, isFlagged, isApproved } = useAuth();
  const ITEMS_PER_PAGE = 10;
  const { data: userStat, isPending: isLoadingStat } = useGetUserStat();

  const { data: compliance, isPending: isLoadingCompliance } =
    useGetCompliance();
  const {
    data: teamMembers,
    isLoading,
    refetch,
    isError,
  } = useGetTeamMembers({ page: currentPage + 1, limit: ITEMS_PER_PAGE });
  const pageCount = teamMembers?.total
    ? Math.ceil(teamMembers.total / ITEMS_PER_PAGE)
    : 5;
  // const handleChartModeChange = (mode: string) => {
  //   setChartMode(mode);
  // };
  // const handleTimeframeChange = (time: string) => {
  //   setTimeframe(time);
  //   switch (time) {
  //     case "Daily":
  //       setChartData(dailyData);
  //       break;
  //     case "Weekly":
  //       setChartData(weeklyData);
  //       break;
  //     case "Monthly":
  //       setChartData(monthlyData);
  //       break;
  //     default:
  //       setChartData(monthlyData);
  //   }
  // };

  const stats = [
    {
      label: "Transactions",
      value: userStat?.activeTransactions,
      icon: <FileChartColumn className="text-dark-green" />,
    },
    {
      label: "Pending Transactions",
      value: userStat?.pendingTransactions,
      icon: <Clock className="text-dark-green" />,
    },
    {
      label: "Submissions",
      value: userStat?.submissionCount,
      icon: <BookCheck className="text-dark-green" />,
    },
    {
      label: "Awarded Submissions",
      icon: <Award className="text-dark-green" />,
      value: userStat?.awardedTransactions,
    },
  ];

  const teamColumns = useMemo<ColumnDef<Organisation>[]>(
    () => [
      {
        accessorKey: "id",
        header: "User ID",
      },
      {
        accessorKey: "name",
        header: "Name",
      },
      {
        accessorKey: "email",
        header: "Email",
      },
      {
        accessorKey: "createdAt",
        header: "Date Invited",
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        accessorKey: "isRedeemed",
        header: "Has Signed Up",
        cell: ({ row }) => (
          <span className="capitalize">
            {row.original.isRedeemed ? "Yes" : "No"}
          </span>
        ),
        // cell: ({ row }) => formatDate(row.original.createdAt),
      },
      // {
      //   accessorKey: "status",
      //   header: "Status",
      //   cell: ({ row }) => (
      //     <div>
      //       <img src={row.original.profilePicture} />
      //       <span>{row.original.status}</span>
      //     </div>
      //   ),
      // },
      // {
      //   accessorKey: "action",
      //   header: "Action",
      //   cell: ({ row }) => (
      //     <Button
      //       onClick={() => {
      //         setOpenAccessModal(true);
      //         setMemberId(row.original.id);
      //       }}
      //       variant="outline"
      //       className="bg-inherit"
      //     >
      //       Manage Access
      //     </Button>
      //   ),
      // },
    ],
    [],
  );
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleCreateTransaction = () => {
    if (isApproved && !isFlagged) {
      navigate("/user/create-transaction");
    } else if (!isApproved) {
      toast.error(
        "You can't create a transaction until an admin verifies your account",
        {
          duration: 4000,
        },
      );
    } else if (isFlagged) {
      toast.error(
        "Your account is flagged. You can't create a transaction until you are unflagged",
        {
          duration: 4000,
        },
      );
    } else {
      navigate("/user/create-transaction");
    }
  };

  const handleInviteTeamMember = () => {
    if (isApproved && !isFlagged) {
      setOpenInviteModal(true);
    } else if (!isApproved) {
      toast.error(
        "You can't invite a team member until an admin verifies your account",
        {
          duration: 4000,
        },
      );
    } else if (isFlagged) {
      toast.error(
        "Your account is flagged. You can't invite a team member until you are unflagged",
        {
          duration: 4000,
        },
      );
    }
  };

  return (
    <Dialog open={openInviteModal} onOpenChange={setOpenInviteModal}>
      <AlertDialog open={openAccessModal} onOpenChange={setOpenAccessModal}>
        <div className="px-2 pb-10 md:px-6">
          <div className="flex items-center justify-between">
            <h1 className="text-dark-green text-base font-semibold md:text-xl">
              {user?.business
                ? user.business.name
                : `Welcome, ${user?.fullName}`}
            </h1>
            <Button
              onClick={handleCreateTransaction}
              className="bg-dark-green px-2.5 hover:bg-green-800 md:px-4 md:py-5 md:text-sm"
            >
              Create Transaction
            </Button>
          </div>
          {isLoadingStat ? (
            <div className="flex flex-col space-y-3">
              <Skeleton className="h-[125px] w-full rounded-xl" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ) : (
            <div className="border-green-bg/20 mt-8 flex flex-col justify-between rounded-lg border p-6 md:flex-row md:items-center md:rounded-xl">
              {stats.map((stat, idx) => (
                <div
                  key={stat.label}
                  className={`flex flex-1 items-center justify-between px-4 py-2 ${
                    idx !== stats.length - 1
                      ? "md:border-green-bg/20 border-b md:border-r md:border-b-0"
                      : ""
                  }`}
                >
                  <div>
                    {isLoadingStat ? (
                      <Skeleton className="h-10 w-12" />
                    ) : (
                      <p className="text-2xl font-semibold text-green-800">
                        {stat.value}
                      </p>
                    )}
                    <p className="text-dark-grey font-medium">{stat.label}</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white p-2 shadow-lg">
                    {stat.icon}
                  </div>
                </div>
              ))}
            </div>
          )}
          {/*
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <Card className="rounded-none border-none bg-inherit shadow-none md:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-semibold text-green-700 md:-ml-6">
                  Analytics and Reports
                </CardTitle>
              </CardHeader>
              <CardContent className="rounded-xl border bg-white p-3">
                <div className="mb-4 flex flex-col gap-3 md:flex-row">
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className={`rounded-full text-xs transition-all ${
                        chartMode === "Market Trends"
                          ? "bg-dark-green text-white hover:bg-green-800 hover:text-white"
                          : "border-dark-green text-dark-green"
                      }`}
                      onClick={() => handleChartModeChange("Market Trends")}
                    >
                      Market Trends
                    </Button>
                    <Button
                      size="sm"
                      className={`rounded-full text-xs transition-all ${
                        chartMode === "Deal Success Rate"
                          ? "bg-dark-green text-white hover:bg-green-800 hover:text-white"
                          : "border-dark-green hover:bg-dark-green/10 text-dark-green border bg-white"
                      }`}
                      onClick={() => handleChartModeChange("Deal Success Rate")}
                    >
                      Deal Success Rate
                    </Button>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="h-2 w-2 rounded-full bg-green-700" />
                    <span>Completed</span>
                    <span className="ml-4 h-2 w-2 rounded-full bg-red-500" />
                    <span>Failed</span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="ml-4 flex items-center gap-1 rounded-md text-xs"
                        >
                          {timeframe} <ChevronDown size={16} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="text-xs">
                        <DropdownMenuItem
                          onClick={() => handleTimeframeChange("Daily")}
                        >
                          Daily
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleTimeframeChange("Weekly")}
                        >
                          Weekly
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleTimeframeChange("Monthly")}
                        >
                          Monthly
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <XAxis
                      dataKey={
                        timeframe === "Monthly"
                          ? "month"
                          : timeframe === "Weekly"
                            ? "week"
                            : "day"
                      }
                      stroke="#ccc"
                    />
                    <YAxis stroke="#ccc" domain={[0, 100]} />
                    <Tooltip
                      formatter={(value: number) => [`${value} Transactions`]}
                    />
                    <Line
                      type="monotone"
                      dataKey="completed"
                      stroke="#15803d"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="failed"
                      stroke="#ef4444"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div> */}
          <div className="my-12 rounded-none border-none bg-inherit shadow-none">
            <h2 className="text-dark-green mb-2 text-xl font-semibold">
              Compliance Alerts
            </h2>
            {isLoadingCompliance ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
            ) : (
              <div className="space-y-4 rounded-xl border p-4">
                <div>
                  <p className="font-medium text-gray-800">Users Flagged</p>
                  {compliance?.flaggedUsers.length === 0 ? (
                    <p className="text-xs text-gray-500">No flagged users</p>
                  ) : (
                    compliance?.flaggedUsers.map((alert, i) => (
                      <div key={i}>
                        <p className="text-xs text-gray-500">
                          <span className="font-medium text-gray-800">
                            User ID:{" "}
                          </span>{" "}
                          {alert.id}
                        </p>
                        <p className="text-xs text-gray-500">
                          <span className="font-medium text-gray-800">
                            Reason:{" "}
                          </span>{" "}
                          {alert.flagReason}
                        </p>
                      </div>
                    ))
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-800">
                    Submissions Flagged
                  </p>
                  {compliance?.flaggedSubmissions.length === 0 ? (
                    <p className="text-xs text-gray-500">
                      No flagged submissions
                    </p>
                  ) : (
                    compliance?.flaggedSubmissions.map((alert, i) => (
                      <div key={i}>
                        <p className="text-xs text-gray-500">
                          <span className="font-medium text-gray-800">
                            Submission ID:{" "}
                          </span>{" "}
                          {alert.id}
                        </p>
                        <p className="text-xs text-gray-500">
                          <span className="font-medium text-gray-800">
                            Reason:{" "}
                          </span>{" "}
                          {alert.flagReason}
                        </p>
                      </div>
                    ))
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-800">
                    Transactions Flagged
                  </p>
                  {compliance?.flaggedTransactions.length === 0 ? (
                    <p className="text-xs text-gray-500">
                      No flagged transactions
                    </p>
                  ) : (
                    compliance?.flaggedTransactions.map((alert, i) => (
                      <div key={i}>
                        <p className="text-xs text-gray-500">
                          <span className="font-medium text-gray-800">
                            Transaction ID:{" "}
                          </span>{" "}
                          {alert.id}
                        </p>
                        <p className="text-xs text-gray-500">
                          <span className="font-medium text-gray-800">
                            Reason:{" "}
                          </span>{" "}
                          {alert.flagReason}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          {user?.business && (
            <section className="my-8">
              <h2 className="text-dark-green text-xl font-semibold">
                Team Members
              </h2>
              <Button
                onClick={handleInviteTeamMember}
                className="bg-dark-green my-6 text-white hover:bg-green-800"
                size="lg"
              >
                Send Invite
              </Button>
              <DataTable
                columns={teamColumns}
                data={teamMembers?.results || []}
                isLoading={isLoading}
                isError={isError}
                refetch={refetch}
                searchPlaceholder="Search team members"
                searchKey="name"
                currentPage={currentPage}
                pageCount={pageCount}
                onPaginationChange={handlePageChange}
              />
            </section>
          )}
          <InviteUser onClose={() => setOpenInviteModal(false)} />
          {/* <ManageAccessModal
            onClose={() => setOpenAccessModal(false)}
            id={memberId}
          /> */}
        </div>
      </AlertDialog>
    </Dialog>
  );
};

export default UserDashboard;
