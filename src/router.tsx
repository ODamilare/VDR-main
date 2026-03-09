import { ReactNode, useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router";

import Home from "./pages";

import UserLayout from "./pages/layout";
import UserTransaction from "./pages/transaction";
import UserTransactionDetail from "./pages/id.transaction";
import CreateTransactionForm from "./pages/create-transaction";
import UserDashboard from "./pages/user.dashboard";
import UserSubmissionDetail from "./pages/id.submission";
import Profile from "./pages/profile";
import UserSubmission from "./pages/submission";
import UserCompliance from "./pages/compliance";
import TeamMember from "./pages/member";
import EditProfile from "./pages/edit-profile";
// Shared
import Transaction from "./shared/transaction";
import TransactionDetail from "./shared/id.transaction";
import Operator from "./shared/operator";
import OperatorDetail from "./shared/id.operator";
import Submission from "./shared/submission";
import SubmissionDetail from "./shared/id.submission";
// Admin
import AdminSignIn from "./admin/signIn";
import AdminDashboard from "./admin";
import AdminLayout from "./admin/components/layout";
import AdminRegulator from "./admin/regulator";
import AdminRegulatorDetail from "./admin/id.regulator";
import Organisation from "./admin/organisation";
import OrganisationDetail from "./admin/id.organisation";
import Admin from "./admin/admin";
import AdminDetail from "./admin/id.admin";
// Regulator
import RegulatorDashboard from "./regulator";
import RegulatorSignIn from "./regulator/sign-in";
import RegulatorLayout from "./regulator/layout";
// Auth
import Auth from "./pages/auth";
import AuthLayout from "./pages/auth/layout";
import SignIn from "./pages/auth/sign-in";
import SignUp from "./pages/auth/sign-up";
import SignUpCompleted from "./pages/auth/sign-up-completed";
import ProtectedRoute from "./components/utils/protected-route";
import ForgotPassword from "./pages/auth/forgot-password";
import ChangePassword from "./pages/auth/change-password";
import AdminAuthLayout from "./admin/components/auth-layout";
import ComplianceDetail from "./admin/id.compliance";
import AdminCompliance from "./admin/compliance";
import Categories from "./admin/categories";
import CategoryDetail from "./admin/id.category";

const Router = () => {
  return (
    <BrowserRouter>
      <ScrollToTop>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<AuthLayout />}>
            <Route index element={<Auth />} />
            <Route path="sign-in" element={<SignIn />} />
            <Route path="sign-up" element={<SignUp />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="change-password" element={<ChangePassword />} />
            <Route path="sign-up-completed" element={<SignUpCompleted />} />
          </Route>
          {/* User */}
          <Route
            element={
              <ProtectedRoute isUser={true} redirectPath="/auth/sign-in" />
            }
          >
            <Route path="user" element={<UserLayout />}>
              <Route path="dashboard" element={<UserDashboard />} />
              <Route
                path="create-transaction"
                element={<CreateTransactionForm />}
              />
              <Route path="transaction" element={<UserTransaction />} />
              <Route
                path="transaction/:id"
                element={<UserTransactionDetail />}
              />
              <Route path="submission" element={<UserSubmission />} />
              <Route
                path="transaction/:transactionId/submission/:submissionId"
                element={<UserSubmissionDetail />}
              />
              <Route path="member" element={<TeamMember />} />
              <Route path="compliance" element={<UserCompliance />} />
              <Route path="profile" element={<Profile />} />
              <Route path="edit-profile" element={<EditProfile />} />
            </Route>
          </Route>
          {/* Admin */}
          <Route path="/admin" element={<AdminAuthLayout />}>
            <Route path="sign-in" element={<AdminSignIn />} />
            <Route
              path="change-password"
              element={<ChangePassword role="admin" />}
            />
          </Route>

          <Route
            element={
              <ProtectedRoute isAdmin={true} redirectPath="/admin/sign-in" />
            }
          >
            <Route path="admin" element={<AdminLayout />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route
                path="transaction"
                element={<Transaction role="admin" />}
              />
              <Route path="transaction/:id" element={<TransactionDetail />} />
              <Route path="submission" element={<Submission role="admin" />} />
              <Route path="submission/:id" element={<SubmissionDetail />} />
              <Route path="operator" element={<Operator role="admin" />} />
              <Route path="operator/:id" element={<OperatorDetail />} />
              <Route path="regulator" element={<AdminRegulator />} />
              <Route path="regulator/:id" element={<AdminRegulatorDetail />} />
              <Route path="organisation" element={<Organisation />} />
              <Route path="organisation/:id" element={<OrganisationDetail />} />
              <Route path="admin" element={<Admin />} />
              <Route path="admin/:id" element={<AdminDetail />} />
              <Route path="compliance" element={<AdminCompliance />} />
              <Route path="compliance/:id" element={<ComplianceDetail />} />
              <Route path="category" element={<Categories />} />
              <Route path="category/:id" element={<CategoryDetail />} />
            </Route>
          </Route>

          {/* Regulator */}
          <Route path="/regulator/sign-in" element={<RegulatorSignIn />} />
          <Route element={<ProtectedRoute redirectPath="/regulator/sign-in" />}>
            <Route path="regulator" element={<RegulatorLayout />}>
              <Route path="dashboard" element={<RegulatorDashboard />} />
              <Route
                path="transaction"
                element={<Transaction role="regulator" />}
              />
              <Route path="transaction/:id" element={<TransactionDetail />} />
              <Route
                path="submission"
                element={<Submission role="regulator" />}
              />
              <Route path="submission/:id" element={<SubmissionDetail />} />
              <Route path="operator" element={<Operator role="regulator" />} />
              <Route path="operator/:id" element={<OperatorDetail />} />
              {/* <Route path="regulator" element={<AdminRegulator />} />
          <Route path="regulator/:id" element={<AdminRegulatorDetail />} /> */}
            </Route>
          </Route>
        </Routes>
      </ScrollToTop>
    </BrowserRouter>
  );
};

export default Router;
const ScrollToTop = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location]);

  return <>{children}</>;
};
