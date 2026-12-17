import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import SiteProvider from '../context/SiteProvider';
import LiveProvider from '../context/LiveProvider';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { Loading } from './StatusMessage';

// The frame around every logged-in page: sidebar + top bar + the page itself (Outlet)
export default function Layout() {
  return (
    <SiteProvider>
      <LiveProvider>
        <div className="flex h-screen bg-page">
          <Sidebar />
          <div className="flex-1 flex flex-col min-w-0">
            <Topbar />
            <main className="flex-1 overflow-y-auto px-4 py-5 md:px-6">
              <Suspense fallback={<Loading />}>
                <Outlet />
              </Suspense>
            </main>
          </div>
        </div>
      </LiveProvider>
    </SiteProvider>
  );
}
