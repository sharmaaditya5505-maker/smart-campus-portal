import Sidebar from './Sidebar';

const Layout = ({ children, title }) => (
  <div className="min-h-screen bg-slate-50">
    <Sidebar />
    <main className="ml-64 p-8">
      {title && <h1 className="mb-6 text-2xl font-bold text-slate-800">{title}</h1>}
      {children}
    </main>
  </div>
);

export default Layout;
