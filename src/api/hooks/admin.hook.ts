import { useMutation, useQuery } from "@tanstack/react-query";
import { adminApiRequest } from "../admin-client";
import { User, UserResponse } from "./user.hook";
import { toast } from "sonner";
import { queryClient } from "../client";
import {
  CategoryResponse,
  Transaction,
  TransactionParam,
  TransactionResponse,
} from "./transaction.hook";
import { AllSubmissions, SubmissionData } from "./submission.hook";
export type Organisation = {
  address: string;
  createdAt: string;
  description: string;
  id: number;
  name: string;
  proofOfAuthority: string;
  registrationNumber: string;
  taxNumber: string;
  cac?: string;
  memart?: string;
  userCount: number;
  isRedeemed?: boolean;
  category: {
    id: number;
    name: string;
  };
  isApproved: boolean;
  isFlagged: boolean;
  isVerified: boolean;
};
type OrganisationResult = {
  limit: number;
  page: number;
  total: number;
  results: Organisation[];
};
type Param = {
  page?: number;
  limit?: number;
  role?: string;
};
type CreateCategory = {
  name: string;
  image?: string;
};
type StatResponse = {
  admins: number;
  transactions: number;
  submissions: number;
  organizations: number;
};
type Permission = {
  action: {
    id: number;
    name: string;
  };
  id: number;
  permissionId: number;
  resource: {
    id: number;
    name: string;
  };
};
type DocumentResponse = {
  results: Document[];
};
type Document = {
  id: number;
  status: string;
  url: string;
  document: {
    name: string;
    id: number;
  };
  documents: {
    name: string;
    id: number;
  };
};

type ExternalInfo = {
  results: {
    verification: {
      status: string;
    };
  };
};
const useGetBvnDetails = (id: string, enabled: boolean) => {
  return useQuery<ExternalInfo>({
    queryKey: ["user", "bvn", id],
    queryFn: () => {
      return adminApiRequest<ExternalInfo>({
        url: `users/${id}/bvn/details`,
        method: "GET",
      });
    },
    enabled,
  });
};
const useGetNinDetails = (id: string, enabled: boolean) => {
  return useQuery<ExternalInfo>({
    queryKey: ["user", id, "nin"],
    queryFn: () => {
      return adminApiRequest<ExternalInfo>({
        url: `users/${id}/nin/details`,
        method: "GET",
      });
    },
    enabled,
  });
};
const useGetStat = () => {
  return useQuery<StatResponse>({
    queryKey: ["stat"],
    queryFn: () => {
      return adminApiRequest<StatResponse>({
        url: "statistics",
        method: "GET",
      });
    },
  });
};
// Organisations
const useGetAllOrganisations = (params: Param = {}) => {
  return useQuery<OrganisationResult>({
    queryKey: ["organisation", params],
    queryFn: () => {
      return adminApiRequest<OrganisationResult>({
        url: "organizations",
        method: "GET",
        params,
      });
    },
  });
};
const useGetOrganisation = (id: number, enabled?: boolean) => {
  return useQuery<Organisation>({
    queryKey: ["organisation", "organisationmember", id],
    queryFn: () => {
      return adminApiRequest<Organisation>({
        url: `organizations/${id}`,
        method: "GET",
      });
    },
    enabled,
  });
};
const useGetOrganisationCategories = (params: Param = {}) => {
  return useQuery<OrganisationResult>({
    queryKey: ["organisation-category", params],
    queryFn: () => {
      return adminApiRequest<OrganisationResult>({
        url: `business-categories`,
        method: "GET",
        params,
      });
    },
  });
};

const useDeleteOrganisationCategory = () => {
  return useMutation({
    mutationFn: (id: number): Promise<OrganisationResult> => {
      return adminApiRequest<OrganisationResult>({
        url: `business-categories/${id}`,
        method: "DELETE",
      });
    },
    onSuccess: () => {
      toast.success("Category created successful");
      queryClient.invalidateQueries({ queryKey: ["organisation-category"] });
    },
  });
};
const useGetCategoryDocuments = (id: number) => {
  return useQuery<DocumentResponse>({
    queryKey: ["organisation-category", id],
    queryFn: () => {
      return adminApiRequest<DocumentResponse>({
        url: `business-categories/${id}/documents`,
        method: "GET",
      });
    },
  });
};
const useCreateDocument = () => {
  return useMutation({
    mutationFn: (name: string): Promise<Organisation> => {
      return adminApiRequest<Organisation>({
        url: "documents",
        method: "POST",
        data: { name },
      });
    },
  });
};
const useAddCategoryDocument = () => {
  return useMutation({
    mutationFn: ({
      categoryId,
      documentId,
    }: {
      categoryId: number;
      documentId: number;
    }): Promise<OrganisationResult> => {
      return adminApiRequest<OrganisationResult>({
        url: `business-categories/${categoryId}/documents/${documentId}`,
        method: "POST",
      });
    },
    onSuccess: () => {
      toast.success("Document added successfully");
      queryClient.invalidateQueries({ queryKey: ["organisation-category"] });
    },
  });
};

