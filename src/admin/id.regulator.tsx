import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Button } from "../components/ui/button";
import DataTable from "../components/utils/table";
import { Dialog, DialogTrigger } from "../components/ui/dialog";
// import AddRegulatorModal from "../components/modals/add-regulator.modal";
import { ArrowLeft, EllipsisVertical } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { ViewButton } from "../components/utils/table";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// TODO: What does 'edit' a regulator does? What is the flow
// TODO: What happens when you 'view' an activity?
interface RegulatorData {
  id: number;
  timestamp: string;
  activity: string;
  entity: string;
}

const fetchTrxn = async (page = 0) => {
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const mockData: RegulatorData[] = [
    {
      id: 1,
      timestamp: "30th of May, 2025",
      activity: "Approved Transaction",

      entity: "Ade James",
    },
  ];

  return {
    data: mockData,
    meta: {
      totalPages: 5,
      currentPage: page,
    },
  };
};
const AdminRegulatorDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [currentPage, setCurrentPage] = useState(0);
  const { data, isLoading, isError } = useQuery({
    queryKey: ["organisations", currentPage],
    queryFn: () => fetchTrxn(currentPage),
  });
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const user = {
    name: "Adeola James",
    role: "Admin 1",
    email: "adeolajames@gmail.com",
    phone: "07038208253",
    status: "Active",
    lastLogin: "29 Feb 2025, 10:52 AM",
    createdAt: "20 Feb 2025",
    imageUrl: "https://github.com/shadcn.png",
  };

  const columns = useMemo<ColumnDef<RegulatorData>[]>(
    () => [
      {
        accessorKey: "timestamp",
        header: "Timestamp",
      },
      {
        accessorKey: "activity",
        header: "Activity",
      },
      {
        accessorKey: "entity",
        header: "Entity",
      },

      {
        id: "actions",
        header: "Action",
        cell: ({ row }) => (
          <ViewButton
            onClick={() => {
              navigate(`/admin/regulator/${row.original.id}`);
            }}
          />
        ),
      },
    ],
    [navigate],
  );
  return (
    <Dialog>
      <section className="px-2 md:px-6">
        <h1 className="text-dark-green ml-5 text-xl font-semibold">
          Regulator {id}
        </h1>
        <div className="mt-5 mb-8 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            <span className="bg-dark-green/10 flex h-8 w-8 items-center justify-center rounded-full">
              <ArrowLeft className="text-dark-green" />
            </span>
            All Regulators
          </Button>
          {/* For mobile */}
          <Popover>
            <div className="flex items-center justify-between md:hidden">
              <PopoverTrigger asChild>
                <button aria-label="Options" title="Options">
                  <EllipsisVertical className="text-dark-grey text-2xl" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="mr-12 w-64 px-2">
                <ul className="text-sm">
                  <li>
                    <button
                      type="button"
                      className="-mt-2 flex w-full cursor-pointer items-center gap-3 rounded px-2 py-3 text-start font-medium text-green-900 hover:bg-green-100"
                    >
                      Deactivate Regulator
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="mt-2 flex w-full cursor-pointer items-center gap-3 rounded px-2 py-3 text-start font-medium text-green-900 hover:bg-green-100"
                    >
                      Edit Regulator
                    </button>
                  </li>
                </ul>
              </PopoverContent>
            </div>
          </Popover>
          {/* For desktop */}
          <div className="hidden items-center justify-end gap-x-4 md:flex">
            <Button
              variant="outline"
              className="text-dark-green border-dark-green bg-inherit hover:text-green-800"
            >
              Deactivate
            </Button>
            <DialogTrigger asChild>
              <Button className="bg-dark-green min-w-28 hover:bg-green-800">
                Edit
              </Button>
            </DialogTrigger>
          </div>
        </div>
        <div className="rounded-2xl bg-white p-6">
          <div>
            <div className="mb-6 flex items-center gap-6">
              <img
                src={user.imageUrl}
                alt={user.name}
                className="h-20 w-20 rounded-full object-cover"
              />
              <div>
                <h2 className="text-xl font-semibold text-green-700">
                  {user.name}
                </h2>
                <p className="text-gray-500">{user.role}</p>
              </div>
            </div>

            <h2 className="mb-4 font-semibold text-green-700">
              Personal Information
            </h2>

            <div className="flex flex-wrap gap-8 text-sm font-medium text-gray-700 md:grid-cols-6">
              <div>
                <p className="mb-1 text-gray-500">Name</p>
                <p>{user.name}</p>
              </div>
              <div>
                <p className="mb-1 text-gray-500">Email Address</p>
                <p>{user.email}</p>
              </div>
              <div>
                <p className="mb-1 text-gray-500">Phone No</p>
                <p>{user.phone}</p>
              </div>
              <div>
                <p className="mb-1 text-gray-500">Status</p>
                <p className="font-medium text-green-600">{user.status}</p>
              </div>
              <div>
                <p className="mb-1 text-gray-500">Last Login</p>
                <p>{user.lastLogin}</p>
              </div>
              <div>
                <p className="mb-1 text-gray-500">Account creation date</p>
                <p>{user.createdAt}</p>
              </div>
            </div>
          </div>

          <h2 className="mt-12 mb-4 font-semibold text-green-700">
            Activity Log
          </h2>
          <DataTable
            columns={columns}
            data={data?.data || []}
            isLoading={isLoading}
            isError={isError}
            currentPage={currentPage}
            pageCount={data?.meta.totalPages || 5}
            onPaginationChange={handlePageChange}
            showSearch={false}
          />
        </div>
      </section>
      {/* <AddRegulatorModal /> */}
    </Dialog>
  );
};

export default AdminRegulatorDetail;
