const companyCategories = [
  { value: "Lcfe", label: "Lagos Commodity Futures Exchange (LCFE)" },
  { value: "Iso", label: "Lagos Independent System Operator (Lagos ISO)" },
  { value: "Nerc", label: "Nigerian Electricity Regulatory Commission (NERC)" },
  {
    value: "Nemsa",
    label: "Nigerian Electricity Management Service Agency (NEMSA)",
  },
  { value: "Sec", label: "Securities and Exchange Commission (SEC)" },
  { value: "Menr", label: "Ministry of Energy and Mineral Resources" },
  { value: "Mof", label: "Ministry of Finance" },
  {
    value: "Ficmo",
    label: "Financial Institutions and Capital Market Operators",
  },
  { value: "Fa", label: "Financial Advisers" },
  { value: "Ih", label: "Issuing Houses" },
  { value: "Vcf", label: "Venture Capital Firms" },
  { value: "Trustees", label: "Trustees" },
  { value: "Dmf", label: "Dealing Member Firms" },
];
const formatNumberWithCommas = (value: string | undefined): string => {
  if (value) {
    const numericValue = value.replace(/[^0-9]/g, "");
    return numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  return "";
};
const formatDate = (dateString: string | undefined): string => {
  if (!dateString) {
    return "";
  }
  const date = new Date(dateString);
  const day = date.getDate();
  const month = date.toLocaleString("en-US", { month: "long" });
  const year = date.getFullYear();

  function getDayWithOrdinal(n: number): string {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  const formattedDay = getDayWithOrdinal(day);

  return `${formattedDay} of ${month}, ${year}`;
};
const statusColor = (status: string | undefined) => {
  switch (status?.toLowerCase()) {
    case "approved":
      return "green-700";
    case "flagged":
      return "red-600";
    case "pending":
      return "yellow";
    default:
      return "gray-700";
  }
};

function convertDate(utcDateString: string | undefined) {
  if (!utcDateString) {
    return;
  }
  const date = new Date(utcDateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
const uploader = async ({
  format,
  body,
}: {
  format: string;
  body: FormData;
}) => {
  const res = await fetch(
    `${import.meta.env.VITE_API_URL}/upload/file/${format}`,
    {
      method: "POST",
      body,
    },
  );
  const response = await res.json();
  return {
    url: response.data.data.url,
  };
};
/**
 * Uploads a single File or returns the existing URL string.
 */
async function resolveFileUrl(
  fileOrUrl: string | File | null | undefined,
): Promise<string | undefined> {
  if (!fileOrUrl) return undefined;
  if (typeof fileOrUrl === "string") return fileOrUrl;
  // it's a File: build FormData and call uploader
  const formData = new FormData();
  formData.append("file", fileOrUrl);

  // infer format type
  const ext = fileOrUrl.name.split(".").pop()?.toLowerCase() ?? "";
  const imageTypes = [
    "jpg",
    "jpeg",
    "png",
    "gif",
    "webp",
    "bmp",
    "tiff",
    "svg",
    "heic",
    "avif",
  ];
  const format = imageTypes.includes(ext) ? "image" : ext;

  const res = await uploader({ format, body: formData });
  return res.url;
}
/**
 * Uploads an array of files/URLs, returning array of URLs.
 */
async function resolveFileArray(
  arr: Array<string | File> | null | undefined,
): Promise<string[] | undefined> {
  if (!arr) return undefined;
  const urls = await Promise.all(arr.map(resolveFileUrl));
  return urls.filter((u): u is string => Boolean(u));
}
type UserStatus = {
  isApproved?: boolean;
  isFlagged?: boolean;
  isVerified?: boolean;
};

const getUserStatus = (user: UserStatus | null | undefined): string => {
  if (!user) return "";
  if (user.isFlagged) {
    return "Flagged";
  }

  if (user.isApproved === true) {
    return "Approved";
  }

  if (user.isApproved === false) {
    return "Pending Approval";
  }

  if (user.isVerified === true) {
    return "Verified";
  }

  if (user.isVerified === false) {
    return "Pending Verification";
  }

  return "";
};
const timeAgo = (dateString: string): string => {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  const intervals = [
    { label: "year", seconds: 31536000 },
    { label: "month", seconds: 2592000 },
    { label: "day", seconds: 86400 },
    { label: "hr", seconds: 3600 },
    { label: "min", seconds: 60 },
    { label: "sec", seconds: 1 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1) {
      return `${count} ${interval.label}${count > 1 ? "s" : ""} ago`;
    }
  }

  return "just now";
};

export {
  companyCategories,
  formatNumberWithCommas,
  formatDate,
  statusColor,
  convertDate,
  uploader,
  resolveFileUrl,
  resolveFileArray,
  getUserStatus,
  timeAgo,
};