const useValidateDoc = () => {
  return useMutation({
    mutationFn: ({
      documentId,
      action,
    }: {
      documentId: string;
      action: "approve" | "reject";
    }): Promise<OrganisationResult> => {
      return adminApiRequest<OrganisationResult>({
        url: `organizations/documents/${documentId}/${action}`,
        method: "POST",
      });
    },
    onSuccess: () => {
      // toast.success("Document added successfully");
      queryClient.invalidateQueries({ queryKey: ["organisation-document"] });
    },
  });
};

const useGetOrganisationDocuments = (id: string, enabled: boolean) => {
  return useQuery<DocumentResponse>({
    queryKey: ["organisation-document", id],
    queryFn: () => {
      return adminApiRequest<DocumentResponse>({
        url: `organizations/${id}/documents `,
        method: "GET",
      });
    },
    enabled,
  });
};
const useCreateOrganisationCategory = () => {
  return useMutation({
    mutationFn: (data: { name: string }): Promise<UserResponse> => {
      return adminApiRequest<UserResponse>({
        url: `business-categories`,
        method: "POST",
        data,
      });
    },
    onSuccess: () => {
      toast.success("Category created successful");
      queryClient.invalidateQueries({ queryKey: ["organisation-category"] });
    },
  });
};
const useGetOrganisationMembers = (id: number) => {
  return useQuery<OrganisationResult>({
    queryKey: ["organisationmember", id],
    queryFn: () => {
      return adminApiRequest<OrganisationResult>({
        url: `organizations/${id}/invited-users`,
        method: "GET",
      });
    },
  });
};
// Users
const useGetAllUsers = (params: Param = {}) => {
  return useQuery<UserResponse>({
    queryKey: ["user", "documents", params],
    queryFn: () => {
      return adminApiRequest<UserResponse>({
        url: "users/all",
        method: "GET",
        params,
      });
    },
  });
};

