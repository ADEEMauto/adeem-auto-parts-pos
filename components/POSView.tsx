
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../App';
import { Product, CartItem, Category, Sale } from '../types';
import { SHOP_NAME, SHOP_ADDRESS } from '../constants';
import { BarcodeIcon, PlusIcon, MinusIcon, TrashIcon } from './shared/Icons';
import Scanner from './Scanner';
import * as htmlToImage from 'html-to-image';

const useData = () => {
    const { currentUser } = useAuth();
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [sales, setSales] = useState<Sale[]>([]);

    const refreshData = useCallback(() => {
        setProducts(JSON.parse(localStorage.getItem('products') || '[]'));
        setCategories(JSON.parse(localStorage.getItem('categories') || '[]'));
        setSales(JSON.parse(localStorage.getItem('sales') || '[]'));
    }, []);

    useEffect(() => {
        refreshData();
        window.addEventListener('storage', refreshData);
        return () => window.removeEventListener('storage', refreshData);
    }, [refreshData]);

    const addSale = (cart: CartItem[]) => {
        if (!currentUser) return;
        const newSale: Sale = {
            id: `sale-${Date.now()}`,
            items: cart.map(item => ({ productId: item.id, quantity: item.quantity, price: item.salePrice })),
            total: cart.reduce((acc, item) => acc + item.salePrice * item.quantity, 0),
            date: new Date().toISOString(),
            soldBy: currentUser.id,
        };

        const updatedSales = [...sales, newSale];
        localStorage.setItem('sales', JSON.stringify(updatedSales));

        const currentProducts = JSON.parse(localStorage.getItem('products') || '[]');
        const updatedProducts = currentProducts.map((p: Product) => {
            const cartItem = cart.find(item => item.id === p.id);
            if (cartItem) {
                return { ...p, stock: p.stock - cartItem.quantity };
            }
            return p;
        });
        localStorage.setItem('products', JSON.stringify(updatedProducts));
        
        // Trigger storage event for other tabs/components
        window.dispatchEvent(new Event('storage'));
    };

    return { products, categories, addSale, refreshData };
};


