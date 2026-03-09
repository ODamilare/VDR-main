import { useNavigate } from "react-router";
import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import DataTable, { ViewButton } from "@/components/utils/table";
import { Button } from "@/components/ui/button";
import {
  Organisation as OrganisationType,
  useGetAllOrganisations,
} from "@/api/hooks/admin.hook";
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import InviteUsersAsAdmin from "@/components/modals/invite-user.modal";
import { formatDate } from "@/components/utils";

const Organisation = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(0);
  const [openModal, setOpenModal] = useState(false);
  const ITEMS_PER_PAGE = 20;

  const { data, refetch, isLoading, isError } = useGetAllOrganisations({
    page: currentPage + 1,
    limit: ITEMS_PER_PAGE,
  });
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };
  const pageCount = data?.total ? Math.ceil(data.total / ITEMS_PER_PAGE) : 5;

  const columns = useMemo<ColumnDef<OrganisationType>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
      },
      {
        accessorKey: "registrationNumber",
        header: "Registration Number",
      },
      {
        accessorKey: "joined",
        header: "Date Joined",
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        id: "actions",
        header: "Action",
        cell: ({ row }) => (
          <ViewButton
            onClick={() => {
              navigate(`/admin/organisation/${row.original.id}`);
            }}
          />
        ),
      },
    ],
    [navigate],
  );

  return (
    <AlertDialog open={openModal} onOpenChange={setOpenModal}>
      <section className="px-2 md:px-6">
        <div className="flex items-center justify-between">
          <h1 className="text-dark-green text-lg font-semibold md:text-xl">
            Organisations
          </h1>
          <AlertDialogTrigger asChild>
            <Button className="bg-dark-green px-3 text-sm hover:bg-green-800 md:px-4 md:text-base">
              Invite Organisation
            </Button>
          </AlertDialogTrigger>
        </div>
      </section>
      <DataTable
        data={data?.results || []}
        searchPlaceholder="Search organisations..."
        searchKey="name"
        columns={columns}
        currentPage={currentPage}
        onPaginationChange={handlePageChange}
        pageCount={pageCount}
        isLoading={isLoading}
        isError={isError}
        refetch={refetch}
      />
      <InviteUsersAsAdmin
        label="Organisation"
        action="business"
        onClose={() => setOpenModal(false)}
      />
    </AlertDialog>
  );
};

export default Organisation;
