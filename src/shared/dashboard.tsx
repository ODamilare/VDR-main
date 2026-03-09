import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import DataTable from "@/components/utils/table";
// import InfoSection from "./dashboard-info";
import {
  Clock,
  FileChartColumn,
  FileSpreadsheet,
  FileText,
  ShieldUser,
  Users,
  UsersRound,
} from "lucide-react";
import { CategoryData } from "@/api/hooks/transaction.hook";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import CreateCategoryModal from "@/components/modals/create-category.modal";
import { formatDate } from "@/components/utils";
import {
  useDeleteCategory,
  useGetCategories,
  useGetStat,
} from "@/api/hooks/admin.hook";
import LoadingBtn from "@/components/utils/loading-btn";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/api/auth.context";

const Dashboard = ({ role }: { role: "admin" | "regulator" }) => {
  const { admin } = useAuth();
  const { data: stat, isLoading: isLoadingStat } = useGetStat();
  const [openCategoryModal, setOpenCategoryModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const { mutate: deleteCategory, isPending: isDeletingCategory } =
    useDeleteCategory();
  const ITEMS_PER_PAGE = 20;
  const { data, isLoading, isError, refetch } = useGetCategories({
    page: currentPage + 1,
    limit: ITEMS_PER_PAGE,
  });
  const pageCount = data?.total ? Math.ceil(data.total / ITEMS_PER_PAGE) : 5;

  const stats =
    role === "admin"
      ? [
          {
            label: "Organisations",
            value: stat?.organizations,
            icon: <Users className="text-dark-green" />,
          },
          {
            label: "Total Admins",
            value: stat?.admins,
            icon: <ShieldUser className="text-dark-green" />,
          },
          {
            label: "Transactions",
            value: stat?.transactions,
            icon: <FileSpreadsheet className="text-dark-green" />,
          },
          {
            label: "Submissions",
            value: stat?.submissions,
            icon: <FileText className="text-dark-green" />,
          },
        ]
      : [
          {
            label: "Registered Operators",
            value: 30,
            icon: <UsersRound className="text-dark-green" />,
          },
          {
            label: "Active Transactions",
            value: 60,
            icon: <FileChartColumn size={18} className="text-dark-green" />,
          },
          {
            label: "Ongoing Projects",
            value: 10,
            icon: <Clock className="text-dark-green" />,
          },
          {
            label: "Submissions",
            value: 30,
            icon: <FileText className="text-dark-green" />,
          },
        ];

  const columns = useMemo<ColumnDef<CategoryData>[]>(
    () => [
      {
        accessorKey: "id",
        header: "Category ID",
      },
      {
        accessorKey: "image",
        header: "Category Image",
        cell: ({ row }) => (
          <img
            src={row.original.image || "/images/fallback.png"}
            alt={row.original.name}
            className="h-9 w-9 md:h-14 md:w-14"
          />
        ),
      },
      {
        accessorKey: "name",
        header: "Category Name",
      },

      {
        accessorKey: "createdAt",
        header: "Date Created",
        cell: ({ row }) => <>{formatDate(row.original.createdAt)}</>,
      },
      {
        header: "Action",
        cell: ({ row }) => (
          <LoadingBtn
            variant="outline"
            loading={isDeletingCategory}
            onClick={() => deleteCategory(row.original.id)}
            type="button"
            className="border-red-600 bg-inherit text-red-600 hover:text-red-700"
          >
            Delete
          </LoadingBtn>
        ),
      },
    ],
    [deleteCategory, isDeletingCategory],
  );
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };
  const handleCreateCategory = () => {
    setOpenCategoryModal(true);
  };

  return (
    <AlertDialog open={openCategoryModal} onOpenChange={setOpenCategoryModal}>
      <div className="px-2 md:px-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-dark-green text-xl font-semibold capitalize">
              Welcome, {admin?.role?.name || role}
            </h2>
          </div>
        </div>
        {isLoadingStat ? (
          <div className="flex flex-col space-y-3">
            <Skeleton className="h-[125px] w-[250px] rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-[250px]" />
              <Skeleton className="h-4 w-[200px]" />
            </div>
          </div>
        ) : (
          <div className="border-green-bg/20 mt-8 flex flex-col rounded-lg border p-2 md:flex-row md:items-center md:justify-between md:rounded-xl md:p-6">
            {stats.map((stat, idx) => (
              <div
                key={stat.label}
                className={`flex flex-1 items-center justify-between px-4 py-2 ${
                  idx !== stats.length - 1
                    ? "md:border-green-bg/20 md:border-r"
                    : ""
                }`}
              >
                <div>
                  <h2 className="text-2xl font-semibold text-green-800">
                    {stat.value}
                  </h2>
                  <p className="text-dark-grey font-medium">{stat.label}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white p-2 shadow-lg">
                  {stat.icon}
                </div>
              </div>
            ))}
          </div>
        )}
        {/* <InfoSection role={role} /> */}
        <div className="py-8">
          <section className="flex items-center justify-between">
            <h2 className="text-dark-green text-base font-semibold md:text-xl">
              Categories
            </h2>
            <AlertDialogTrigger asChild>
              <Button
                onClick={handleCreateCategory}
                className="bg-dark-green px-2.5 text-sm text-white hover:bg-green-800 hover:no-underline md:px-4 md:py-5 md:text-base"
              >
                Create Category
              </Button>
            </AlertDialogTrigger>
          </section>
          <DataTable
            columns={columns}
            data={data?.results || []}
            isLoading={isLoading}
            isError={isError}
            refetch={refetch}
            searchKey="name"
            currentPage={currentPage}
            pageCount={pageCount}
            onPaginationChange={handlePageChange}
            searchPlaceholder="Search categories..."
          />
        </div>
      </div>
      <CreateCategoryModal onClose={() => setOpenCategoryModal(false)} />
    </AlertDialog>
  );
};

export default Dashboard;
