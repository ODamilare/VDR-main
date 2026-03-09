import { useMemo, useState } from "react";
import DataTable, { ViewButton } from "../components/utils/table";
import { ColumnDef } from "@tanstack/react-table";
import { formatDate, getUserStatus } from "@/components/utils";
import {
  useGetAllUsers,
  useGetOrganisationCategories,
} from "@/api/hooks/admin.hook";
import { User } from "@/api/hooks/user.hook";

const Compliance = () => {
  const [currentPage, setCurrentPage] = useState(0);
  const ITEMS_PER_PAGE = 20;
  const { data, isLoading, isError, refetch } = useGetAllUsers({
    page: currentPage + 1,
    limit: ITEMS_PER_PAGE,
  });

  const { data: categories } = useGetOrganisationCategories({
    page: currentPage + 1,
    limit: ITEMS_PER_PAGE,
  });
  const pageCount = Math.ceil(Number(data?.results.length) / ITEMS_PER_PAGE);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const columns = useMemo<ColumnDef<User>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <span className="capitalize">
            {row.original.business
              ? row.original.business.name
              : row.original.user?.fullName}
          </span>
        ),
      },
      {
        accessorKey: "type",
        header: "Type",
        cell: ({ row }) => (
          <span className="capitalize">
            {row.original.business ? "Organisation" : "Operator"}
          </span>
        ),
      },
      {
        header: "Category",
        cell: ({ row }) => (
          <span className="capitalize">
            {row.original.business
              ? categories?.results.find(
                  (category) =>
                    category.id === row.original.business?.categoryId,
                )?.name
              : "N/A"}
          </span>
        ),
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
        accessorKey: "createdAt",
        header: "Date Joined",
        cell: ({ row }) =>
          formatDate(row.original.business?.createdAt) ||
          formatDate(row.original.user?.createdAt),
      },
      {
        header: "Action",
        cell: ({ row }) => (
          <ViewButton
            href={
              row.original.business
                ? `/admin/compliance/${row.original.business?.id}?type=organisation`
                : `/admin/compliance/${row.original.user?.id}?type=operator`
            }
          />
        ),
      },
    ],
    [categories?.results],
  );

  return (
    <section className="px-2 md:px-6">
      <h1 className="text-dark-green text-xl font-semibold">All Compliance</h1>
      <DataTable
        columns={columns}
        data={data?.results || []}
        isLoading={isLoading}
        isError={isError}
        refetch={refetch}
        searchPlaceholder="Search compliance..."
        searchKey="name"
        currentPage={currentPage}
        pageCount={pageCount}
        onPaginationChange={handlePageChange}
      />
    </section>
  );
};

export default Compliance;