const useInvite = () => {
  return useMutation({
    mutationFn: (data: {
      name: string;
      email: string;
      type: string;
    }): Promise<UserResponse> => {
      return adminApiRequest<UserResponse>({
        url: "platform/invite",
        method: "POST",
        data,
      });
    },
    onSuccess: () => {
      toast.success("Invite successful");
      queryClient.invalidateQueries({ queryKey: ["user", "organisation"] });
    },
  });
};
// Permissions
const useGetAllPermissions = () => {
  return useQuery<Permission[]>({
    queryKey: ["permission"],
    queryFn: () => {
      return adminApiRequest<Permission[]>({
        url: "admins/permissions",
        method: "GET",
      });
    },
  });
};
const useGetAdminPermissions = (id: string) => {
  return useQuery<Permission[]>({
    queryKey: ["permission", id],
    queryFn: () => {
      return adminApiRequest<Permission[]>({
        url: `admins/${id}/permissions`,
        method: "GET",
      });
    },
    enabled: Boolean(id),
  });
};
const useAssignPermissions = () => {
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { permissionIds: number[] };
    }): Promise<Permission> => {
      return adminApiRequest<Permission>({
        url: `admins/assign/${id}/permissions`,
        method: "POST",
        data: data,
      });
    },
    onSuccess: () => {
      toast.success("Permissions assigned successfully");
      queryClient.invalidateQueries({
        queryKey: ["permission"],
      });
    },
  });
};
// MODs
const useInviteMod = () => {
  return useMutation({
    mutationFn: (data: {
      fullName: string;
      email: string;
      roleId: 1 | 2 | 3;
    }): Promise<UserResponse> => {
      return adminApiRequest<UserResponse>({
        url: "admins",
        method: "POST",
        data,
      });
    },
    onSuccess: () => {
      toast.success("Invite successful");
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
};
const useGetAllMods = (params: Param = {}) => {
  return useQuery<UserResponse>({
    queryKey: ["user", params],
    queryFn: () => {
      return adminApiRequest<UserResponse>({
        url: "admins",
        method: "GET",
        params,
      });
    },
  });
};
const useControlMod = () => {
  return useMutation({
    mutationFn: ({
      action,
      id,
    }: {
      action: "activate" | "deactivate";
      id: string;
    }): Promise<UserResponse> => {
      return adminApiRequest<UserResponse>({
        url: `admins/${action}/${id}`,
        method: "POST",
      });
    },
    onSuccess: () => {
      toast.success("Deactivated successfully");
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
};
const useGetAllOperators = (params: Param = {}) => {
  return useQuery<UserResponse>({
    queryKey: ["user", params],
    queryFn: () => {
      return adminApiRequest<UserResponse>({
        url: "users",
        method: "GET",
        params,
      });
    },
  });
};
const useGetSingleUOperator = (id: string, enabled?: boolean) => {
  return useQuery<User>({
    queryKey: ["user", id],
    queryFn: () => {
      return adminApiRequest<User>({
        url: `users/${id}`,
        method: "GET",
      });
    },
    enabled,
  });
};
const useApproveUser = () => {
  return useMutation({
    mutationFn: (id: string): Promise<UserResponse> => {
      return adminApiRequest<UserResponse>({
        url: `users/${id}/approve`,
        method: "POST",
      });
    },
    onSuccess: () => {
      toast.success("User approved");
      queryClient.invalidateQueries({
        queryKey: ["user"],
      });
    },
  });
};
const useFlagUser = () => {
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { reason: string };
    }): Promise<UserResponse> => {
      return adminApiRequest<UserResponse>({
        url: `users/${id}/flag`,
        method: "POST",
        data,
      });
    },
    onSuccess: () => {
      toast.success("User flagged");
      queryClient.invalidateQueries({
        queryKey: ["user"],
      });
    },
  });
};

// Category
const useCreateCategory = () => {
  return useMutation({
    mutationFn: (data: CreateCategory): Promise<CategoryResponse> => {
      return adminApiRequest<CategoryResponse>({
        url: "categories",
        method: "POST",
        data,
      });
    },
    onSuccess: () => {
      toast.success("Category created successfully");
      queryClient.invalidateQueries({ queryKey: ["category"] });
    },
  });
};
const useDeleteCategory = () => {
  return useMutation({
    mutationFn: (id: number): Promise<CategoryResponse> => {
      return adminApiRequest<CategoryResponse>({
        url: `categories/${id}`,
        method: "DELETE",
      });
    },
    onSuccess: () => {
      toast.success("Category deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["category"] });
    },
  });
};

const useGetCategories = (params: TransactionParam = {}) => {
  return useQuery<CategoryResponse>({
    queryKey: ["category", params],
    queryFn: () => {
      return adminApiRequest<CategoryResponse>({
        url: "/categories",
        method: "GET",
        params,
      });
    },
  });
};

// Transaction
const useGetTransactions = (params: TransactionParam = {}) => {
  return useQuery<TransactionResponse>({
    queryKey: ["transaction", params],
    queryFn: () => {
      return adminApiRequest<TransactionResponse>({
        url: "transactions",
        method: "GET",
        params,
      });
    },
  });
};
const useGetSingleTransaction = (id: number) => {
  return useQuery<Transaction>({
    queryKey: ["transaction", id],
    queryFn: () => {
      return adminApiRequest<Transaction>({
        url: `transactions/${id}`,
        method: "GET",
      });
    },
  });
};
const useApproveTransaction = () => {
  return useMutation({
    mutationFn: (id: number): Promise<TransactionResponse> => {
      return adminApiRequest<TransactionResponse>({
        url: `transactions/${id}/approve`,
        method: "PATCH",
      });
    },
    onSuccess: () => {
      toast.success("Transaction approved");
      queryClient.invalidateQueries({
        queryKey: ["transaction"],
      });
    },
  });
};
const useFlagTransaction = () => {
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: { reason: string };
    }): Promise<TransactionResponse> => {
      return adminApiRequest<TransactionResponse>({
        url: `transactions/${id}/flag`,
        method: "PATCH",
        data,
      });
    },
    onSuccess: () => {
      toast.success("Transaction flagged");
      queryClient.invalidateQueries({
        queryKey: ["transaction"],
      });
    },
  });
};
// Submissions
const useGetSubmissions = (params: { page: number; limit: number }) => {
  return useQuery<AllSubmissions>({
    queryKey: ["submission", params],
    queryFn: () => {
      return adminApiRequest<AllSubmissions>({
        url: "submissions",
        method: "GET",
        params,
      });
    },
  });
};
const useGetSingleSubmission = (id: string) => {
  return useQuery<SubmissionData>({
    queryKey: ["submission", id],
    queryFn: () => {
      return adminApiRequest<SubmissionData>({
        url: `/submissions/${id}`,
        method: "GET",
      });
    },
  });
};
export {
  useGetBvnDetails,
  useGetNinDetails,
  useGetStat,
  // Organisation
  useGetAllOrganisations,
  useGetOrganisationDocuments,
  useCreateDocument,
  useValidateDoc,
  useAddCategoryDocument,
  useCreateOrganisationCategory,
  useGetCategoryDocuments,
  useDeleteOrganisationCategory,
  useGetOrganisationCategories,
  useGetOrganisationMembers,
  useGetOrganisation,
  useInviteMod,
  useGetAllMods,
  useControlMod,
  // Users
  useGetAllOperators,
  useGetAllUsers,
  useFlagUser,
  useApproveUser,
  useGetSingleUOperator,
  useInvite,
  // Categories
  useCreateCategory,
  useDeleteCategory,
  useGetCategories,
  // Transactions
  useGetTransactions,
  useGetSingleTransaction,
  useApproveTransaction,
  useFlagTransaction,
  // Submissions
  useGetSubmissions,
  useGetSingleSubmission,
  // Permissions
  useGetAllPermissions,
  useGetAdminPermissions,
  useAssignPermissions,
};
