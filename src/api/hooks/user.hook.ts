import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "../client";
import { toast } from "sonner";
import { useNavigate } from "react-router";
type UserParam = {
  page?: number;
  limit?: number;
};
export type UserStatResponse = {
  activeTransactions: number;
  awardedTransactions: number;
  pendingTransactions: number;
  submissionCount: number;
};
type Profile = {
  email?: string;
  name?: string;
  experience?: number;
  expertise?: string;
  bvn?: string;
  nationalId?: string;
  proofOfAddress?: string;
  certifications?: string[];
  workHistory?: string[];
};
type Business = {
  id: string;
  name: string;
  registrationNumber?: string;
  taxNumber?: string;
  address: string;
  email?: string;
  directorId?: string;
  proofOfAuthority?: string;
  description?: string;
  cac?: string;
  memart?: string;
  createdAt: string;
  categoryId: number;
  category: {
    id: number;
    name: string;
  };
};
export type User = {
  name: string;
  fullName: string;
  id: string;
  email: string;
  type: string;
  phone: string;
  createdAt: string;
  isApproved: boolean;
  isFlagged: boolean;
  isVerified: boolean;
  submissionCount?: string;
  businessId: number | null;
  business?: Business;
  user?: User;
  profile: Profile;
  isDeactivated?: boolean;
  role: {
    id: number;
    name: string;
  };
};
export type UserResponse = {
  limit: number;
  page: number;
  total: number;
  results: User[];
};
type Compliance = {
  flaggedSubmissions: { flagReason: string; id: string }[];
  flaggedTransactions: { flagReason: string; id: string }[];
  flaggedUsers: { flagReason: string; id: string }[];
};
type DocumentResponse = {
  results: {
    id: number;
    status: string;
    url: string;
    document: {
      id: number;
      name: string;
    };
  }[];
};

const useGetUserStat = () => {
  return useQuery<UserStatResponse>({
    queryKey: ["user"],
    queryFn: () => {
      return apiRequest<UserStatResponse>({
        url: "statistics",
        method: "GET",
      });
    },
  });
};
const useGetCompliance = () => {
  return useQuery<Compliance>({
    queryKey: ["compliance"],
    queryFn: () => {
      return apiRequest<Compliance>({
        url: "compliance",
        method: "GET",
      });
    },
  });
};

const useGetRequiredDocuments = () => {
  return useQuery<DocumentResponse>({
    queryKey: ["required-documents"],
    queryFn: () => {
      return apiRequest<DocumentResponse>({
        url: "organizations/required-documents",
        method: "GET",
      });
    },
  });
};
const useGetDocuments = () => {
  return useQuery<DocumentResponse>({
    queryKey: ["documents"],
    queryFn: () => {
      return apiRequest<DocumentResponse>({
        url: "organizations/business-documents",
        method: "GET",
      });
    },
  });
};
const useAddDocument = () => {
  return useMutation({
    mutationFn: ({
      data,
    }: {
      data: { documentId: string; url?: string };
    }): Promise<UserResponse> => {
      return apiRequest<UserResponse>({
        url: "organizations/add-document",
        method: "POST",
        data,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
    },
  });
};

const useGetUsers = (params: UserParam = {}) => {
  return useQuery<UserResponse>({
    queryKey: ["user", params],
    queryFn: () => {
      return apiRequest<UserResponse>({
        url: "users",
        method: "GET",
        params,
      });
    },
  });
};
const useGetAllUsers = (params: UserParam = {}) => {
  return useQuery<UserResponse>({
    queryKey: ["user", params],
    queryFn: () => {
      return apiRequest<UserResponse>({
        url: "users/all",
        method: "GET",
        params,
      });
    },
  });
};

const useGetSingleUser = (id: string) => {
  return useQuery<User>({
    queryKey: ["user", id],
    queryFn: () => {
      return apiRequest<User>({
        url: `users/${id}`,
        method: "GET",
      });
    },
  });
};

const useUpdateProfile = () => {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Profile;
    }): Promise<UserResponse> => {
      return apiRequest<UserResponse>({
        url: `users/${id}/profile`,
        method: "PATCH",
        data,
      });
    },
    onSuccess: () => {
      toast.success("Profile updated successfully");
      queryClient.invalidateQueries({ queryKey: ["user"] });
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      navigate("/user/profile");
    },
  });
};

export {
  useGetUserStat,
  useGetCompliance,
  useGetAllUsers,
  useGetUsers,
  useGetSingleUser,
  useUpdateProfile,
  useGetDocuments,
  useAddDocument,
  useGetRequiredDocuments,
};
