import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Flag } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import AddCommentModal from "@/components/modals/add-comment.modal";
import LoadingPage from "@/components/utils/loading-page";
import PreviewFileList from "@/components/utils/preview-file";
import { formatDate, getUserStatus } from "@/components/utils";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { useGetSingleUOperator } from "@/api/hooks/admin.hook";
import ErrorPage from "@/components/utils/error-page";

const OperatorDetail = () => {
  const [openFlagModal, setOpenFlagModal] = useState(false);
  const { id } = useParams();
  const operatorId = String(id);
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useGetSingleUOperator(operatorId);
  // const { mutateAsync: flag, isPending: isFlagging } = useFlagOperator();
  // const { mutate: approve, isPending: isApproving } = useApproveOperator();

  // const handleFlag = async (data: FlagFormValues) => {
  //   await flag({ id: operatorId, data });
  //   setOpenFlagModal(false);
  // };
  const info = [
    { label: "Name", value: data?.fullName },
    { label: "Email Address", value: data?.email },
    { label: "Phone Number", value: data?.phone },
    {
      label: "Status",
      value: (
        <span
          className={`${getUserStatus(data).includes("Flagged") ? "text-red-600" : getUserStatus(data).includes("Approved") ? "text-dark-green" : getUserStatus(data).includes("Pending") ? "text-yellow" : "text-dark-grey"}`}
        >
          {getUserStatus(data)}
        </span>
      ),
    },
    {
      label: "Account Type",
      value: <span className="capitalize">{data?.type}</span>,
    },
    { label: "Date Joined", value: formatDate(data?.createdAt) },
    { label: "Area of Expertise", value: data?.profile?.expertise || "N/A" },
    { label: "Years of experience", value: data?.profile?.experience || "N/A" },
    { label: "Number of submissions", value: data?.submissionCount },
  ];

  const certifications = data?.profile?.certifications;
  const workHistory = data?.profile?.workHistory;

  if (isLoading) return <LoadingPage />;
  if (error) return <ErrorPage refetch={refetch} error={error} />;

  return (
    <AlertDialog open={openFlagModal} onOpenChange={setOpenFlagModal}>
      <Dialog>
        <div className="px-2 md:px-6">
          <div className="mt-4 flex justify-between">
            <Button variant="ghost" onClick={() => navigate(-1)}>
              <span className="bg-dark-green/10 flex h-8 w-8 items-center justify-center rounded-full">
                <ArrowLeft className="text-dark-green" />
              </span>
              All Operators
            </Button>
            {/* {!data?.isApproved && (
              <LoadingBtn
                loading={isApproving}
                onClick={() => approve(operatorId)}
                variant="default"
                className="bg-dark-green hover:bg-dark-green/80"
              >
                Approve
              </LoadingBtn>
            )} */}
          </div>
          <div className="border-dark-green/10 mt-8 rounded-lg border p-4 pb-20 md:col-span-9 md:mb-0 md:rounded-2xl">
            <div className="mt-4 flex flex-col items-center justify-between md:flex-row">
              <div className="text-dark-green flex items-center gap-4">
                {/* <Avatar className="h-14 w-14 md:h-20 md:w-20">
                  <AvatarImage
                    src="https://github.com/shadcn.png"
                    alt="@shadcn"
                  />
                  <AvatarFallback>N/A</AvatarFallback>
                </Avatar> */}
                <p className="text-2xl font-medium">{data?.fullName}</p>
                {/* <div>
                <p className="text-dark-grey mt-1 text-sm">Operator</p>
              </div> */}
              </div>
              <div className="mt-6 flex items-center gap-6 md:mt-0 md:justify-end">
                <Button
                  variant="ghost"
                  disabled={getUserStatus(data) === "Flagged"}
                  onClick={() => setOpenFlagModal(true)}
                  className="flex flex-col gap-y-2 text-red-500 hover:text-red-600"
                >
                  <div className="flex w-8 items-center justify-center rounded-full bg-red-500/10 py-2">
                    <Flag className="fill-red-500 text-red-500" />
                  </div>
                  Flag Operator
                </Button>
                {/* <DialogTrigger asChild>
                  <Button
                    variant="ghost"
                    className="text-dark-green flex flex-col gap-y-2 hover:text-green-700"
                  >
                    <div className="bg-dark-green/10 flex w-8 items-center justify-center rounded-full py-2">
                      <Comment />
                    </div>
                    Add a comment
                  </Button>
                </DialogTrigger> */}
              </div>
            </div>

            <div className="my-10 space-y-8">
              <h1 className="text-dark-green text-xl font-medium">
                Personal Information
              </h1>
              <div className="flex flex-col flex-wrap gap-8 md:flex-row">
                {info.map((detail) => (
                  <div key={detail.label}>
                    <p className="font-medium text-gray-600">{detail.label}</p>
                    <p className="text-xs">{detail.value || 0} </p>
                  </div>
                ))}
              </div>
              {certifications && certifications.length > 0 ? (
                <PreviewFileList
                  title="Certifications"
                  files={certifications}
                />
              ) : (
                <div>
                  <h2 className="text-dark-green mb-1 text-xl font-medium">
                    Certification
                  </h2>
                  <p className="text-sm">No Certification uploaded</p>
                </div>
              )}
              {workHistory && workHistory.length > 0 ? (
                <PreviewFileList title="Work History" files={workHistory} />
              ) : (
                <div>
                  <h2 className="text-dark-green mb-1 text-xl font-medium">
                    Work History
                  </h2>
                  <p className="text-sm">No Work History uploaded</p>
                </div>
              )}
              {/* <div>
                <h2 className="text-dark-green mb-3 text-lg font-medium">
                  Comment (s)
                </h2>
                <div className="space-y-4">
                  {comments.map((text, idx) => (
                    <div
                      key={idx}
                      className="flex w-fit rounded-md bg-white p-4 text-xs text-gray-800"
                    >
                      <span>{text}</span>
                    </div>
                  ))}
                </div>
              </div> */}
            </div>
          </div>
        </div>
        <AddCommentModal />
      </Dialog>
      {/* <FlagOperatorModal
        action="operator"
        isLoading={isFlagging}
        onSubmit={handleFlag}
      /> */}
    </AlertDialog>
  );
};

export default OperatorDetail;
