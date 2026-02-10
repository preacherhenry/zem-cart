import React from 'react';

const Dashboard: React.FC = () => {
    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-6 rounded shadow">
                    <h3 className="text-gray-500">Total Orders</h3>
                    <p className="text-3xl font-bold">0</p>
                </div>
                <div className="bg-white p-6 rounded shadow">
                    <h3 className="text-gray-500">Total Products</h3>
                    <p className="text-3xl font-bold">0</p>
                </div>
                <div className="bg-white p-6 rounded shadow">
                    <h3 className="text-gray-500">Total Revenue</h3>
                    <p className="text-3xl font-bold">$0.00</p>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
