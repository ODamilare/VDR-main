import { Outlet } from "react-router";

const AdminAuthLayout = () => {
  return (
    <main className="grid min-h-auto grid-cols-1 md:grid-cols-2">
      <img
        src="/images/banner.png"
        alt="Banner"
        className="h-full min-h-[20rem] w-full object-cover md:min-h-auto"
      />

      <div className="mt-8 mb-20 flex flex-col items-center px-6 md:mb-0 md:px-12">
        <div className="w-full max-w-md">
          <img
            src="/images/logo.jpg"
            alt="Logo"
            className="mx-auto mb-8 h-36 md:h-44"
          />

          <h1 className="text-dark-green mb-2 text-center text-xl font-semibold md:text-2xl">
            Welcome to Lagos Commodities and Futures Exchange Virtual Deal Room
          </h1>

          <Outlet />
        </div>
      </div>
    </main>
  );
};
export default AdminAuthLayout;
