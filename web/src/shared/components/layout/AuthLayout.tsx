import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-primary-600 text-white p-12 flex-col justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
            <span className="text-primary-600 font-bold text-xl">O</span>
          </div>
          <span className="text-2xl font-bold">OrderFlow</span>
        </div>

        <div>
          <h2 className="text-4xl font-bold leading-tight">
            From Customer Order<br />
            to Completed Work.
          </h2>
          <p className="mt-4 text-primary-100 text-lg">
            Kelola pesanan digital printing Anda dari awal hingga selesai.
          </p>
        </div>

        <div className="text-sm text-primary-200">© 2026 OrderFlow</div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 bg-white">
        <Outlet />
      </div>
    </div>
  );
}
