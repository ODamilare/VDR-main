import { Outlet } from "react-router";

const AuthLayout = () => {
  return (
    <main className="grid grid-cols-1 md:grid-cols-2">
      <img
        src="/images/banner.png"
        alt="Banner"
        className="h-full min-h-[20rem] w-full object-cover md:min-h-auto"
      />

      <div className="my-8 flex flex-col items-center px-6 md:mb-0 md:px-12">
        <div className="w-full">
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
export default AuthLayout;
