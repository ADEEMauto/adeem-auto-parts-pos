
import React, { useState, useEffect, useCallback } from 'react';
import { Product, Category } from '../types';
import Scanner from './Scanner';
import { BarcodeIcon, CameraIcon } from './shared/Icons';

// Reusable Modal
const Modal: React.FC<{ children: React.ReactNode; onClose: () => void; title: string }> = ({ children, onClose, title }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full">
            <div className="p-4 border-b flex justify-between items-center">
                <h2 className="text-xl font-bold">{title}</h2>
                <button onClick={onClose} className="text-gray-500 hover:text-gray-800">&times;</button>
            </div>
            <div className="p-6 max-h-[80vh] overflow-y-auto">
                {children}
            </div>
        </div>
    </div>
);


// Product Form
const ProductForm: React.FC<{ product?: Product | null; categories: Category[]; onSave: (product: Omit<Product, 'id'> | Product) => void; onClose: () => void }> = ({ product, categories, onSave, onClose }) => {
    // FIX: Removed `id: ''` from initial state to match the `Omit<Product, 'id'>` type.
    const [formData, setFormData] = useState<Omit<Product, 'id'>>({
        name: '', categoryId: '', manufacturer: '', location: '', purchasePrice: 0, salePrice: 0, stock: 0, imageUrl: ''
    });
    const [barcode, setBarcode] = useState(product?.id || '');
    const [isScanning, setIsScanning] = useState(false);
    
    useEffect(() => {
        if (product) {
            setFormData(product);
            setBarcode(product.id);
        } else {
             setBarcode(`prod-${Date.now()}`); // default barcode
        }
    }, [product]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name.includes('Price') || name === 'stock' ? parseInt(value) || 0 : value }));
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setFormData(prev => ({ ...prev, imageUrl: event.target?.result as string }));
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!barcode) {
            alert('Barcode/ID is required.');
            return;
        }
        onSave({ ...formData, id: barcode });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
             {isScanning && <Scanner onScanSuccess={(text) => {setBarcode(text); setIsScanning(false);}} onClose={() => setIsScanning(false)} />}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Barcode / Product ID</label>
                    <div className="flex gap-2">
                        <input type="text" value={barcode} onChange={e => setBarcode(e.target.value)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"/>
                        <button type="button" onClick={() => setIsScanning(true)} className="p-2 bg-gray-200 rounded-md hover:bg-gray-300"><BarcodeIcon /></button>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Product Name</label>
                    <input type="text" name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Category</label>
                    <select name="categoryId" value={formData.categoryId} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500">
                        <option value="">Select a category</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Manufacturer</label>
                    <input type="text" name="manufacturer" value={formData.manufacturer} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"/>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Location (Rack/Drawer)</label>
                    <input type="text" name="location" value={formData.location} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Stock Quantity</label>
                    <input type="number" name="stock" value={formData.stock} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Purchase Price (Rs)</label>
                    <input type="number" name="purchasePrice" value={formData.purchasePrice} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"/>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Sale Price (Rs)</label>
                    <input type="number" name="salePrice" value={formData.salePrice} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500"/>
                </div>
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-700">Product Image</label>
                <div className="mt-1 flex items-center gap-4">
                    <img src={formData.imageUrl || 'https://picsum.photos/100'} alt="Preview" className="w-24 h-24 object-cover rounded-md bg-gray-100" />
                    <label htmlFor="file-upload" className="cursor-pointer bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
                        <span>From Gallery</span>
                        <input id="file-upload" name="file-upload" type="file" accept="image/*" onChange={handleImageChange} className="sr-only"/>
                    </label>
                     <label htmlFor="camera-upload" className="cursor-pointer bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 inline-flex items-center gap-2">
                        <CameraIcon className="w-4 h-4" />
                        <span>Use Camera</span>
                        <input id="camera-upload" name="camera-upload" type="file" accept="image/*" capture="environment" onChange={handleImageChange} className="sr-only"/>
                    </label>
                </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300">Cancel</button>
                <button type="submit" className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700">Save Product</button>
            </div>
        </form>
    );
};

