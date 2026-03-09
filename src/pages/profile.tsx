import { useAuth } from "@/api/auth.context";
import { Button } from "@/components/ui/button";
import { getUserStatus } from "@/components/utils";
import PreviewFileList from "@/components/utils/preview-file";
import { Link } from "react-router";
const Profile = () => {
  const { user } = useAuth();

  const proofOfAddress = user?.profile?.proofOfAddress;
  const certifications = user?.profile?.certifications;
  const workHistory = user?.profile?.workHistory;
  const businessInfo = [
    { label: "Organisation Name", value: user?.business?.name },
    { label: "Organisation Address", value: user?.business?.address },
    {
      label: "Category",
      value: user?.business?.category?.name,
    },
    { label: "Registration Number", value: user?.business?.registrationNumber },
    { label: "Tax Identification Number", value: user?.business?.taxNumber },
  ];
  const proofOfAuthority = user?.business?.proofOfAuthority;
  const info = [
    { label: "Name", value: user?.fullName },
    { label: "Email Address", value: user?.email },
    { label: "Phone Number", value: user?.phone },
    { label: "BVN", value: user?.profile?.bvn || "N/A" },
    { label: "NIN", value: user?.profile?.nationalId || "N/A" },
    {
      label: "Status",
      value: (
        <span
          className={`${getUserStatus(user).includes("Flagged") ? "text-red-600" : getUserStatus(user).includes("Approved") ? "text-dark-green" : getUserStatus(user).includes("Pending") ? "text-yellow" : "text-dark-grey"}`}
        >
          {getUserStatus(user)}
        </span>
      ),
    },
    {
      label: "Account Type",
      value: (
        <span className="capitalize">
          {user?.type === "business" ? "Organisation" : "Operator"}
        </span>
      ),
    },
    { label: "Area of Expertise", value: user?.profile?.expertise || "N/A" },
    { label: "Years of experience", value: user?.profile?.experience || "N/A" },
    { label: "Number of submissions", value: user?.submissionCount },
  ];
  // const columns = useMemo<ColumnDef<ActivityData>[]>(
  //   () => [
  //     {
  //       accessorKey: "id",
  //       header: "User ID",
  //     },
  //     {
  //       accessorKey: "timestamp",
  //       header: "Timestamp",
  //     },
  //     {
  //       accessorKey: "action",
  //       header: "Action",
  //     },
  //     {
  //       accessorKey: "entity",
  //       header: "Entity Affected",
  //     },
  //   ],
  //   [],
  // );

  return (
    <div className="px-2 pb-10 md:px-6">
      <h1 className="text-dark-green text-xl font-semibold">Profile</h1>
      <div className="bg-dark-green mt-6 flex items-center gap-4 rounded-t-lg p-4">
        <div className="text-white">
          {user?.business ? (
            <p className="text-2xl font-medium">{user?.business.name}</p>
          ) : (
            <p className="text-2xl font-medium">{user?.fullName}</p>
          )}
          {user?.business && (
            <p className="mt-1 text-xs">You’re here as a representative</p>
          )}
        </div>
      </div>
      <div className="mt-5 flex justify-end">
        <Button className="bg-dark-green py-5 hover:bg-green-800" asChild>
          <Link to="/user/edit-profile">Edit Profile</Link>
        </Button>
      </div>
      <div className="my-10 space-y-8">
        {user?.business && (
          <>
            <h2 className="text-dark-green text-xl font-medium">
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
            <div className="mb-6 flex flex-col gap-8 md:mb-12 md:flex-row">
              {/* <PreviewFileList
                    title="Director's Identification Number"
                    files={directorId}
                  /> */}

              <PreviewFileList
                title="Director's Proof of Authority"
                files={proofOfAuthority}
              />
            </div>
          </>
        )}

        <h2 className="text-dark-green text-xl font-medium">
          Personal Information
        </h2>
        <div className="flex flex-row flex-wrap gap-8">
          {info.map((detail) => (
            <div key={detail.label}>
              <p className="font-medium text-gray-600">{detail.label}</p>
              <p className="text-xs">{detail.value || 0} </p>
            </div>
          ))}
        </div>

        <PreviewFileList title="Proof of Address" files={proofOfAddress} />

        <PreviewFileList title="Certifications" files={certifications} />

        <PreviewFileList title="Work History" files={workHistory} />
      </div>
    </div>
  );
};

export default Profile;
