import { useAuth } from "@/api/auth.context";
import { Organisation, useGetTeamMembers } from "@/api/hooks/organisation.hook";
import InviteUser from "@/components/modals/invite.modal";
// import ManageAccessModal from "@/components/modals/manage-access.modal";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { formatDate } from "@/components/utils";
import DataTable from "@/components/utils/table";
import { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";

const TeamMember = () => {
  const [openAccessModal, setOpenAccessModal] = useState(false);
  const [openInviteModal, setOpenInviteModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  // const [memberId, setMemberId] = useState("");
  const ITEMS_PER_PAGE = 10;
  const {
    data: teamMembers,
    isLoading,
    refetch,
    isError,
  } = useGetTeamMembers({ page: currentPage + 1, limit: ITEMS_PER_PAGE });
  const pageCount = teamMembers?.total
    ? Math.ceil(teamMembers.total / ITEMS_PER_PAGE)
    : 5;
  const { user } = useAuth();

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
  return (
    <main>
      <Dialog open={openInviteModal} onOpenChange={setOpenInviteModal}>
        <AlertDialog open={openAccessModal} onOpenChange={setOpenAccessModal}>
          <div className="bg-dark-green mt-6 flex items-center gap-4 rounded-t-lg p-4">
            <div className="text-white">
              <p className="text-2xl font-medium">{user?.business?.name}</p>
            </div>
          </div>
          <section className="my-8 flex items-center justify-between">
            <h1 className="text-dark-green text-xl font-semibold">
              Team Members
            </h1>
            <Button
              onClick={() => setOpenInviteModal(true)}
              className="bg-dark-green my-6 text-white hover:bg-green-800"
              size="lg"
            >
              Invite Team Member
            </Button>
          </section>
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
          <InviteUser onClose={() => setOpenInviteModal(false)} />
          {/* <ManageAccessModal
            onClose={() => setOpenAccessModal(false)}
            id={memberId}
          /> */}
        </AlertDialog>
      </Dialog>
    </main>
  );
};

export default TeamMember;
