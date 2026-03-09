import { adminApiRequest } from "./admin-client";
import { apiRequest } from "./client";
import { User } from "./hooks/user.hook";
export enum UserType {
  USER = "user",
  ADMIN = "admin",
  NONE = "none",
}
export interface LoginCredentials {
  email: string;
  password: string;
}
export interface RegisterBusinessCredentials {
  user: RegisterIndividualCredentials;
  business: {
    categoryId?: number;
    name?: string;
    registrationNumber?: string;
    taxNumber?: string;
    address?: string;
    directorId?: string;
    proofOfAuthority?: string;
    cac?: string;
    memart?: string;
    certifications?: string[];
    workHistory?: string[];
  };
}

export interface RegisterIndividualCredentials {
  invitationCode: string;
  inviteId: string;
  userType: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  nationalId?: string;
  bvn?: string;
  proofOfAddress?: string;
  expertise?: string;
  experience?: number;
  certifications?: string[];
  workHistory?: string[];
}
export interface RegisterBusinessResponse {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  access_token: string;
  hasChangedPassword?: boolean;
}
export interface ResetPassword {
  oldPassword: string;
  newPassword: string;
}
export const AuthService = {
  login: (credentials: LoginCredentials): Promise<AuthResponse> => {
    return apiRequest<AuthResponse>({
      url: "auth/login",
      method: "POST",
      data: credentials,
    });
  },
  requestPassword: (data: { email: string }): Promise<AuthResponse> => {
    return apiRequest<AuthResponse>({
      url: "auth/request-reset",
      method: "POST",
      data,
    });
  },

  resetPassword: (data: {
    token: string;
    password: string;
  }): Promise<AuthResponse> => {
    return apiRequest<AuthResponse>({
      url: "auth/reset",
      method: "POST",
      data,
    });
  },
  adminLogin: (credentials: LoginCredentials): Promise<AuthResponse> => {
    return adminApiRequest<AuthResponse>({
      url: "auth/login",
      method: "POST",
      data: credentials,
    });
  },
  adminChangePassword: ({
    oldPassword,
    newPassword,
  }: {
    oldPassword: string;
    newPassword: string;
  }): Promise<AuthResponse> => {
    return adminApiRequest<AuthResponse>({
      url: "auth/change-password",
      method: "POST",
      data: { oldPassword, newPassword },
    });
  },
  registerBusiness: (
    credentials: RegisterBusinessCredentials,
  ): Promise<RegisterBusinessResponse> => {
    return apiRequest<RegisterBusinessResponse>({
      url: "auth/register/business",
      method: "POST",
      data: credentials,
    });
  },
  registerIndividual: (
    credentials: RegisterIndividualCredentials,
  ): Promise<AuthResponse> => {
    return apiRequest<AuthResponse>({
      url: "auth/register/user",
      method: "POST",
      data: credentials,
    });
  },
  getCurrentUser: (): Promise<User> => {
    return apiRequest<User>({
      url: "/auth/profile",
      method: "GET",
    });
  },
  getCurrentAdmin: (): Promise<User> => {
    return adminApiRequest<User>({
      url: "/auth/profile",
      method: "GET",
    });
  },
  setAuthToken: (token: string, userType: UserType): void => {
    localStorage.setItem("auth_token", token);
    localStorage.setItem("user_type", userType);
  },
  getUserType: (): UserType => {
    const userType = localStorage.getItem("user_type") as UserType;
    return userType || UserType.NONE;
  },
  isUserAuthenticated: (): boolean => {
    return (
      AuthService.isAuthenticated() &&
      (AuthService.getUserType() === UserType.USER ||
        AuthService.getUserType() === UserType.NONE)
    );
  },
  isAdminAuthenticated: (): boolean => {
    return (
      AuthService.isAuthenticated() &&
      AuthService.getUserType() === UserType.ADMIN
    );
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem("auth_token");
  },
};
