
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../App';
import { Product, Sale, User, UserRole } from '../types';

const useAdminData = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [sales, setSales] = useState<Sale[]>([]);

    const refreshData = useCallback(() => {
        setProducts(JSON.parse(localStorage.getItem('products') || '[]'));
        setSales(JSON.parse(localStorage.getItem('sales') || '[]'));
    }, []);

    useEffect(() => {
        refreshData();
        window.addEventListener('storage', refreshData);
        return () => window.removeEventListener('storage', refreshData);
    }, [refreshData]);

    const totalInvestment = useMemo(() => {
        return products.reduce((acc, p) => acc + (p.purchasePrice * p.stock), 0);
    }, [products]);

    const totalSales = useMemo(() => {
        return sales.reduce((acc, s) => acc + s.total, 0);
    }, [sales]);

    return { totalInvestment, totalSales };
};


const UserManagement: React.FC = () => {
    const { users, addUser } = useAuth();
    const [newUsername, setNewUsername] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [generatedCredentials, setGeneratedCredentials] = useState<{user: string; pass: string} | null>(null);

    const handleCreateUser = (e: React.FormEvent) => {
        e.preventDefault();
        if(!newUsername || !newPassword) return;
        // FIX: The addUser function expects an object matching Omit<User, 'id'>, which includes a 'role'.
        addUser({ username: newUsername, password: newPassword, role: UserRole.SUB });
        setGeneratedCredentials({user: newUsername, pass: newPassword});
        setNewUsername('');
        setNewPassword('');
    }

    const generateRandomPassword = () => {
        const pass = Math.random().toString(36).slice(-8);
        setNewPassword(pass);
    }
    
    return (
        <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-bold mb-4">User Management</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h4 className="font-semibold mb-2">Create Sub-Account</h4>
                    <form onSubmit={handleCreateUser} className="space-y-3">
                        <input
                            type="text"
                            placeholder="Username"
                            value={newUsername}
                            onChange={(e) => setNewUsername(e.target.value)}
                            required
                            className="w-full border rounded-md p-2"
                        />
                        <div className="flex gap-2">
                           <input
                                type="text"
                                placeholder="Password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                className="w-full border rounded-md p-2"
                            />
                            <button type="button" onClick={generateRandomPassword} className="bg-gray-200 text-sm px-3 rounded-md hover:bg-gray-300">Generate</button>
                        </div>
                        <button type="submit" className="w-full bg-red-600 text-white font-semibold py-2 rounded-lg hover:bg-red-700">Create User</button>
                    </form>
                    {generatedCredentials && (
                        <div className="mt-4 p-3 bg-green-100 border border-green-300 text-green-800 rounded-md">
                            <p className="font-bold">User created successfully!</p>
                            <p>Username: <span className="font-mono">{generatedCredentials.user}</span></p>
                            <p>Password: <span className="font-mono">{generatedCredentials.pass}</span></p>
                            <button onClick={()=>setGeneratedCredentials(null)} className="text-xs text-green-900 mt-1">Dismiss</button>
                        </div>
                    )}
                </div>
                <div>
                    <h4 className="font-semibold mb-2">All Users</h4>
                    <ul className="space-y-2">
                        {users.map(user => (
                            <li key={user.id} className="flex justify-between items-center p-2 bg-gray-100 rounded-md">
                                <span>{user.username}</span>
                                <span className="text-xs font-semibold uppercase text-white bg-red-500 px-2 py-1 rounded-full">{user.role}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}

const AdminView: React.FC = () => {
    const { totalInvestment, totalSales } = useAdminData();

    const formatCurrency = (amount: number) => {
        return `Rs ${Math.round(amount).toLocaleString()}`;
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-md text-center">
                    <h3 className="text-lg font-semibold text-gray-600">Total Investment</h3>
                    <p className="text-4xl font-bold text-red-600 mt-2">{formatCurrency(totalInvestment)}</p>
                </div>
                 <div className="bg-white p-6 rounded-xl shadow-md text-center">
                    <h3 className="text-lg font-semibold text-gray-600">Total Sales (All Time)</h3>
                    <p className="text-4xl font-bold text-green-600 mt-2">{formatCurrency(totalSales)}</p>
                </div>
            </div>
            
            <UserManagement />
        </div>
    );
};

export default AdminView;