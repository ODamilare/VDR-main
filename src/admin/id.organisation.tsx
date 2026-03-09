import {
  Organisation,
  useGetOrganisation,
  useGetOrganisationMembers,
} from "@/api/hooks/admin.hook";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/components/utils";
import ErrorPage from "@/components/utils/error-page";
import LoadingPage from "@/components/utils/loading-page";
import PreviewFileList from "@/components/utils/preview-file";
import DataTable from "@/components/utils/table";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowLeft } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";

const OrganisationDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const {
    data,
    isLoading: isLoadingOrganisation,
    error,
    refetch: refetchOrganisation,
  } = useGetOrganisation(parseInt(id as string));
  const {
    data: members,
    isLoading,
    isError,
    refetch,
  } = useGetOrganisationMembers(parseInt(id as string));
  console.log({ members });
  const [currentPage, setCurrentPage] = useState(0);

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
  const businessInfo = [
    { label: "Organisation Name", value: data?.name },
    { label: "Organisation Address", value: data?.address },
    {
      label: "Category",
      value: data?.category?.name,
    },
    { label: "Registration Number", value: data?.registrationNumber },
    { label: "Tax Identification Number", value: data?.taxNumber },
  ];

  if (isLoadingOrganisation) return <LoadingPage />;

  if (error) return <ErrorPage error={error} refetch={refetchOrganisation} />;

  return (
    <main className="px-2 pb-10 md:px-6">
      <div className="mt-4 flex justify-between">
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <span className="bg-dark-green/10 flex h-8 w-8 items-center justify-center rounded-full">
            <ArrowLeft className="text-dark-green" />
          </span>
          All Organisations
        </Button>
      </div>
      <div className="bg-dark-green mt-5 flex items-center gap-4 rounded-t-lg p-4">
        <div className="text-white">
          <p className="text-2xl font-medium">{data?.name}</p>
        </div>
      </div>

      <h2 className="text-dark-green my-8 text-xl font-medium">
        Organisation Information
      </h2>
      <div className="flex flex-wrap gap-8">
        {businessInfo.map((detail) => (
          <div key={detail.label}>
            <p className="font-medium text-gray-600">{detail.label}</p>
            <p className="text-xs">{detail.value || 0} </p>
          </div>
        ))}
      </div>
      <div className="my-6 flex flex-col gap-8 md:mb-12 md:flex-row">
        {/* <PreviewFileList
          title="Director's Identification Number"
          files={data?.directorId}
        /> */}

        <PreviewFileList
          title="Director's Proof of Authority"
          files={data?.proofOfAuthority}
        />
        <PreviewFileList title="CAC  Certificate" files={data?.cac} />
        <PreviewFileList title="MEMART" files={data?.memart} />
      </div>
      <section className="my-8">
        <h2 className="text-dark-green text-lg font-semibold">Team Members</h2>
        <DataTable
          columns={teamColumns}
          data={members?.results || []}
          isLoading={isLoading}
          isError={isError}
          searchPlaceholder="Search team members..."
          searchKey="name"
          refetch={refetch}
          currentPage={currentPage}
          pageCount={5}
          onPaginationChange={handlePageChange}
        />
      </section>
    </main>
  );
};

export default OrganisationDetail;
