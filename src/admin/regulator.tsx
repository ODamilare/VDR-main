import { useMemo, useState } from "react";
import { Button } from "../components/ui/button";
import DataTable from "../components/utils/table";
import AddRegulatorModal from "../components/modals/add-regulator.modal";
import { ColumnDef } from "@tanstack/react-table";
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { formatDate } from "@/components/utils";
import { User } from "@/api/hooks/user.hook";
import { useControlMod, useGetAllMods } from "@/api/hooks/admin.hook";
import LoadingBtn from "@/components/utils/loading-btn";
import ManageAccessModal from "@/components/modals/manage-access.modal";

const AdminRegulator = () => {
  const [openModal, setOpenModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [regulatorId, setRegulatorId] = useState("");
  const [openAccessModal, setOpenAccessModal] = useState(false);
  const ITEMS_PER_PAGE = 10;
  const { data, isLoading, isError, refetch } = useGetAllMods({
    page: currentPage + 1,
    limit: ITEMS_PER_PAGE,
    role: "regulator",
  });
  const { mutate, isPending } = useControlMod();

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };
  const pageCount = data?.total ? Math.ceil(data.total / ITEMS_PER_PAGE) : 5;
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
        header: "Access Control",
        cell: ({ row }) => (
          <Button
            onClick={() => {
              setOpenAccessModal(true);
              setRegulatorId(row.original.id);
            }}
            variant="outline"
            className="bg-inherit"
          >
            Manage Access
          </Button>
        ),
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
    <AlertDialog onOpenChange={setOpenModal} open={openModal}>
      <section className="px-2 md:px-6">
        <div className="flex items-center justify-between">
          <h1 className="text-dark-green text-xl font-semibold">
            All Regulators
          </h1>
          <AlertDialogTrigger asChild>
            <Button className="bg-dark-green hover:bg-green-800">
              Add Regulator
            </Button>
          </AlertDialogTrigger>
        </div>
        <AlertDialog open={openAccessModal} onOpenChange={setOpenAccessModal}>
          <DataTable
            columns={columns}
            isLoading={isLoading}
            isError={isError}
            searchPlaceholder="Search regulators..."
            currentPage={currentPage}
            data={data?.results || []}
            refetch={refetch}
            searchKey="fullName"
            pageCount={pageCount}
            onPaginationChange={handlePageChange}
          />
          <ManageAccessModal
            id={regulatorId}
            onClose={() => setOpenAccessModal(false)}
          />
        </AlertDialog>
      </section>
      <AddRegulatorModal role="regulator" onClose={() => setOpenModal(false)} />
    </AlertDialog>
  );
};

export default AdminRegulator;
