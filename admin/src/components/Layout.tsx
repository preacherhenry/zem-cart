import React, { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';

const Layout: React.FC = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Mobile Menu Button */}
            <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-indigo-600 text-white rounded-md"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {sidebarOpen ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    )}
                </svg>
            </button>

            {/* Overlay for mobile */}
            {sidebarOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
                fixed lg:static inset-y-0 left-0 z-40
                w-64 bg-white shadow-md transform transition-transform duration-300
                ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}>
                <div className="p-4 border-b">
                    <h1 className="text-xl font-bold text-indigo-600">Zed Cart Admin</h1>
                </div>
                <nav className="p-4">
                    <ul className="space-y-2">
                        <li>
                            <Link
                                to="/"
                                className="block p-2 rounded hover:bg-indigo-50 text-gray-700"
                                onClick={() => setSidebarOpen(false)}
                            >
                                Dashboard
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/products"
                                className="block p-2 rounded hover:bg-indigo-50 text-gray-700"
                                onClick={() => setSidebarOpen(false)}
                            >
                                Products
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/sections"
                                className="block p-2 rounded hover:bg-indigo-50 text-gray-700"
                                onClick={() => setSidebarOpen(false)}
                            >
                                Sections
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/orders"
                                className="block p-2 rounded hover:bg-indigo-50 text-gray-700"
                                onClick={() => setSidebarOpen(false)}
                            >
                                Orders
                            </Link>
                        </li>
                    </ul>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-4 lg:p-8 overflow-auto pt-16 lg:pt-8">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
