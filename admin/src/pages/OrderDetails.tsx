import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { orderService, type Order, type OrderStatus } from '../services/orderService';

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

    if (loading) return <div>Loading...</div>;
    if (!order) return <div>Order not found</div>;

    return (
        <div>
            <button
                onClick={() => navigate('/orders')}
                className="mb-4 text-indigo-600 hover:text-indigo-800"
            >
                ← Back to Orders
            </button>

            <div className="bg-white shadow rounded-lg p-6">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h2 className="text-2xl font-bold">Order #{order.id?.slice(0, 8)}</h2>
                        <p className="text-gray-500 mt-1">
                            {order.createdAt?.toDate?.()?.toLocaleString() || 'N/A'}
                        </p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Update Status
                        </label>
                        <select
                            value={order.status}
                            onChange={(e) => handleStatusUpdate(e.target.value as OrderStatus)}
                            disabled={updating}
                            className="border border-gray-300 rounded px-4 py-2"
                        >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>

                <div className="border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-semibold mb-4">Customer Information</h3>
                    <p className="text-gray-700">Email: {order.userEmail}</p>
                    {order.shippingAddress && (
                        <p className="text-gray-700 mt-2">Address: {order.shippingAddress}</p>
                    )}
                </div>

                <div className="border-t border-gray-200 pt-6 mt-6">
                    <h3 className="text-lg font-semibold mb-4">Order Items</h3>
                    <div className="space-y-4">
                        {order.items.map((item, index) => (
                            <div key={index} className="flex items-center space-x-4 border-b pb-4">
                                <img
                                    src={item.imageUrl || 'https://via.placeholder.com/80'}
                                    alt={item.name}
                                    className="w-20 h-20 object-cover rounded"
                                />
                                <div className="flex-1">
                                    <h4 className="font-medium">{item.name}</h4>
                                    <p className="text-gray-500">Quantity: {item.quantity}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-medium">K{item.price.toFixed(2)}</p>
                                    <p className="text-sm text-gray-500">
                                        Subtotal: K{(item.price * item.quantity).toFixed(2)}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="border-t border-gray-200 pt-6 mt-6">
                    <div className="flex justify-between items-center">
                        <h3 className="text-xl font-bold">Total Amount</h3>
                        <p className="text-2xl font-bold text-indigo-600">
                            K{order.totalAmount.toFixed(2)}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderDetails;
