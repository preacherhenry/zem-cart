import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderService, type Order, type OrderStatus } from '../services/orderService';
import { getImageUrl } from '../services/productService';

const OrderDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        loadOrder();
    }, [id]);

    const loadOrder = async () => {
        if (!id) return;
        try {
            const data = await orderService.getById(id);
            setOrder(data);
        } catch (error) {
            console.error('Error loading order:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (newStatus: OrderStatus) => {
        if (!id || !order) return;
        setUpdating(true);
        try {
            await orderService.updateStatus(id, newStatus);
            setOrder({ ...order, status: newStatus });
            alert('Order status updated successfully');
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update order status');
        } finally {
            setUpdating(false);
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

    if (loading) return <div className="p-8 text-center text-gray-500">Loading order details...</div>;
    if (!order) return <div className="p-8 text-center text-red-500 font-bold">Order not found</div>;

    return (
        <div className="max-w-5xl mx-auto">
            <button
                onClick={() => navigate('/orders')}
                className="mb-6 flex items-center text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
            >
                <span className="mr-2">←</span> Back to Orders
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Order Info */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Items Card */}
                    <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
                        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-800">Order Items</h3>
                            <span className="text-sm font-medium text-gray-500">{order.items.length} items</span>
                        </div>
                        <div className="p-6 space-y-6">
                            {order.items.map((item, index) => (
                                <div key={index} className="flex items-center space-x-6">
                                    <div className="relative">
                                        <img
                                            src={getImageUrl(item.imageUrl)}
                                            alt={item.name}
                                            className="w-20 h-20 object-cover rounded-xl shadow-sm border border-gray-100"
                                        />
                                        <span className="absolute -top-2 -right-2 bg-indigo-600 text-white text-xs font-bold px-2 py-1 rounded-full border-2 border-white shadow-sm">
                                            {item.quantity}x
                                        </span>
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-gray-900 text-lg">{item.name}</h4>
                                        <p className="text-indigo-600 font-semibold mt-1">K{item.price.toFixed(2)}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm text-gray-400 font-medium">Subtotal</p>
                                        <p className="text-lg font-bold text-gray-900">K{(item.price * item.quantity).toFixed(2)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-6 bg-indigo-50 border-t border-indigo-100">
                            <div className="flex justify-between items-center">
                                <span className="text-indigo-800 font-bold text-lg">Order Total</span>
                                <span className="text-3xl font-black text-indigo-700">K{order.total_amount.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Shipping Address Card */}
                    <div className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                            <span className="mr-2">📍</span> Delivery Address
                        </h3>
                        <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                            <p className="text-gray-900 font-bold text-lg leading-relaxed">
                                {order.street}
                            </p>
                            <p className="text-gray-600 text-md font-medium mt-1">
                                {order.city}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-8">
                    {/* Status Card */}
                    <div className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100">
                        <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Order Status</h3>
                        <div className={`text-center py-3 rounded-xl font-black mb-6 uppercase text-sm tracking-widest shadow-inner ${getStatusStyle(order.status)}`}>
                            {order.status}
                        </div>

                        <div className="space-y-4">
                            <label className="block text-sm font-bold text-gray-700">Update Status</label>
                            <div className="grid grid-cols-1 gap-2">
                                {(['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map((status) => (
                                    <button
                                        key={status}
                                        onClick={() => handleStatusUpdate(status)}
                                        disabled={updating || order.status === status}
                                        className={`
                                            px-4 py-2 rounded-lg text-sm font-bold transition-all
                                            ${order.status === status
                                                ? 'bg-indigo-600 text-white shadow-md'
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50'}
                                        `}
                                    >
                                        {status.charAt(0).toUpperCase() + status.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Customer Contact Card */}
                    <div className="bg-white shadow-lg rounded-2xl p-6 border border-gray-100">
                        <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Customer Contact</h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-xs text-gray-400 font-bold uppercase mb-1">Name</p>
                                <p className="text-gray-900 font-bold">{order.customer_name || 'Anonymous User'}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 font-bold uppercase mb-1">Email</p>
                                <p className="text-gray-900 font-bold break-all">{order.user_email}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 font-bold uppercase mb-1">Phone Number</p>
                                <div className="bg-green-50 text-green-800 p-3 rounded-xl border border-green-100 flex items-center justify-between">
                                    <span className="font-black text-lg">{order.shipping_phone || 'Not Provided'}</span>
                                    {order.shipping_phone && (
                                        <a href={`tel:${order.shipping_phone}`} className="bg-green-600 text-white p-2 rounded-lg shadow-sm hover:bg-green-700 transition-colors">
                                            📞
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Metadata Card */}
                    <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-400 font-bold">Placed On</span>
                            <span className="text-gray-700 font-black">{new Date(order.created_at).toLocaleDateString()}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-400 font-bold">Last Update</span>
                            <span className="text-gray-700 font-black">{new Date(order.updated_at).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderDetails;