const InventoryView: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [newCategoryName, setNewCategoryName] = useState('');

    const refreshData = useCallback(() => {
        setProducts(JSON.parse(localStorage.getItem('products') || '[]'));
        setCategories(JSON.parse(localStorage.getItem('categories') || '[]'));
    }, []);

    useEffect(() => {
        refreshData();
        window.addEventListener('storage', refreshData);
        return () => window.removeEventListener('storage', refreshData);
    }, [refreshData]);

    const handleSaveProduct = (productData: Omit<Product, 'id'> | Product) => {
        const currentProducts = JSON.parse(localStorage.getItem('products') || '[]');
        let updatedProducts;
        if ('id' in productData && currentProducts.some((p: Product) => p.id === productData.id)) {
             updatedProducts = currentProducts.map((p: Product) => p.id === productData.id ? productData : p);
        } else {
            updatedProducts = [...currentProducts, productData];
        }
        localStorage.setItem('products', JSON.stringify(updatedProducts));
        window.dispatchEvent(new Event('storage'));
        setIsProductModalOpen(false);
        setEditingProduct(null);
    };

    const handleAddCategory = () => {
        if (!newCategoryName.trim()) return;
        const newCategory: Category = { id: `cat-${Date.now()}`, name: newCategoryName.trim() };
        const updatedCategories = [...categories, newCategory];
        localStorage.setItem('categories', JSON.stringify(updatedCategories));
        window.dispatchEvent(new Event('storage'));
        setNewCategoryName('');
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Inventory Management</h2>
                <div className="space-x-2">
                    <button onClick={() => setIsCategoryModalOpen(true)} className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors">Manage Categories</button>
                    <button onClick={() => { setEditingProduct(null); setIsProductModalOpen(true); }} className="bg-red-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-red-700 transition-colors">Add New Product</button>
                </div>
            </div>
            
            {isProductModalOpen && (
                <Modal onClose={() => setIsProductModalOpen(false)} title={editingProduct ? 'Edit Product' : 'Add New Product'}>
                    <ProductForm product={editingProduct} categories={categories} onSave={handleSaveProduct} onClose={() => {setIsProductModalOpen(false); setEditingProduct(null);}}/>
                </Modal>
            )}

            {isCategoryModalOpen && (
                 <Modal onClose={() => setIsCategoryModalOpen(false)} title="Manage Categories">
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-lg font-medium">Add New Category</h3>
                            <div className="flex gap-2 mt-2">
                                <input type="text" value={newCategoryName} onChange={e => setNewCategoryName(e.target.value)} placeholder="Category Name" className="flex-grow border rounded-md p-2" />
                                <button onClick={handleAddCategory} className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700">Add</button>
                            </div>
                        </div>
                        <div>
                            <h3 className="text-lg font-medium">Existing Categories</h3>
                            <ul className="mt-2 space-y-2 max-h-60 overflow-y-auto border rounded-md p-2">
                                {categories.map(c => <li key={c.id} className="p-2 bg-gray-100 rounded">{c.name}</li>)}
                            </ul>
                        </div>
                    </div>
                </Modal>
            )}

            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-100">
                        <tr>
                            <th scope="col" className="px-6 py-3">Product</th>
                            <th scope="col" className="px-6 py-3">Category</th>
                            <th scope="col" className="px-6 py-3">Stock</th>
                            <th scope="col" className="px-6 py-3">Sale Price</th>
                            <th scope="col" className="px-6 py-3">Location</th>
                            <th scope="col" className="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(p => (
                            <tr key={p.id} className="bg-white border-b hover:bg-gray-50">
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap flex items-center gap-3">
                                    <img src={p.imageUrl || 'https://picsum.photos/40'} alt={p.name} className="w-10 h-10 object-cover rounded-md"/>
                                    <div>
                                        {p.name}
                                        <div className="text-xs text-gray-400">{p.manufacturer}</div>
                                    </div>
                                </th>
                                <td className="px-6 py-4">{categories.find(c => c.id === p.categoryId)?.name || 'N/A'}</td>
                                <td className="px-6 py-4">{p.stock}</td>
                                <td className="px-6 py-4">Rs {p.salePrice}</td>
                                <td className="px-6 py-4">{p.location}</td>
                                <td className="px-6 py-4">
                                    <button onClick={() => { setEditingProduct(p); setIsProductModalOpen(true); }} className="font-medium text-red-600 hover:underline">Edit</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default InventoryView;