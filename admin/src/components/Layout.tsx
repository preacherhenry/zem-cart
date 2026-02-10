import React from 'react';
import { Link, Outlet } from 'react-router-dom';

const Layout: React.FC = () => {
    return (
        <div className="flex h-screen bg-gray-100">
            <aside className="w-64 bg-white shadow-md">
                <div className="p-4 border-b">
                    <h1 className="text-xl font-bold text-indigo-600">Zed Cart Admin</h1>
                </div>
                <nav className="p-4">
                    <ul className="space-y-2">
                        <li>
                            <Link to="/" className="block p-2 rounded hover:bg-indigo-50 text-gray-700">Dashboard</Link>
                        </li>
                        <li>
                            <Link to="/products" className="block p-2 rounded hover:bg-indigo-50 text-gray-700">Products</Link>
                        </li>
                        <li>
                            <Link to="/orders" className="block p-2 rounded hover:bg-indigo-50 text-gray-700">Orders</Link>
                        </li>
                    </ul>
                </nav>
            </aside>
            <main className="flex-1 p-8 overflow-auto">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