// Receipt Modal
const ReceiptModal: React.FC<{ cart: CartItem[]; onClose: () => void }> = ({ cart, onClose }) => {
    const receiptRef = useRef<HTMLDivElement>(null);
    const total = cart.reduce((sum, item) => sum + item.salePrice * item.quantity, 0);

    const handleSave = () => {
        if (receiptRef.current) {
            htmlToImage.toPng(receiptRef.current)
                .then((dataUrl) => {
                    const link = document.createElement('a');
                    link.download = `receipt-${Date.now()}.png`;
                    link.href = dataUrl;
                    link.click();
                })
                .catch((err) => console.error('Error saving image:', err));
        }
    };
    
    const handlePrint = () => {
        const printContents = receiptRef.current?.innerHTML;
        const originalContents = document.body.innerHTML;
        if(printContents) {
            document.body.innerHTML = printContents;
            window.print();
            document.body.innerHTML = originalContents;
            window.location.reload(); // to reload scripts
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40">
            <div className="bg-white p-6 rounded-lg shadow-xl max-w-sm w-full">
                <div ref={receiptRef} className="bg-white p-4 border border-gray-300">
                    <div className="text-center mb-4">
                        <h2 className="text-xl font-bold">{SHOP_NAME}</h2>
                        <p className="text-sm">{SHOP_ADDRESS}</p>
                        <p className="text-xs text-gray-500 mt-1">{new Date().toLocaleString()}</p>
                    </div>
                    <div className="border-t border-b border-dashed border-gray-400 py-2 my-2">
                        {cart.map(item => (
                            <div key={item.id} className="flex justify-between items-center text-sm mb-1">
                                <span>{item.name} (x{item.quantity})</span>
                                <span>Rs {item.salePrice * item.quantity}</span>
                            </div>
                        ))}
                    </div>
                    <div className="text-right font-bold text-lg mt-2">
                        Total: Rs {total}
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded-lg">Close</button>
                    <button onClick={handleSave} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg">Save Image</button>
                    <button onClick={handlePrint} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg">Print</button>
                </div>
            </div>
        </div>
    );
};

const POSView: React.FC = () => {
    const { products, categories, addSale, refreshData } = useData();
    const [cart, setCart] = useState<CartItem[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [isScanning, setIsScanning] = useState(false);
    const [showReceipt, setShowReceipt] = useState(false);

    useEffect(() => {
        refreshData();
    }, [refreshData]);

    const addToCart = (product: Product) => {
        setCart(prevCart => {
            const existingItem = prevCart.find(item => item.id === product.id);
            if (existingItem) {
                if(existingItem.quantity < product.stock) {
                    return prevCart.map(item =>
                        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                    );
                }
                return prevCart;
            }
            return [...prevCart, { ...product, quantity: 1 }];
        });
    };

    const updateQuantity = (productId: string, newQuantity: number) => {
        const product = products.find(p => p.id === productId);
        if(!product) return;

        if (newQuantity <= 0) {
            setCart(prev => prev.filter(item => item.id !== productId));
        } else if (newQuantity <= product.stock) {
            setCart(prev => prev.map(item =>
                item.id === productId ? { ...item, quantity: newQuantity } : item
            ));
        }
    };

    const handleScanSuccess = (decodedText: string) => {
        const product = products.find(p => p.id === decodedText);
        if (product) {
            if (product.stock > 0) {
                addToCart(product);
            } else {
                alert('Product is out of stock.');
            }
        } else {
            alert('Product not found in inventory.');
        }
        setIsScanning(false);
    };

    const handleCheckout = () => {
        if (cart.length === 0) return;
        addSale(cart);
        setShowReceipt(true);
    };

    const closeReceipt = () => {
        setShowReceipt(false);
        setCart([]);
    }

    const filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.manufacturer.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || p.categoryId === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const total = cart.reduce((sum, item) => sum + item.salePrice * item.quantity, 0);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {isScanning && <Scanner onScanSuccess={handleScanSuccess} onClose={() => setIsScanning(false)} />}
            {showReceipt && <ReceiptModal cart={cart} onClose={closeReceipt} />}
            
            {/* Product Selection */}
            <div className="lg:col-span-2 bg-white p-4 rounded-xl shadow-md">
                <div className="flex flex-col sm:flex-row gap-4 mb-4">
                    <input
                        type="text"
                        placeholder="Search by name or manufacturer..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-grow border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                        <option value="all">All Categories</option>
                        {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                    </select>
                    <button onClick={() => setIsScanning(true)} className="bg-red-600 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-red-700 transition-colors">
                        <BarcodeIcon /> Scan
                    </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-h-[70vh] overflow-y-auto pr-2">
                    {filteredProducts.map(p => (
                        <div key={p.id} onClick={() => p.stock > 0 && addToCart(p)} className={`border rounded-lg p-3 flex flex-col items-center text-center shadow-sm transition-transform transform hover:scale-105 ${p.stock > 0 ? 'cursor-pointer hover:border-red-500' : 'opacity-50 cursor-not-allowed'}`}>
                            <img src={p.imageUrl || 'https://picsum.photos/150'} alt={p.name} className="w-24 h-24 object-cover rounded-md mb-2 bg-gray-200" />
                            <h3 className="font-semibold text-sm">{p.name}</h3>
                            <p className="text-xs text-gray-500">{p.manufacturer}</p>
                            <p className="text-xs text-gray-400">{categories.find(c=>c.id === p.categoryId)?.name}</p>
                            <p className="font-bold text-red-600 mt-1">Rs {p.salePrice}</p>
                            {p.stock <= 0 && <p className="text-xs text-red-500 font-bold">Out of Stock</p>}
                        </div>
                    ))}
                </div>
            </div>

            {/* Cart */}
            <div className="bg-white p-4 rounded-xl shadow-md flex flex-col">
                <h2 className="text-2xl font-bold border-b pb-2 mb-4">Cart</h2>
                <div className="flex-grow overflow-y-auto pr-2">
                    {cart.length === 0 ? (
                        <p className="text-gray-500 text-center mt-8">Your cart is empty</p>
                    ) : (
                        cart.map(item => (
                            <div key={item.id} className="flex items-center justify-between mb-3">
                                <div className="flex-grow">
                                    <p className="font-semibold text-sm">{item.name}</p>
                                    <p className="text-xs text-gray-500">Rs {item.salePrice}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 rounded-full bg-gray-200 hover:bg-gray-300"><MinusIcon className="w-4 h-4" /></button>
                                    <span>{item.quantity}</span>
                                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 rounded-full bg-gray-200 hover:bg-gray-300"><PlusIcon className="w-4 h-4" /></button>
                                </div>
                                <p className="w-20 text-right font-semibold">Rs {item.salePrice * item.quantity}</p>
                                <button onClick={() => updateQuantity(item.id, 0)} className="ml-2 text-red-500 hover:text-red-700"><TrashIcon className="w-5 h-5" /></button>
                            </div>
                        ))
                    )}
                </div>
                <div className="border-t pt-4 mt-auto">
                    <div className="flex justify-between font-bold text-xl">
                        <span>Total</span>
                        <span>Rs {total}</span>
                    </div>
                    <button onClick={handleCheckout} disabled={cart.length === 0} className="w-full bg-red-600 text-white font-bold py-3 rounded-lg mt-4 hover:bg-red-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed">
                        Checkout
                    </button>
                </div>
            </div>
        </div>
    );
};

export default POSView;
