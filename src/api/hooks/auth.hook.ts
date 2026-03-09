import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import {
  AuthService,
  LoginCredentials,
  RegisterBusinessCredentials,
  RegisterIndividualCredentials,
  UserType,
} from "../auth.service";
import { toast } from "sonner";
import { queryClient } from "../client";
import { User } from "./user.hook";

const useLogin = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (credentials: LoginCredentials) =>
      AuthService.login(credentials),
    onSuccess: (data) => {
      AuthService.setAuthToken(data.access_token, UserType.USER);
      queryClient.setQueryData(["currentUser"], data.user);
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });

      toast.success("Logged in successfully");
      navigate("/user/dashboard");
    },
  });
};
const useRequestPassword = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: { email: string }) => AuthService.requestPassword(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      toast.success("Password reset link has been sent to your mail.");
      navigate("/auth/change-password");
    },
  });
};
const useResetPassword = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: { token: string; password: string }) =>
      AuthService.resetPassword(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      toast.success("Password changed successfully!", {
        description: "Please login with your new password.",
      });
      navigate("/auth/sign-in");
    },
  });
};

const useIndividualSignUp = () => {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (credentials: RegisterIndividualCredentials) =>
      AuthService.registerIndividual(credentials),
    onSuccess: () => {
      toast.success("Registration successful", {
        description: "Proceed to sign in",
      });
      navigate("/auth/sign-up-completed");
    },
  });
};
const useBusinessSignUp = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (credentials: RegisterBusinessCredentials) =>
      AuthService.registerBusiness(credentials),
    onSuccess: () => {
      toast.success("Registration successful", {
        description: "Proceed to sign in",
      });
      navigate("/auth/sign-up-completed");
    },
  });
};

const useAdminLogin = () => {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (credentials: LoginCredentials) =>
      AuthService.adminLogin(credentials),
    onSuccess: (data) => {
      AuthService.setAuthToken(data.access_token, UserType.ADMIN);
      queryClient.setQueryData(["currentAdmin"], data.user);
      toast.success("Logged in successfully");
      if (data?.hasChangedPassword === false) {
        navigate("/admin/change-password");
      } else navigate("/admin/dashboard");
    },
  });
};
const useAdminChangePassword = () => {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: ({
      oldPassword,
      newPassword,
    }: {
      oldPassword: string;
      newPassword: string;
    }) => AuthService.adminChangePassword({ oldPassword, newPassword }),
    onSuccess: () => {
      toast.success("Password Changed successfully");
      navigate("/admin/dashboard");
    },
  });
};

const useCurrentUser = () => {
  return useQuery<User>({
    queryKey: ["currentUser"],
    queryFn: () => AuthService.getCurrentUser(),
    retry: false,
    enabled:
      AuthService.isAuthenticated() &&
      (AuthService.getUserType() === UserType.USER ||
        AuthService.getUserType() === UserType.NONE),
    staleTime: 0,
  });
};
const useCurrentAdmin = () => {
  return useQuery<User>({
    queryKey: ["currentAdmin"],
    queryFn: () => AuthService.getCurrentAdmin(),
    retry: false,
    enabled:
      AuthService.isAuthenticated() &&
      AuthService.getUserType() === UserType.ADMIN,
    staleTime: 0,
  });
};

export {
  useLogin,
  useRequestPassword,
  useResetPassword,
  useAdminLogin,
  useAdminChangePassword,
  useIndividualSignUp,
  useBusinessSignUp,
  useCurrentUser,
  useCurrentAdmin,
};
