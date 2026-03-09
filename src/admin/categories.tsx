import { useMemo, useState } from "react";
import DataTable, { ViewButton } from "../components/utils/table";
import { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "@/components/utils";
import {
  Organisation,
  useDeleteOrganisationCategory,
  useGetOrganisationCategories,
} from "@/api/hooks/admin.hook";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import CreateOrganizationCategory from "@/components/modals/create-organization-category";
import LoadingBtn from "@/components/utils/loading-btn";

const Categories = () => {
  const [currentPage, setCurrentPage] = useState(0);
  const { mutate: deleteCategory, isPending: isDeletingCategory } =
    useDeleteOrganisationCategory();
  const [openModal, setOpenModal] = useState(false);
  const ITEMS_PER_PAGE = 20;

  const { data, isLoading, isError, refetch } = useGetOrganisationCategories({
    page: currentPage + 1,
    limit: ITEMS_PER_PAGE,
  });
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };
  const pageCount = data?.total ? Math.ceil(data.total / ITEMS_PER_PAGE) : 5;
  const columns = useMemo<ColumnDef<Organisation>[]>(
    () => [
      {
        accessorKey: "id",
        header: "ID",
      },
      {
        accessorKey: "name",
        header: "Category Name",
      },
      {
        accessorKey: "createdAt",
        header: "Date Created",
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        header: "View",
        cell: ({ row }) => (
          <ViewButton
            href={`/admin/category/${row.original.id}?name=${row.original.name}`}
          />
        ),
      },
      {
        header: "Action",
        cell: ({ row }) => (
          <LoadingBtn
            variant="outline"
            loading={isDeletingCategory}
            onClick={() => deleteCategory(row.original.id)}
            type="button"
            className="border-red-600 bg-inherit text-sm text-red-600 hover:text-red-400"
          >
            Delete
          </LoadingBtn>
        ),
      },
    ],
    [deleteCategory, isDeletingCategory],
  );

  return (
    <AlertDialog open={openModal} onOpenChange={setOpenModal}>
      <div className="px-2 md:px-6">
        <section className="flex items-center justify-between">
          <h1 className="text-dark-green font-semibold md:text-xl">
            Organisation Categories
          </h1>
          <AlertDialogTrigger asChild>
            <Button className="bg-dark-green hover:bg-green-800">
              Create category
            </Button>
          </AlertDialogTrigger>
        </section>
        <DataTable
          columns={columns}
          data={data?.results || []}
          isLoading={isLoading}
          isError={isError}
          refetch={refetch}
          searchPlaceholder="Search organisation categories..."
          searchKey="name"
          currentPage={currentPage}
          pageCount={pageCount}
          onPaginationChange={handlePageChange}
        />
      </div>
      <CreateOrganizationCategory onClose={() => setOpenModal(false)} />
    </AlertDialog>
  );
};

export default Categories;
