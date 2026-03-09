import { useMemo, useState } from "react";
import { Button } from "../components/ui/button";
import DataTable from "../components/utils/table";
import AddRegulatorModal from "../components/modals/add-regulator.modal";
import { ColumnDef } from "@tanstack/react-table";
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useControlMod, useGetAllMods } from "@/api/hooks/admin.hook";
import { User } from "@/api/hooks/user.hook";
import { formatDate } from "@/components/utils";
import LoadingBtn from "@/components/utils/loading-btn";

const Admin = () => {
  const [openModal, setOpenModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const ITEMS_PER_PAGE = 10;
  const { data, isLoading, isError, refetch } = useGetAllMods({
    page: currentPage + 1,
    limit: ITEMS_PER_PAGE,
    role: "admin",
  });
  const { mutate, isPending } = useControlMod();

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };
  const pageCount = data?.total ? Math.ceil(data.total / 10) : 5;
  const columns = useMemo<ColumnDef<User>[]>(
    () => [
      {
        accessorKey: "fullName",
        header: "Name",
      },
      {
        accessorKey: "email",
        header: "Email",
      },
      {
        accessorKey: "createdAt",
        header: "Date Created",
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        header: "Action",
        cell: ({ row }) =>
          row.original.isDeactivated ? (
            <LoadingBtn
              loading={isPending}
              onClick={() =>
                mutate({ action: "activate", id: row.original.id })
              }
              variant="outline"
              className="border-green-500 bg-inherit text-green-500"
            >
              Activate
            </LoadingBtn>
          ) : (
            <LoadingBtn
              loading={isPending}
              onClick={() =>
                mutate({ action: "deactivate", id: row.original.id })
              }
              variant="outline"
              className="border-red-500 bg-inherit text-red-500"
            >
              Deactivate
            </LoadingBtn>
          ),
      },
    ],
    [isPending, mutate],
  );

  return (
    <AlertDialog open={openModal} onOpenChange={setOpenModal}>
      <section className="px-2 md:px-6">
        <div className="flex items-center justify-between">
          <h1 className="text-dark-green text-xl font-semibold">All Admins</h1>
          <AlertDialogTrigger asChild>
            <Button className="bg-dark-green hover:bg-green-800">
              Add Admin
            </Button>
          </AlertDialogTrigger>
        </div>
        <DataTable
          columns={columns}
          isLoading={isLoading}
          isError={isError}
          searchPlaceholder="Search admins..."
          currentPage={currentPage}
          data={data?.results || []}
          refetch={refetch}
          searchKey="fullName"
          pageCount={pageCount}
          onPaginationChange={handlePageChange}
        />
      </section>
      <AddRegulatorModal role="admin" onClose={() => setOpenModal(false)} />
    </AlertDialog>
  );
};

export default Admin;
