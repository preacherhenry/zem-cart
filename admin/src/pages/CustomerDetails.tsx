import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { customerService, type Customer } from '../services/customerService';

const CustomerDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [customer, setCustomer] = useState<Customer | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            loadCustomerDetails();
        }
    }, [id]);

    const loadCustomerDetails = async () => {
        try {
            const data = await customerService.getById(id!);
            setCustomer(data);
        } catch (error) {
            console.error('Error loading customer details:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusStyle = (status: string) => {
        const styles = {
            pending: 'bg-yellow-100 text-yellow-800',
            processing: 'bg-blue-100 text-blue-800',
            shipped: 'bg-purple-100 text-purple-800',
            delivered: 'bg-green-100 text-green-800',
            cancelled: 'bg-red-100 text-red-800'
        };
        return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800';
    };

    if (loading) return <div className="p-8 text-center text-gray-500 font-bold">Loading profile...</div>;
    if (!customer) return <div className="p-8 text-center text-red-500 font-bold">Customer not found</div>;

    const totalSpent = customer.orders?.reduce((sum, o) => sum + o.total_amount, 0) || 0;

    return (
        <div className="max-w-6xl mx-auto p-4">
            <button
                onClick={() => navigate('/customers')}
                className="mb-6 flex items-center text-indigo-600 hover:text-indigo-800 font-bold"
            >
                ← Back to Customers
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Profile Header */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white shadow-xl rounded-2xl p-6 border border-gray-100 text-center">
                        <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-3xl font-black mx-auto mb-4">
                            {customer.name.charAt(0).toUpperCase()}
                        </div>
                        <h2 className="text-2xl font-black text-gray-900">{customer.name}</h2>
                        <p className="text-gray-500 font-medium">{customer.email}</p>

                        <div className="mt-6 pt-6 border-t grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-gray-400 font-bold uppercase">Orders</p>
                                <p className="text-xl font-black text-indigo-600">{customer.orders?.length || 0}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 font-bold uppercase">Points</p>
                                <p className="text-xl font-black text-green-600">{Math.floor(totalSpent / 10)}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100">
                        <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Last Saved Address</h3>
                        {customer.address ? (
                            <div className="space-y-4">
                                <div>
                                    <p className="text-xs text-gray-400 font-bold uppercase mb-1">Street</p>
                                    <p className="text-gray-900 font-bold">{customer.address.street}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 font-bold uppercase mb-1">City</p>
                                    <p className="text-gray-900 font-bold">{customer.address.city}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 font-bold uppercase mb-1">Phone</p>
                                    <p className="text-indigo-600 font-black text-lg">{customer.address.phone}</p>
                                </div>
                            </div>
                        ) : (
                            <p className="text-gray-400 italic">No address saved yet</p>
                        )}
                    </div>
                </div>

                {/* Order History */}
                <div className="lg:col-span-2">
                    <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
                        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-800">Order History</h3>
                            <span className="text-2xl font-black text-indigo-600">K{totalSpent.toFixed(2)} Total</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-400 uppercase">Order ID</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-400 uppercase">Date</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-400 uppercase">Status</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-400 uppercase">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {!customer.orders || customer.orders.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-8 text-center text-gray-400 italic">
                                                No purchases yet
                                            </td>
                                        </tr>
                                    ) : (
                                        customer.orders.map((order) => (
                                            <tr key={order.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => navigate(`/orders/${order.id}`)}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-indigo-600">
                                                    #{order.id}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-medium">
                                                    {new Date(order.created_at).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-3 py-1 text-xs font-black rounded-full uppercase tracking-tighter shadow-sm ${getStatusStyle(order.status)}`}>
                                                        {order.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-gray-900">
                                                    K{order.total_amount.toFixed(2)}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerDetails;
