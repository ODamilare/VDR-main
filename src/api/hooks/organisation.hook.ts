import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "../client";
import { toast } from "sonner";

type Param = {
  page?: number;
  limit?: number;
  isRedeemed?: boolean;
};
export type Organisation = {
  name: string;
  id: string;
  email: string;
  createdAt: string;
  isRedeemed: boolean;
};
type OrganisationResponse = {
  limit: number;
  page: number;
  total: number;
  results: Organisation[];
};

const useGetOrganisation = (params: Param = {}) => {
  return useQuery<OrganisationResponse>({
    queryKey: ["organization", params],
    queryFn: () => {
      return apiRequest<OrganisationResponse>({
        url: "organizations",
        method: "GET",
        params,
      });
    },
  });
};

const useGetCategories = (params: Param = {}) => {
  return useQuery<OrganisationResponse>({
    queryKey: ["organization", params],
    queryFn: () => {
      return apiRequest<OrganisationResponse>({
        url: "organizations/business-categories",
        method: "GET",
        params,
      });
    },
  });
};

const useGetTeamMembers = (params: Param = {}) => {
  return useQuery<OrganisationResponse>({
    queryKey: ["organization", params],
    queryFn: () => {
      return apiRequest<OrganisationResponse>({
        url: "organizations/invited-users",
        method: "GET",
        params,
      });
    },
  });
};

const useInviteTeamMember = () => {
  return useMutation({
    mutationFn: (data: {
      email: string;
      name: string;
    }): Promise<Organisation> => {
      return apiRequest<Organisation>({
        url: "organizations/invite",
        method: "POST",
        data,
      });
    },
    onSuccess: () => {
      toast.success("Team Member Invited successfully");
      queryClient.invalidateQueries({ queryKey: ["organization"] });
    },
  });
};

export {
  useGetOrganisation,
  useGetCategories,
  useGetTeamMembers,
  useInviteTeamMember,
};
