import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import DataTable, { ViewButton } from "../components/utils/table";
import { SubmissionData } from "@/api/hooks/submission.hook";
import { formatDate } from "@/components/utils";
import { useGetSubmissions } from "@/api/hooks/admin.hook";

const Submission = ({ role }: { role: "admin" | "regulator" }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const ITEMS_PER_PAGE = 20;
  const { data, isLoading, isError, refetch } = useGetSubmissions({
    page: currentPage + 1,
    limit: ITEMS_PER_PAGE,
  });
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };
  const pageCount = data?.total ? Math.ceil(data.total / ITEMS_PER_PAGE) : 5;

  const columns = useMemo<ColumnDef<SubmissionData>[]>(
    () => [
      {
        accessorKey: "id",
        header: "Submission ID",
      },
      {
        id: "name",
        accessorKey: "author.fullName",
        header: "Submission Owner",
        cell: ({ row }) =>
          row.original.business
            ? row.original.business.name
            : row.original.author.fullName,
      },
      {
        accessorKey: "transaction.name",
        header: "Transaction Name",
      },
      {
        accessorKey: "createdAt",
        header: "Submission Date",
        cell: ({ row }) => <span>{formatDate(row.original.createdAt)}</span>,
      },
      {
        id: "actions",
        header: "Action",
        cell: ({ row }) => (
          <ViewButton href={`/${role}/submission/${row.original.id}`} />
        ),
      },
    ],
    [role],
  );

  return (
    <section className="px-2 md:px-6">
      <h1 className="text-dark-green text-xl font-semibold">All Submissions</h1>
      <DataTable
        columns={columns}
        data={data?.results || []}
        isLoading={isLoading}
        isError={isError}
        refetch={refetch}
        searchPlaceholder="Search submissions..."
        searchKey="name"
        currentPage={currentPage}
        pageCount={pageCount}
        onPaginationChange={handlePageChange}
      />
    </section>
  );
};

export default Submission;
