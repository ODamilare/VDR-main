import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { ColumnDef } from "@tanstack/react-table";
import DataTable, { ViewButton } from "@/components/utils/table";
import { User } from "@/api/hooks/user.hook";
import { formatDate, getUserStatus } from "@/components/utils";
import { Button } from "@/components/ui/button";
import InviteUsersAsAdmin from "@/components/modals/invite-user.modal";
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useGetAllOperators } from "@/api/hooks/admin.hook";

const Operator = ({ role }: { role: "admin" | "regulator" }) => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(0);
  const [openModal, setOpenModal] = useState(false);
  const ITEMS_PER_PAGE = 20;

  const { data, isLoading, isError, refetch } = useGetAllOperators({
    page: currentPage + 1,
    limit: ITEMS_PER_PAGE,
  });
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };
  const pageCount = data?.total ? Math.ceil(data.total / ITEMS_PER_PAGE) : 5;

  const columns = useMemo<ColumnDef<User>[]>(
    () => [
      {
        accessorKey: "fullName",
        header: "Operator Name",
      },
      {
        accessorKey: "phone",
        header: "Contact No",
      },
      {
        accessorKey: "createdAt",
        header: "Date Joined",
        cell: ({ row }) => <span>{formatDate(row.original.createdAt)}</span>,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <span
            className={`${getUserStatus(row.original).includes("Flagged") ? "text-red-600" : getUserStatus(row.original).includes("Approved") ? "text-dark-green" : getUserStatus(row.original).includes("Pending") ? "text-yellow" : "text-dark-grey"}`}
          >
            {getUserStatus(row.original)}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Action",
        cell: ({ row }) => (
          <ViewButton
            onClick={() => {
              navigate(`/${role}/operator/${row.original.id}`);
            }}
          />
        ),
      },
    ],
    [navigate, role],
  );

  return (
    <AlertDialog open={openModal} onOpenChange={setOpenModal}>
      <div className="px-2 md:px-6">
        <section className="flex items-center justify-between">
          <h1 className="text-dark-green text-lg font-semibold md:text-xl">
            All Operators
          </h1>
          <AlertDialogTrigger asChild>
            <Button
              type="button"
              className="bg-dark-green px-3 text-sm text-white hover:bg-green-800 md:px-4 md:text-base"
            >
              Invite Operator
            </Button>
          </AlertDialogTrigger>
        </section>
        <DataTable
          columns={columns}
          searchPlaceholder="Search operators..."
          searchKey="fullName"
          currentPage={currentPage}
          onPaginationChange={handlePageChange}
          pageCount={pageCount}
          data={data?.results || []}
          isLoading={isLoading}
          isError={isError}
          refetch={refetch}
        />
        <InviteUsersAsAdmin
          label="Operator"
          action="individual"
          onClose={() => setOpenModal(false)}
        />
      </div>
    </AlertDialog>
  );
};

export default Operator;
