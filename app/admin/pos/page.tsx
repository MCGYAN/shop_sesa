'use client';

import {
    LOGO_PATH,
    MOMO_NETWORK,
    MOMO_NUMBER,
    MOMO_NUMBER_DISPLAY,
    MOMO_ACCOUNT_NAME,
    MOMO_PAYMENT_WINDOW_MINUTES,
} from '@/lib/site-brand';
import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/supabase';

type MomoPaymentDetails = {
    momo_network: string;
    momo_number: string;
    momo_number_display: string;
    momo_account_name: string;
};

interface Product {
    id: string;
    name: string;
    price: number;
    quantity: number;
    category: string;
    image: string;
    sku: string;
}

interface CartItem extends Product {
    cartQuantity: number;
}

interface Customer {
    id: string;
    full_name: string;
    email: string;
    phone?: string;
}

export default function POSPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [activeCategory, setActiveCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

    // Checkout State
    const [showCheckoutModal, setShowCheckoutModal] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [customerSearch, setCustomerSearch] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [amountTendered, setAmountTendered] = useState<string>('');
    const [processing, setProcessing] = useState(false);
    const [completedOrder, setCompletedOrder] = useState<any>(null);
    const [checkoutError, setCheckoutError] = useState<string | null>(null);
    const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'doorstep'>('pickup');
    const [guestDetails, setGuestDetails] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        region: ''
    });
    const [momoDetails, setMomoDetails] = useState<MomoPaymentDetails>({
        momo_network: MOMO_NETWORK,
        momo_number: MOMO_NUMBER,
        momo_number_display: MOMO_NUMBER_DISPLAY,
        momo_account_name: MOMO_ACCOUNT_NAME,
    });
    const [copiedField, setCopiedField] = useState<string | null>(null);

    const ghanaRegions = [
        'Greater Accra', 'Ashanti', 'Western', 'Central', 'Eastern',
        'Northern', 'Volta', 'Upper East', 'Upper West', 'Brong-Ahafo',
        'Ahafo', 'Bono', 'Bono East', 'North East', 'Savannah', 'Oti', 'Western North'
    ];

    useEffect(() => {
        fetchData();
        fetchMomoDetails();
    }, []);

    const fetchMomoDetails = async () => {
        try {
            const res = await fetch('/api/storefront/payment-details');
            if (!res.ok) return;
            const pay = await res.json();
            setMomoDetails({
                momo_network: pay.momo_network || MOMO_NETWORK,
                momo_number: pay.momo_number || MOMO_NUMBER,
                momo_number_display: pay.momo_number_display || MOMO_NUMBER_DISPLAY,
                momo_account_name: pay.momo_account_name || MOMO_ACCOUNT_NAME,
            });
        } catch {
            /* keep defaults */
        }
    };

    const copyText = async (value: string, field: string) => {
        try {
            await navigator.clipboard.writeText(value);
            setCopiedField(field);
            setTimeout(() => setCopiedField(null), 2000);
        } catch {
            setCheckoutError('Could not copy. Please copy manually.');
        }
    };

    const fetchData = async () => {
        try {
            setLoading(true);
            // Fetch Products
            const { data: prodData } = await supabase
                .from('products')
                .select(`
          id, name, price, quantity, sku,
          categories(name),
          product_images(url)
        `)
                .order('name');

            if (prodData) {
                const formatted: Product[] = prodData.map((p: any) => ({
                    id: p.id,
                    name: p.name,
                    price: p.price,
                    quantity: p.quantity,
                    category: p.categories?.name || 'Uncategorized',
                    image: p.product_images?.[0]?.url || LOGO_PATH,
                    sku: p.sku
                }));
                setProducts(formatted);

                // Extract Categories
                const cats = Array.from(new Set(formatted.map(p => p.category))).sort();
                setCategories(['All', ...cats]);
            }

            // Fetch Customers from customers table (not profiles)
            const { data: custData } = await supabase
                .from('customers')
                .select('id, full_name, email, phone')
                .order('full_name')
                .limit(200);

            if (custData) setCustomers(custData);

        } catch (error) {
            console.error('Error fetching POS data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Cart Functions
    const addToCart = (product: Product) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                return prev.map(item =>
                    item.id === product.id
                        ? { ...item, cartQuantity: item.cartQuantity + 1 }
                        : item
                );
            }
            return [...prev, { ...product, cartQuantity: 1 }];
        });
    };

    const removeFromCart = (productId: string) => {
        setCart(prev => prev.filter(item => item.id !== productId));
    };

    const updateQuantity = (productId: string, delta: number) => {
        setCart(prev => prev.map(item => {
            if (item.id === productId) {
                const newQty = item.cartQuantity + delta;
                return newQty > 0 ? { ...item, cartQuantity: newQty } : item;
            }
            return item;
        }));
    };

    const emptyCart = () => setCart([]);

    // Computed
    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.sku?.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesCat = activeCategory === 'All' || p.category === activeCategory;
            return matchesSearch && matchesCat;
        });
    }, [products, searchQuery, activeCategory]);

    // Filter customers by search
    const filteredCustomers = useMemo(() => {
        if (!customerSearch.trim()) return customers;
        const q = customerSearch.toLowerCase();
        return customers.filter(c =>
            c.full_name?.toLowerCase().includes(q) ||
            c.email?.toLowerCase().includes(q) ||
            c.phone?.includes(q)
        );
    }, [customers, customerSearch]);

    const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.cartQuantity), 0);
    const tax = cartTotal * 0.0;
    const grandTotal = cartTotal + tax;
    const changeDue = amountTendered ? (parseFloat(amountTendered) - grandTotal) : 0;

    // Get the customer email and phone for the order
    const getOrderEmail = () => {
        if (selectedCustomer) return selectedCustomer.email;
        return guestDetails.email || 'pos-walkin@store.local';
    };

    const getOrderPhone = () => {
        if (selectedCustomer) return selectedCustomer.phone || '';
        return guestDetails.phone || '';
    };

    const getCustomerFullName = () => {
        if (selectedCustomer) return selectedCustomer.full_name || '';
        return `${guestDetails.firstName} ${guestDetails.lastName}`.trim();
    };

    // Validate before checkout
    const validateCheckout = (): string | null => {
        if (cart.length === 0) return 'Cart is empty';

        if (paymentMethod === 'cash') {
            const tendered = parseFloat(amountTendered || '0');
            if (tendered < grandTotal) return 'Insufficient amount tendered';
        }

        // For guest, require at least a name or phone
        if (!selectedCustomer) {
            const hasName = guestDetails.firstName.trim() || guestDetails.lastName.trim();
            const hasContact = guestDetails.email.trim() || guestDetails.phone.trim();
            if (!hasName && !hasContact) return 'Please enter customer name or contact info';
        }

        // Require address for doorstep delivery
        if (deliveryMethod === 'doorstep') {
            if (!guestDetails.address.trim()) return 'Delivery address is required';
            if (!guestDetails.city.trim()) return 'City is required for delivery';
            if (!guestDetails.region) return 'Region is required for delivery';
        }

        return null;
    };

    // Checkout Logic
    const handleCheckout = async () => {
        const validationError = validateCheckout();
        if (validationError) {
            setCheckoutError(validationError);
            return;
        }

        setProcessing(true);
        setCheckoutError(null);

        try {
            const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
            const customerName = getCustomerFullName();
            const customerEmail = getOrderEmail();
            const customerPhone = getOrderPhone();

            const isCashOrCard = paymentMethod === 'cash' || paymentMethod === 'card';
            const isMomo = paymentMethod === 'momo';

            const payToken = isMomo
                ? (typeof crypto !== 'undefined' && 'randomUUID' in crypto
                    ? crypto.randomUUID()
                    : `${Date.now()}-${Math.random().toString(36).slice(2)}`)
                : null;
            const paymentDueAt = isMomo
                ? new Date(Date.now() + MOMO_PAYMENT_WINDOW_MINUTES * 60 * 1000).toISOString()
                : null;

            // Build shipping/billing address
            const addressData = selectedCustomer ? {
                firstName: selectedCustomer.full_name?.split(' ')[0] || '',
                lastName: selectedCustomer.full_name?.split(' ').slice(1).join(' ') || '',
                email: selectedCustomer.email,
                phone: selectedCustomer.phone || '',
                address: guestDetails.address,
                city: guestDetails.city,
                region: guestDetails.region,
                pos_sale: true
            } : {
                firstName: guestDetails.firstName,
                lastName: guestDetails.lastName,
                email: guestDetails.email,
                phone: guestDetails.phone,
                address: guestDetails.address,
                city: guestDetails.city,
                region: guestDetails.region,
                pos_sale: true
            };

            // 1. Create Order
            const { data: order, error: orderError } = await supabase
                .from('orders')
                .insert([{
                    order_number: orderNumber,
                    user_id: null,
                    email: customerEmail,
                    phone: customerPhone,
                    status: isCashOrCard ? 'processing' : 'awaiting_payment',
                    payment_status: isCashOrCard ? 'paid' : 'pending',
                    currency: 'GHS',
                    subtotal: cartTotal,
                    tax_total: tax,
                    shipping_total: 0,
                    discount_total: 0,
                    total: grandTotal,
                    shipping_method: deliveryMethod,
                    payment_method: paymentMethod,
                    payment_provider: isMomo ? 'manual_momo' : paymentMethod,
                    shipping_address: addressData,
                    billing_address: addressData,
                    metadata: {
                        pos_sale: true,
                        first_name: addressData.firstName,
                        last_name: addressData.lastName,
                        phone: customerPhone,
                        ...(isMomo && payToken ? {
                            pay_token: payToken,
                            payment_due_at: paymentDueAt,
                            payment_deadline: paymentDueAt,
                            momo_network: momoDetails.momo_network,
                            momo_number: momoDetails.momo_number,
                            momo_number_display: momoDetails.momo_number_display,
                            momo_account_name: momoDetails.momo_account_name,
                        } : {}),
                    }
                }])
                .select()
                .single();

            if (orderError) throw orderError;

            // 2. Create Order Items (with product_name, unit_price, total_price)
            const orderItems = cart.map(item => ({
                order_id: order.id,
                product_id: item.id,
                product_name: item.name,
                quantity: item.cartQuantity,
                unit_price: item.price,
                total_price: item.price * item.cartQuantity,
                metadata: { image: item.image, pos_sale: true }
            }));

            const { error: itemsError } = await supabase
                .from('order_items')
                .insert(orderItems);

            if (itemsError) throw itemsError;

            // 3. Upsert Customer Record (email is required in customers table)
            const hasRealEmail = customerEmail && customerEmail !== 'pos-walkin@store.local';
            const upsertEmail = hasRealEmail
                ? customerEmail
                : customerPhone
                    ? `${customerPhone.replace(/[^0-9]/g, '')}@pos.local`
                    : null;

            if (upsertEmail) {
                try {
                    await supabase.rpc('upsert_customer_from_order', {
                        p_email: upsertEmail,
                        p_phone: customerPhone || null,
                        p_full_name: customerName || null,
                        p_first_name: addressData.firstName || null,
                        p_last_name: addressData.lastName || null,
                        p_user_id: null,
                        p_address: addressData
                    });
                    // Refresh customer list silently
                    supabase.from('customers').select('id, full_name, email, phone').order('full_name').limit(200)
                        .then(({ data }) => { if (data) setCustomers(data); });
                } catch (custErr) {
                    console.error('Customer upsert error (non-fatal):', custErr);
                }
            }

            // 4. If Cash or Card, mark as paid, reduce stock
            if (isCashOrCard) {
                // Call mark_order_paid to reduce stock (uses order_number as order_ref)
                try {
                    await supabase.rpc('mark_order_paid', {
                        order_ref: orderNumber,
                        moolre_ref: `POS-${paymentMethod.toUpperCase()}-${Date.now()}`
                    });
                } catch (stockErr) {
                    console.error('Stock reduction error (non-fatal):', stockErr);
                }

                // Success, show completed
                setCompletedOrder({ id: order.id, orderNumber, total: grandTotal, items: cart });
                setCart([]);

                // Send notification
                if (customerEmail && customerEmail !== 'pos-walkin@store.local') {
                    const { data: { session } } = await supabase.auth.getSession();
                    fetch('/api/notifications', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            ...(session?.access_token && { 'Authorization': `Bearer ${session.access_token}` })
                        },
                        body: JSON.stringify({
                            type: 'order_created',
                            payload: {
                                ...order,
                                order_number: orderNumber,
                                email: customerEmail,
                                shipping_address: addressData
                            }
                        })
                    }).catch(err => console.error('POS Notification error:', err));
                }
            }

            // 5. MoMo: manual payment details + shareable pay link (no Moolre)
            if (isMomo && payToken) {
                const origin = typeof window !== 'undefined' ? window.location.origin : '';
                const payPath = `/pay/${order.id}?key=${encodeURIComponent(payToken)}`;
                const paymentUrl = `${origin}${payPath}`;

                setCompletedOrder({
                    id: order.id,
                    orderNumber,
                    total: grandTotal,
                    items: cart,
                    paymentUrl,
                    paymentPending: true,
                    momo: { ...momoDetails },
                });
                setCart([]);

                if (customerEmail && customerEmail !== 'pos-walkin@store.local') {
                    const { data: { session: momoSession } } = await supabase.auth.getSession();
                    fetch('/api/notifications', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            ...(momoSession?.access_token && {
                                Authorization: `Bearer ${momoSession.access_token}`,
                            }),
                        },
                        body: JSON.stringify({
                            type: 'momo_checkout',
                            payload: {
                                ...order,
                                order_number: orderNumber,
                                email: customerEmail,
                                shipping_address: addressData,
                                metadata: {
                                    ...(order.metadata || {}),
                                    pay_token: payToken,
                                    payment_due_at: paymentDueAt,
                                    momo_network: momoDetails.momo_network,
                                    momo_number: momoDetails.momo_number,
                                    momo_number_display: momoDetails.momo_number_display,
                                    momo_account_name: momoDetails.momo_account_name,
                                },
                            },
                        }),
                    }).catch(err => console.error('POS MoMo notification error:', err));
                }
            }

        } catch (error: any) {
            console.error('Checkout failed:', error);
            setCheckoutError(error.message || 'Checkout failed. Please try again.');
        } finally {
            setProcessing(false);
        }
    };

    const resetCheckout = () => {
        setShowCheckoutModal(false);
        setCompletedOrder(null);
        setAmountTendered('');
        setSelectedCustomer(null);
        setCustomerSearch('');
        setCheckoutError(null);
        setCopiedField(null);
        setPaymentMethod('cash');
        setDeliveryMethod('pickup');
        setGuestDetails({
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            address: '',
            city: '',
            region: ''
        });
    };

    return (
        <div className="flex flex-col lg:flex-row h-[calc(100vh-90px)] -m-4 lg:-m-6 overflow-hidden bg-brand-burgundy/5 relative">

            {/* LEFT: Product Grid */}
            <div className={`flex-1 flex flex-col h-full min-w-0 ${isMobileCartOpen ? 'hidden lg:flex' : 'flex'}`}>
                {/* Header / Search */}
                <div className="bg-brand-ivory p-4 border-b border-brand-burgundy/10 flex items-center justify-between space-x-4 shrink-0">
                    <div className="relative flex-1 max-w-lg">
                        <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-brand-burgundy/35"></i>
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 text-sm"
                            autoFocus
                        />
                    </div>
                    <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`px-4 py-2 text-[10px] uppercase tracking-[0.14em] font-medium whitespace-nowrap transition-colors ${activeCategory === cat
                                    ? 'bg-brand-burgundy text-brand-cream shadow-md'
                                    : 'bg-brand-burgundy/5 text-brand-burgundy/60 hover:bg-brand-burgundy/10'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Grid Area */}
                <div className="flex-1 overflow-y-auto p-4 content-start">
                    {loading ? (
                        <div className="flex items-center justify-center h-full text-brand-burgundy/45">Loading products...</div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-brand-burgundy/45">
                            <i className="ri-inbox-line text-4xl mb-2"></i>
                            <p>No products found</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 pb-20 lg:pb-4">
                            {filteredProducts.map(product => (
                                <div
                                    key={product.id}
                                    onClick={() => addToCart(product)}
                                    className="bg-brand-ivory border border-brand-burgundy/10 hover:shadow-md transition-shadow cursor-pointer overflow-hidden border border-brand-burgundy/10 group flex flex-col h-full"
                                >
                                    <div className="aspect-square relative bg-brand-cream shrink-0">
                                        <img
                                            src={product.image}
                                            alt={product.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                        <div className="absolute top-2 right-2 bg-brand-burgundy/70 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
                                            Qty: {product.quantity}
                                        </div>
                                    </div>
                                    <div className="p-3 flex flex-col flex-1">
                                        <h3 className="text-sm font-semibold text-brand-burgundy line-clamp-2 mb-auto">{product.name}</h3>
                                        <div className="flex items-center justify-between mt-2 pt-2">
                                            <span className="text-brand-burgundy font-bold">GH₵{product.price.toFixed(2)}</span>
                                            <button className="w-8 h-8 rounded-full bg-brand-burgundy/5 text-brand-burgundy flex items-center justify-center group-hover:bg-brand-burgundy group-hover:text-brand-cream transition-colors">
                                                <i className="ri-add-line"></i>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Mobile Bottom Cart Bar */}
                {cart.length > 0 && (
                    <div className="lg:hidden p-4 border-t border-brand-burgundy/10 bg-brand-ivory fixed bottom-0 left-0 right-0 z-30 shadow-2xl safe-area-bottom">
                        <button
                            onClick={() => setIsMobileCartOpen(true)}
                            className="w-full py-3 bg-brand-burgundy text-brand-cream rounded-xl font-bold flex justify-between px-6 shadow-lg active:scale-95 transition-transform"
                        >
                            <span className="flex items-center text-sm">
                                <span className="bg-brand-ivory/20 px-2 py-0.5 rounded mr-2">{cart.reduce((a, b) => a + b.cartQuantity, 0)}</span>
                                Items
                            </span>
                            <span>View Cart</span>
                            <span>GH₵{grandTotal.toFixed(2)}</span>
                        </button>
                    </div>
                )}
            </div>

            {/* RIGHT: Cart Panel */}
            <div className={`w-full lg:w-96 bg-brand-ivory border-l border-brand-burgundy/10 flex flex-col h-full shadow-lg z-20 absolute inset-0 lg:relative ${isMobileCartOpen ? 'flex' : 'hidden lg:flex'}`}>
                <div className="p-4 border-b border-brand-burgundy/10 flex items-center justify-between bg-brand-cream shrink-0">
                    <div className="flex items-center">
                        <button onClick={() => setIsMobileCartOpen(false)} className="lg:hidden mr-3 p-2 -ml-2 text-brand-burgundy/60 hover:bg-brand-burgundy/10 rounded-full transition-colors">
                            <i className="ri-arrow-left-line text-xl"></i>
                        </button>
                        <h2 className="text-lg font-bold text-brand-burgundy flex items-center">
                            <i className="ri-shopping-basket-2-line mr-2"></i>
                            Current Order
                        </h2>
                    </div>
                    <span className="bg-brand-burgundy/10 text-brand-burgundy text-xs font-bold px-2 py-1 rounded-full">
                        {cart.reduce((a, b) => a + b.cartQuantity, 0)} Items
                    </span>
                </div>

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {cart.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-brand-burgundy/35 space-y-4">
                            <i className="ri-shopping-cart-line text-5xl opacity-20"></i>
                            <p className="text-sm">Cart is empty</p>
                            <button onClick={() => setIsMobileCartOpen(false)} className="lg:hidden text-brand-burgundy font-medium hover:underline">
                                Start Adding Products
                            </button>
                        </div>
                    ) : (
                        cart.map(item => (
                            <div key={item.id} className="flex gap-3 p-3 bg-brand-cream rounded-lg group hover:bg-brand-burgundy/5 transition-colors">
                                <div className="w-16 h-16 bg-brand-ivory rounded-md overflow-hidden flex-shrink-0 border border-brand-burgundy/10">
                                    <img src={item.image} className="w-full h-full object-cover" alt="" />
                                </div>
                                <div className="flex-1 min-w-0 flex flex-col justify-between">
                                    <div className="flex justify-between items-start">
                                        <p className="text-sm font-semibold text-brand-burgundy line-clamp-1">{item.name}</p>
                                        <button onClick={() => removeFromCart(item.id)} className="text-brand-burgundy/35 hover:text-brand-burgundy/60">
                                            <i className="ri-delete-bin-line"></i>
                                        </button>
                                    </div>
                                    <div className="flex items-center justify-between mt-2">
                                        <div className="flex items-center space-x-2 bg-brand-ivory rounded border border-brand-burgundy/10 px-1 py-0.5">
                                            <button onClick={() => updateQuantity(item.id, -1)} className="w-6 h-6 flex items-center justify-center text-brand-burgundy/45 hover:bg-brand-burgundy/5 rounded">
                                                <i className="ri-subtract-line text-xs"></i>
                                            </button>
                                            <span className="text-sm font-semibold w-6 text-center">{item.cartQuantity}</span>
                                            <button onClick={() => updateQuantity(item.id, 1)} className="w-6 h-6 flex items-center justify-center text-brand-burgundy/45 hover:bg-brand-burgundy/5 rounded">
                                                <i className="ri-add-line text-xs"></i>
                                            </button>
                                        </div>
                                        <p className="text-sm font-bold text-brand-burgundy">GH₵{(item.price * item.cartQuantity).toFixed(2)}</p>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Cart Footer */}
                <div className="p-4 bg-brand-cream border-t border-brand-burgundy/10 space-y-4 shrink-0 safe-area-bottom">
                    <div className="space-y-1 text-sm">
                        <div className="flex justify-between text-brand-burgundy/60">
                            <span>Subtotal</span>
                            <span>GH₵{cartTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-brand-burgundy/60">
                            <span>Tax (0%)</span>
                            <span>GH₵0.00</span>
                        </div>
                        <div className="flex justify-between text-xl font-bold text-brand-burgundy pt-2 border-t border-brand-burgundy/10 mt-2">
                            <span>Total</span>
                            <span>GH₵{grandTotal.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <button
                            onClick={emptyCart}
                            disabled={cart.length === 0}
                            className="px-4 py-3 border border-brand-burgundy/20 text-brand-burgundy/65 rounded-lg hover:bg-brand-burgundy/5 font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Clear
                        </button>
                        <button
                            onClick={() => { setShowCheckoutModal(true); setCheckoutError(null); }}
                            disabled={cart.length === 0}
                            className="px-4 py-3 bg-brand-burgundy text-brand-cream rounded-lg hover:bg-brand-burgundy font-bold text-sm shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Charge GH₵{grandTotal.toFixed(2)}
                        </button>
                    </div>
                </div>
            </div>

            {/* Checkout Modal */}
            {showCheckoutModal && (
                <div className="fixed inset-0 bg-brand-burgundy/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-brand-ivory rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                        {completedOrder ? (
                            // SUCCESS STATE
                            <div className="p-8 text-center flex flex-col items-center justify-center space-y-6 overflow-y-auto">
                                <div className={`w-20 h-20 rounded-full flex items-center justify-center ${completedOrder.paymentPending ? 'bg-brand-gold/15' : 'bg-brand-burgundy/10'}`}>
                                    <i className={`text-5xl ${completedOrder.paymentPending ? 'ri-time-line text-brand-gold' : 'ri-checkbox-circle-fill text-brand-burgundy'}`}></i>
                                </div>
                                <div className="w-full">
                                    <h2 className="text-2xl font-bold text-brand-burgundy">
                                        {completedOrder.paymentPending ? 'Awaiting MoMo Payment' : 'Payment Successful!'}
                                    </h2>
                                    <p className="text-brand-burgundy/45 mt-1">Order #{completedOrder.orderNumber}</p>

                                    {!completedOrder.paymentPending && paymentMethod === 'cash' && changeDue > 0 && (
                                        <div className="mt-3 bg-brand-burgundy/5 border border-brand-burgundy/15 rounded-lg p-3">
                                            <p className="text-sm text-brand-burgundy">Change Due</p>
                                            <p className="text-2xl font-bold text-brand-burgundy">GH₵{changeDue.toFixed(2)}</p>
                                        </div>
                                    )}

                                    {completedOrder.paymentPending && completedOrder.momo && (
                                        <div className="mt-4 text-left space-y-3">
                                            <p className="text-sm text-brand-burgundy/70 text-center">
                                                Read these details to the customer, or send them the payment link.
                                            </p>
                                            <div className="bg-brand-cream border border-brand-burgundy/15 rounded-xl p-4 space-y-3">
                                                <div className="flex items-center justify-between gap-3">
                                                    <div>
                                                        <p className="text-[10px] uppercase tracking-wide text-brand-burgundy/45">Network</p>
                                                        <p className="font-semibold text-brand-burgundy">{completedOrder.momo.momo_network} MoMo</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-[10px] uppercase tracking-wide text-brand-burgundy/45">Amount</p>
                                                        <p className="font-bold text-brand-burgundy">GH₵{Number(completedOrder.total).toFixed(2)}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-start justify-between gap-3 border-t border-brand-burgundy/10 pt-3">
                                                    <div>
                                                        <p className="text-[10px] uppercase tracking-wide text-brand-burgundy/45">MoMo Number</p>
                                                        <p className="font-semibold text-brand-burgundy text-lg">{completedOrder.momo.momo_number_display}</p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => copyText(completedOrder.momo.momo_number, 'number')}
                                                        className="text-xs text-brand-burgundy font-medium underline shrink-0"
                                                    >
                                                        {copiedField === 'number' ? 'Copied' : 'Copy'}
                                                    </button>
                                                </div>
                                                <div className="border-t border-brand-burgundy/10 pt-3">
                                                    <p className="text-[10px] uppercase tracking-wide text-brand-burgundy/45">Name</p>
                                                    <p className="font-semibold text-brand-burgundy">{completedOrder.momo.momo_account_name}</p>
                                                </div>
                                                <div className="flex items-start justify-between gap-3 border-t border-brand-burgundy/10 pt-3">
                                                    <div>
                                                        <p className="text-[10px] uppercase tracking-wide text-brand-burgundy/45">Reference</p>
                                                        <p className="font-semibold text-brand-burgundy">{completedOrder.orderNumber}</p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => copyText(completedOrder.orderNumber, 'reference')}
                                                        className="text-xs text-brand-burgundy font-medium underline shrink-0"
                                                    >
                                                        {copiedField === 'reference' ? 'Copied' : 'Copy'}
                                                    </button>
                                                </div>
                                            </div>

                                            {completedOrder.paymentUrl && (
                                                <div className="space-y-2 pt-1">
                                                    <a
                                                        href={completedOrder.paymentUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="w-full inline-flex items-center justify-center px-6 py-3 bg-brand-gold text-brand-burgundy rounded-xl font-semibold hover:bg-brand-gold/90 transition-colors"
                                                    >
                                                        <i className="ri-external-link-line mr-2"></i>
                                                        Open Payment Page
                                                    </a>
                                                    <button
                                                        type="button"
                                                        onClick={() => copyText(completedOrder.paymentUrl, 'link')}
                                                        className="w-full py-2.5 border border-brand-burgundy/20 rounded-xl text-sm font-semibold text-brand-burgundy hover:bg-brand-burgundy/5 transition-colors"
                                                    >
                                                        <i className="ri-file-copy-line mr-1"></i>
                                                        {copiedField === 'link' ? 'Link Copied' : 'Copy Payment Link'}
                                                    </button>
                                                    <p className="text-xs text-brand-burgundy/50 text-center">
                                                        Confirm payment later in Orders when the transfer shows.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-4 w-full mt-4">
                                    <button onClick={() => window.print()} className="py-3 px-4 border border-brand-burgundy/15 rounded-xl font-semibold hover:bg-brand-burgundy/[0.03] transition-colors">
                                        <i className="ri-printer-line mr-2"></i>
                                        Print Receipt
                                    </button>
                                    <button onClick={resetCheckout} className="py-3 px-4 bg-brand-burgundy text-brand-cream rounded-xl font-semibold hover:bg-brand-burgundy transition-colors">
                                        New Order
                                    </button>
                                </div>
                            </div>
                        ) : (
                            // CHECKOUT FORM
                            <>
                                <div className="p-6 border-b border-brand-burgundy/10 flex justify-between items-center bg-brand-cream shrink-0">
                                    <h3 className="text-xl font-bold text-brand-burgundy">Finalize Payment</h3>
                                    <button onClick={() => setShowCheckoutModal(false)} className="w-8 h-8 rounded-full hover:bg-brand-burgundy/10 flex items-center justify-center text-brand-burgundy/45">
                                        <i className="ri-close-line text-xl"></i>
                                    </button>
                                </div>

                                <div className="p-6 space-y-6 overflow-y-auto">
                                    {/* Error Display */}
                                    {checkoutError && (
                                        <div className="bg-brand-burgundy/5 border border-brand-burgundy/20 rounded-lg p-3 flex items-start space-x-2">
                                            <i className="ri-error-warning-line text-brand-burgundy/60 mt-0.5"></i>
                                            <p className="text-sm text-brand-burgundy/70">{checkoutError}</p>
                                        </div>
                                    )}

                                    {/* Total Display */}
                                    <div className="text-center py-4 bg-brand-burgundy/5 rounded-xl border border-brand-burgundy/10">
                                        <p className="text-sm text-brand-burgundy uppercase tracking-wide font-semibold">Amount to Pay</p>
                                        <p className="text-4xl font-extrabold text-brand-burgundy mt-1">GH₵{grandTotal.toFixed(2)}</p>
                                    </div>

                                    {/* Customer Select */}
                                    <div>
                                        <label className="block text-sm font-semibold text-brand-burgundy/80 mb-2">Customer</label>

                                        {/* Customer search input */}
                                        <div className="relative mb-2">
                                            <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-brand-burgundy/35 text-sm"></i>
                                            <input
                                                type="text"
                                                placeholder="Search customers by name, email, or phone..."
                                                value={customerSearch}
                                                onChange={(e) => setCustomerSearch(e.target.value)}
                                                className="w-full pl-9 pr-4 py-2.5 border border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 outline-none text-sm"
                                            />
                                        </div>

                                        <select
                                            className="w-full p-3 border border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 outline-none mb-2"
                                            onChange={(e) => {
                                                setSelectedCustomer(customers.find(c => c.id === e.target.value) || null);
                                            }}
                                            value={selectedCustomer?.id || ''}
                                        >
                                            <option value="">Walk-in Customer / New Guest</option>
                                            {filteredCustomers.map(c => (
                                                <option key={c.id} value={c.id}>
                                                    {c.full_name || 'No Name'}, {c.phone || c.email}
                                                </option>
                                            ))}
                                        </select>

                                        {selectedCustomer && (
                                            <div className="bg-brand-burgundy/5 border border-brand-burgundy/15 rounded-lg p-3 mb-2 flex items-center justify-between">
                                                <div>
                                                    <p className="font-semibold text-brand-burgundy text-sm">{selectedCustomer.full_name}</p>
                                                    <p className="text-xs text-brand-burgundy/60">{selectedCustomer.email} {selectedCustomer.phone && `| ${selectedCustomer.phone}`}</p>
                                                </div>
                                                <button
                                                    onClick={() => setSelectedCustomer(null)}
                                                    className="text-brand-burgundy/35 hover:text-brand-burgundy/60 text-sm"
                                                >
                                                    <i className="ri-close-line"></i>
                                                </button>
                                            </div>
                                        )}

                                        {!selectedCustomer && (
                                            <div className="bg-brand-cream p-4 rounded-lg border border-brand-burgundy/10 mt-2 space-y-3">
                                                <h4 className="text-sm font-bold text-brand-burgundy border-b border-brand-burgundy/10 pb-2 mb-2">
                                                    New Customer Details
                                                    <span className="text-xs font-normal text-brand-burgundy/45 ml-2">(will be saved to customer list)</span>
                                                </h4>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <input
                                                        type="text"
                                                        placeholder="First Name *"
                                                        value={guestDetails.firstName}
                                                        onChange={e => setGuestDetails({ ...guestDetails, firstName: e.target.value })}
                                                        className="w-full px-3 py-2 border border-brand-burgundy/15 rounded-md focus:outline-none focus:ring-1 focus:ring-brand-burgundy/30 text-sm"
                                                    />
                                                    <input
                                                        type="text"
                                                        placeholder="Last Name"
                                                        value={guestDetails.lastName}
                                                        onChange={e => setGuestDetails({ ...guestDetails, lastName: e.target.value })}
                                                        className="w-full px-3 py-2 border border-brand-burgundy/15 rounded-md focus:outline-none focus:ring-1 focus:ring-brand-burgundy/30 text-sm"
                                                    />
                                                </div>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <input
                                                        type="email"
                                                        placeholder="Email"
                                                        value={guestDetails.email}
                                                        onChange={e => setGuestDetails({ ...guestDetails, email: e.target.value })}
                                                        className="w-full px-3 py-2 border border-brand-burgundy/15 rounded-md focus:outline-none focus:ring-1 focus:ring-brand-burgundy/30 text-sm"
                                                    />
                                                    <input
                                                        type="tel"
                                                        placeholder="Phone"
                                                        value={guestDetails.phone}
                                                        onChange={e => setGuestDetails({ ...guestDetails, phone: e.target.value })}
                                                        className="w-full px-3 py-2 border border-brand-burgundy/15 rounded-md focus:outline-none focus:ring-1 focus:ring-brand-burgundy/30 text-sm"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Delivery Method */}
                                    <div>
                                        <label className="block text-sm font-semibold text-brand-burgundy/80 mb-2">Delivery Method</label>
                                        <div className="grid grid-cols-2 gap-3">
                                            <button
                                                onClick={() => setDeliveryMethod('pickup')}
                                                className={`p-3 rounded-lg border transition-all flex items-center space-x-3 ${deliveryMethod === 'pickup'
                                                    ? 'border-brand-burgundy bg-brand-burgundy/5 ring-1 ring-brand-burgundy'
                                                    : 'border-brand-burgundy/10 hover:border-brand-burgundy/15'
                                                    }`}
                                            >
                                                <i className={`ri-store-2-line text-xl ${deliveryMethod === 'pickup' ? 'text-brand-burgundy' : 'text-brand-burgundy/35'}`}></i>
                                                <div className="text-left">
                                                    <p className={`text-sm font-semibold ${deliveryMethod === 'pickup' ? 'text-brand-burgundy' : 'text-brand-burgundy/80'}`}>Store Pickup</p>
                                                    <p className="text-xs text-brand-burgundy/45">Customer picks up</p>
                                                </div>
                                            </button>
                                            <button
                                                onClick={() => setDeliveryMethod('doorstep')}
                                                className={`p-3 rounded-lg border transition-all flex items-center space-x-3 ${deliveryMethod === 'doorstep'
                                                    ? 'border-brand-burgundy bg-brand-burgundy/5 ring-1 ring-brand-burgundy'
                                                    : 'border-brand-burgundy/10 hover:border-brand-burgundy/15'
                                                    }`}
                                            >
                                                <i className={`ri-truck-line text-xl ${deliveryMethod === 'doorstep' ? 'text-brand-burgundy' : 'text-brand-burgundy/35'}`}></i>
                                                <div className="text-left">
                                                    <p className={`text-sm font-semibold ${deliveryMethod === 'doorstep' ? 'text-brand-burgundy' : 'text-brand-burgundy/80'}`}>Doorstep Delivery</p>
                                                    <p className="text-xs text-brand-burgundy/45">Deliver to address</p>
                                                </div>
                                            </button>
                                        </div>

                                        {/* Delivery Address (shown for doorstep delivery) */}
                                        {deliveryMethod === 'doorstep' && (
                                            <div className="mt-3 bg-brand-burgundy/5 p-4 rounded-lg border border-brand-burgundy/15 space-y-3">
                                                <h4 className="text-sm font-bold text-brand-burgundy flex items-center">
                                                    <i className="ri-map-pin-line mr-2 text-brand-burgundy"></i>
                                                    Delivery Address
                                                </h4>
                                                <input
                                                    type="text"
                                                    placeholder="Street name, landmark, or nearby place *"
                                                    value={guestDetails.address}
                                                    onChange={e => setGuestDetails({ ...guestDetails, address: e.target.value })}
                                                    className="w-full px-3 py-2 border border-brand-burgundy/15 rounded-md focus:outline-none focus:ring-1 focus:ring-brand-burgundy/30 text-sm"
                                                />
                                                <div className="grid grid-cols-2 gap-3">
                                                    <input
                                                        type="text"
                                                        placeholder="City / Town *"
                                                        value={guestDetails.city}
                                                        onChange={e => setGuestDetails({ ...guestDetails, city: e.target.value })}
                                                        className="w-full px-3 py-2 border border-brand-burgundy/15 rounded-md focus:outline-none focus:ring-1 focus:ring-brand-burgundy/30 text-sm"
                                                    />
                                                    <select
                                                        value={guestDetails.region}
                                                        onChange={e => setGuestDetails({ ...guestDetails, region: e.target.value })}
                                                        className="w-full px-3 py-2 border border-brand-burgundy/15 rounded-md focus:outline-none focus:ring-1 focus:ring-brand-burgundy/30 text-sm"
                                                    >
                                                        <option value="">Select Region *</option>
                                                        {ghanaRegions.map(r => (
                                                            <option key={r} value={r}>{r}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Payment Method */}
                                    <div>
                                        <label className="block text-sm font-semibold text-brand-burgundy/80 mb-2">Payment Method</label>
                                        <div className="grid grid-cols-3 gap-3">
                                            {[
                                                { key: 'cash', label: 'Cash', icon: 'ri-money-cny-circle-line' },
                                                { key: 'card', label: 'Card', icon: 'ri-bank-card-line' },
                                                { key: 'momo', label: 'MoMo', icon: 'ri-smartphone-line' }
                                            ].map(method => (
                                                <button
                                                    key={method.key}
                                                    onClick={() => setPaymentMethod(method.key)}
                                                    className={`py-3 rounded-lg font-medium border transition-all flex flex-col items-center space-y-1 ${paymentMethod === method.key
                                                        ? 'border-brand-burgundy bg-brand-burgundy/5 text-brand-burgundy ring-1 ring-brand-burgundy'
                                                        : 'border-brand-burgundy/10 hover:border-brand-burgundy/15 text-brand-burgundy/60'
                                                        }`}
                                                >
                                                    <i className={`${method.icon} text-xl`}></i>
                                                    <span className="text-sm">{method.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Cash Tendered */}
                                    {paymentMethod === 'cash' && (
                                        <div>
                                            <label className="block text-sm font-semibold text-brand-burgundy/80 mb-2">Amount Tendered</label>
                                            <div className="relative">
                                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-burgundy/45 font-bold">GH₵</span>
                                                <input
                                                    type="number"
                                                    value={amountTendered}
                                                    onChange={(e) => setAmountTendered(e.target.value)}
                                                    className="w-full pl-12 pr-4 py-3 border border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 outline-none font-bold text-lg"
                                                    placeholder="0.00"
                                                    autoFocus
                                                />
                                            </div>
                                            {changeDue > 0 && (
                                                <p className="text-right text-brand-burgundy font-bold mt-2">Change: GH₵{changeDue.toFixed(2)}</p>
                                            )}
                                            {changeDue < 0 && amountTendered && (
                                                <p className="text-right text-brand-burgundy/60 font-medium mt-2">Insufficient amount</p>
                                            )}
                                            {/* Quick amount buttons */}
                                            <div className="flex flex-wrap gap-2 mt-3">
                                                {[grandTotal, Math.ceil(grandTotal / 10) * 10, Math.ceil(grandTotal / 50) * 50, Math.ceil(grandTotal / 100) * 100].filter((v, i, a) => a.indexOf(v) === i).map(amount => (
                                                    <button
                                                        key={amount}
                                                        onClick={() => setAmountTendered(amount.toString())}
                                                        className="px-3 py-1.5 bg-brand-burgundy/5 hover:bg-brand-burgundy/10 rounded-lg text-sm font-medium text-brand-burgundy/80 transition-colors"
                                                    >
                                                        GH₵{amount.toFixed(2)}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* MoMo info — manual details, no gateway */}
                                    {paymentMethod === 'momo' && (
                                        <div className="bg-brand-gold/10 border border-brand-gold/25 rounded-lg p-3 space-y-3">
                                            <div className="flex items-start space-x-2">
                                                <i className="ri-smartphone-line text-brand-gold mt-0.5"></i>
                                                <div className="text-sm text-brand-burgundy">
                                                    <p className="font-semibold">Manual Mobile Money</p>
                                                    <p className="mt-1">
                                                        Creates the order and shows your MoMo number, name, and a shareable payment link for the customer.
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="bg-brand-ivory/80 rounded-lg p-3 text-sm space-y-1.5 border border-brand-gold/20">
                                                <p className="text-brand-burgundy/80">
                                                    <span className="text-brand-burgundy/45 text-xs uppercase tracking-wide mr-2">Number</span>
                                                    {momoDetails.momo_number_display}
                                                </p>
                                                <p className="text-brand-burgundy/80">
                                                    <span className="text-brand-burgundy/45 text-xs uppercase tracking-wide mr-2">Name</span>
                                                    {momoDetails.momo_account_name}
                                                </p>
                                                <p className="text-brand-burgundy/80">
                                                    <span className="text-brand-burgundy/45 text-xs uppercase tracking-wide mr-2">Network</span>
                                                    {momoDetails.momo_network}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Card info */}
                                    {paymentMethod === 'card' && (
                                        <div className="bg-brand-burgundy/5 border border-brand-burgundy/15 rounded-lg p-3">
                                            <div className="flex items-start space-x-2">
                                                <i className="ri-bank-card-line text-brand-burgundy mt-0.5"></i>
                                                <div className="text-sm text-brand-burgundy">
                                                    <p className="font-semibold">Card Payment</p>
                                                    <p className="mt-1">Process the card payment on your POS terminal, then tap &quot;Complete Payment&quot; to confirm.</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="p-6 border-t border-brand-burgundy/10 bg-brand-cream shrink-0">
                                    <button
                                        onClick={handleCheckout}
                                        disabled={processing}
                                        className="w-full py-4 bg-brand-burgundy text-brand-cream rounded-xl font-bold text-lg shadow-lg hover:bg-brand-burgundy/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2"
                                    >
                                        {processing ? (
                                            <>
                                                <i className="ri-loader-4-line animate-spin"></i>
                                                <span>Processing...</span>
                                            </>
                                        ) : paymentMethod === 'momo' ? (
                                            <>
                                                <i className="ri-smartphone-line"></i>
                                                <span>Create MoMo Order</span>
                                            </>
                                        ) : (
                                            <>
                                                <i className="ri-secure-payment-line"></i>
                                                <span>Complete Payment</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
