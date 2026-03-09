import { useGetCategoryDocuments } from "@/api/hooks/admin.hook";
import AddCategoryDocument from "@/components/modals/add-document.modal";
import { AlertDialog, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import ErrorPage from "@/components/utils/error-page";
import LoadingPage from "@/components/utils/loading-page";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";

const CategoryDetail = () => {
  const [openModal, setOpenModal] = useState(false);

  const { id } = useParams();
  const [searchParam] = useSearchParams();
  const name = searchParam.get("name") as string;

  const { data, isLoading, error, refetch } = useGetCategoryDocuments(
    Number(id),
  );

  const navigate = useNavigate();
  if (isLoading) return <LoadingPage />;
  if (error) return <ErrorPage error={error} refetch={refetch} />;

  return (
    <div>
      <AlertDialog open={openModal} onOpenChange={setOpenModal}>
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <span className="bg-dark-green/10 flex h-8 w-8 items-center justify-center rounded-full">
            <ArrowLeft className="text-dark-green" />
          </span>
          All Categories
        </Button>
        <div className="mt-6 flex items-center justify-between">
          <h1 className="text-dark-green text-xl font-semibold">{name}</h1>
          <AlertDialogTrigger asChild>
            <Button className="bg-dark-green hover:bg-green-800">
              Add document
            </Button>
          </AlertDialogTrigger>
        </div>

        <h2 className="text-dark-green mt-10 text-lg font-semibold">
          Required Documents
        </h2>
        <ul className="mt-3 list-decimal space-y-3 pb-10 pl-8 font-medium">
          {data?.results.map((doc) => (
            <li key={doc.id}>{doc.document.name}</li>
          ))}
        </ul>
        <AddCategoryDocument onClose={() => setOpenModal(false)} />
      </AlertDialog>
    </div>
  );
};

export default CategoryDetail;
