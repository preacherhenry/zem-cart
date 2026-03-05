import React, { useEffect, useState } from 'react';
import { productService, getImageUrl } from '../services/productService';
import { orderService, type Order } from '../services/orderService';
import { customerService } from '../services/customerService';
import { Link, useNavigate } from 'react-router-dom';

// Group orders by date and sum revenue per day (last 7 days)
function buildChartData(orders: Order[]) {
    const days: { label: string; total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        const dateStr = d.toISOString().slice(0, 10);
        const total = orders
            .filter(o => o.created_at?.slice(0, 10) === dateStr)
            .reduce((sum, o) => sum + parseFloat(o.total_amount as any), 0);
        days.push({ label, total });
    }
    return days;
}

const Dashboard: React.FC = () => {
    const navigate = useNavigate();
    const [totalProducts, setTotalProducts] = useState(0);
    const [totalOrders, setTotalOrders] = useState(0);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [totalCustomers, setTotalCustomers] = useState(0);
    const [recentOrders, setRecentOrders] = useState<Order[]>([]);
    const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);
    const [topSellingProducts, setTopSellingProducts] = useState<any[]>([]);
    const [chartData, setChartData] = useState<{ label: string; total: number }[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            const products = await productService.getAll();
            setTotalProducts(products.length);

            const orders = await orderService.getAll();
            setTotalOrders(orders.length);

            const revenue = orders.reduce((sum, order) => sum + parseFloat(order.total_amount as any), 0);
            setTotalRevenue(revenue);

            setRecentOrders(orders.slice(0, 5));
            setChartData(buildChartData(orders));

            const lowStock = products.filter(p => p.stock < 10);
            setLowStockProducts(lowStock);

            const topSellers = await productService.getStats();
            setTopSellingProducts(topSellers);

            const customers = await customerService.getAll();
            setTotalCustomers(customers.length);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        const colors = {
            pending: 'bg-yellow-100 text-yellow-800',
            processing: 'bg-blue-100 text-blue-800',
            shipped: 'bg-purple-100 text-purple-800',
            delivered: 'bg-green-100 text-green-800',
            cancelled: 'bg-red-100 text-red-800'
        };
        return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Loading dashboard...</div>
            </div>
        );
    }

    const maxRevenue = Math.max(...chartData.map(d => d.total), 1);

    return (
        <div className="p-1 sm:p-4">
            <h2 className="text-2xl font-bold mb-6 text-indigo-700">Dashboard</h2>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white p-5 rounded-2xl shadow-lg border border-gray-100">
                    <h3 className="text-gray-400 text-xs font-black uppercase tracking-widest">Total Orders</h3>
                    <p className="text-3xl font-black text-gray-900 mt-2">{totalOrders}</p>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-lg border border-gray-100">
                    <h3 className="text-gray-400 text-xs font-black uppercase tracking-widest">Products</h3>
                    <p className="text-3xl font-black text-gray-900 mt-2">{totalProducts}</p>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-lg border border-gray-100">
                    <h3 className="text-gray-400 text-xs font-black uppercase tracking-widest">Customers</h3>
                    <p className="text-3xl font-black text-gray-900 mt-2">{totalCustomers}</p>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-lg border border-indigo-100 bg-indigo-50/30">
                    <h3 className="text-indigo-400 text-xs font-black uppercase tracking-widest">Total Revenue</h3>
                    <p className="text-3xl font-black text-indigo-600 mt-2">K{totalRevenue.toFixed(2)}</p>
                </div>
            </div>

            {/* Sales Chart */}
            <div className="bg-white shadow-xl rounded-2xl border border-gray-100 mb-8 p-6">
                <h3 className="text-lg font-black text-gray-800 uppercase tracking-tight mb-6">Daily Revenue — Last 7 Days</h3>
                <div className="flex items-end gap-3 h-40">
                    {chartData.map((day, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-2">
                            <span className="text-[10px] font-black text-indigo-500 tabular-nums">
                                {day.total > 0 ? `K${day.total.toFixed(0)}` : ''}
                            </span>
                            <div className="w-full bg-indigo-100 rounded-t-lg relative overflow-hidden" style={{ height: '96px' }}>
                                <div
                                    className="absolute bottom-0 w-full bg-indigo-500 rounded-t-lg transition-all duration-500"
                                    style={{ height: `${(day.total / maxRevenue) * 96}px` }}
                                />
                            </div>
                            <span className="text-[9px] text-gray-400 font-bold text-center leading-tight">{day.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Low Stock Alerts */}
            {lowStockProducts.length > 0 && (
                <div className="bg-red-50 border-2 border-red-100 p-6 mb-8 rounded-2xl shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-red-800 font-black text-lg flex items-center">
                            <span className="mr-2">⚠️</span> LOW STOCK ALERTS
                        </h3>
                        <Link to="/products" className="bg-red-600 text-white px-4 py-1.5 rounded-full text-xs font-black hover:bg-red-700 transition-all shadow-sm">
                            RESTOCK NOW
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                        {lowStockProducts.map(product => (
                            <div key={product.id} className="bg-white p-3 rounded-xl border border-red-100 flex items-center shadow-sm">
                                <img src={getImageUrl(product.image_url)} alt="" className="w-12 h-12 rounded-lg object-cover mr-3 border border-red-50 shadow-inner" />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-black text-gray-900 truncate">{product.name}</p>
                                    <p className="text-xs text-red-600 font-black uppercase tabular-nums">{product.stock} units left</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Orders */}
                <div className="lg:col-span-2 bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                        <h3 className="text-lg font-black text-gray-800 uppercase tracking-tight">Recent Orders</h3>
                        <Link to="/orders" className="text-indigo-600 hover:text-indigo-800 text-sm font-black uppercase">
                            View More →
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-100">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-black text-gray-400 uppercase">ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-black text-gray-400 uppercase">Customer</th>
                                    <th className="px-6 py-3 text-left text-xs font-black text-gray-400 uppercase">Total</th>
                                    <th className="px-6 py-3 text-left text-xs font-black text-gray-400 uppercase">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-black text-gray-400 uppercase">Date</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-100">
                                {recentOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-gray-400 italic">
                                            No recent transactions
                                        </td>
                                    </tr>
                                ) : (
                                    recentOrders.map((order) => (
                                        <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <Link to={`/orders/${order.id}`} className="text-indigo-600 font-black hover:underline">
                                                    #{order.id}
                                                </Link>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 truncate max-w-[150px]">
                                                {order.user_email}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-gray-900">
                                                K{parseFloat(order.total_amount as any).toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-3 py-1 text-[10px] font-black rounded-full uppercase tracking-widest shadow-sm ${getStatusColor(order.status)}`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-gray-400">
                                                {new Date(order.created_at).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Top Sellers */}
                <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                        <h3 className="text-lg font-black text-gray-800 uppercase tracking-tight">Top Sellers</h3>
                    </div>
                    <div className="p-6">
                        <div className="space-y-6">
                            {topSellingProducts.length === 0 ? (
                                <p className="text-center text-gray-400 py-8 italic">No sales data available</p>
                            ) : (
                                topSellingProducts.map((product, index) => (
                                    <div key={product.id} className="flex items-center group cursor-pointer" onClick={() => navigate(`/products/edit/${product.id}`)}>
                                        <div className="flex-shrink-0 w-14 h-14 relative group-hover:scale-105 transition-transform">
                                            <img
                                                src={getImageUrl(product.image_url)}
                                                alt=""
                                                className="w-full h-full rounded-xl object-cover border border-gray-100 shadow-sm"
                                            />
                                            <span className="absolute -top-2 -left-2 bg-gray-900 text-white text-[10px] w-6 h-6 flex items-center justify-center rounded-full font-black border-2 border-white shadow">
                                                {index + 1}
                                            </span>
                                        </div>
                                        <div className="ml-4 flex-1 min-w-0">
                                            <p className="text-sm font-black text-gray-900 truncate group-hover:text-indigo-600 transition-colors">{product.name}</p>
                                            <div className="flex items-center mt-1">
                                                <div className="h-1.5 flex-1 bg-gray-100 rounded-full mr-3 border border-gray-50 overflow-hidden shadow-inner">
                                                    <div
                                                        className="h-full bg-indigo-500 rounded-full"
                                                        style={{ width: `${Math.min(100, (product.total_sold / (topSellingProducts[0]?.total_sold || 1)) * 100)}%` }}
                                                    />
                                                </div>
                                                <span className="text-[10px] font-black text-indigo-500 tabular-nums uppercase">{product.total_sold} SOLDS</span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
