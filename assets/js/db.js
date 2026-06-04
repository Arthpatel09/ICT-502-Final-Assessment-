/* =====================================================
   ShopNest — Data Layer (localStorage "database")
   ICT502 Assessment 3
   ===================================================== */

const DB = (function () {
    'use strict';

    // ----- Storage keys -----
    const K = {
        users:      'shopnest_users',
        categories: 'shopnest_categories',
        products:   'shopnest_products',
        orders:     'shopnest_orders',
        cart:       'shopnest_cart',
        session:    'shopnest_session',
        seeded:     'shopnest_seeded_v1'
    };

    // ----- Seed data (loaded once) -----
    const SEED_CATEGORIES = [
        { id: 1, name: 'Electronics',       slug: 'electronics',     description: 'Phones, laptops, accessories and gadgets', icon: '💻' },
        { id: 2, name: 'Fashion',           slug: 'fashion',         description: 'Clothing, footwear and accessories',       icon: '👗' },
        { id: 3, name: 'Home & Living',     slug: 'home-living',     description: 'Furniture, decor and household essentials',icon: '🛋️' },
        { id: 4, name: 'Books',             slug: 'books',           description: 'Fiction, non-fiction and educational',     icon: '📚' },
        { id: 5, name: 'Sports & Outdoors', slug: 'sports-outdoors', description: 'Sports gear and outdoor equipment',        icon: '⚽' }
    ];

    const SEED_PRODUCTS = [
        { id:1,  category_id:1, name:'Wireless Bluetooth Headphones', description:'Premium over-ear headphones with active noise cancellation and 30-hour battery life.', price:149.99, stock:25, image_url:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600' },
        { id:2,  category_id:1, name:'Smart Watch Series X',          description:'Fitness tracking smart watch with heart rate monitor and GPS.', price:249.00, stock:18, image_url:'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600' },
        { id:3,  category_id:1, name:'4K Webcam Pro',                 description:'Ultra HD webcam with autofocus, ideal for streaming and meetings.', price:89.50, stock:40, image_url:'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=600' },
        { id:4,  category_id:2, name:'Classic Denim Jacket',          description:'Unisex denim jacket made from organic cotton.', price:79.99,  stock:32, image_url:'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600' },
        { id:5,  category_id:2, name:'Running Sneakers Air-Flex',     description:'Lightweight running shoes with breathable mesh.', price:119.00, stock:22, image_url:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600' },
        { id:6,  category_id:3, name:'Scandinavian Floor Lamp',       description:'Minimalist wooden floor lamp with warm LED light.', price:159.00, stock:12, image_url:'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=600' },
        { id:7,  category_id:3, name:'Ceramic Plant Pot Set',         description:'Set of 3 handcrafted ceramic pots for indoor plants.', price:45.00, stock:50, image_url:'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600' },
        { id:8,  category_id:4, name:'The Pragmatic Programmer',      description:'Classic software craftsmanship book by Hunt & Thomas.', price:39.95, stock:60, image_url:'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600' },
        { id:9,  category_id:4, name:'Clean Code Handbook',           description:'A handbook of agile software craftsmanship by Robert C. Martin.', price:42.50, stock:45, image_url:'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600' },
        { id:10, category_id:5, name:'Yoga Mat Pro 6mm',              description:'Non-slip eco-friendly yoga mat with carry strap.', price:34.99, stock:70, image_url:'https://images.unsplash.com/photo-1591291621164-2c6367723315?w=600' },
        { id:11, category_id:5, name:'Adjustable Dumbbell 20kg',      description:'Space-saving dumbbell set adjustable from 2.5 to 20 kg.', price:199.00, stock:10, image_url:'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600' },
        { id:12, category_id:1, name:'Mechanical Gaming Keyboard',    description:'RGB backlit mechanical keyboard with blue switches.', price:109.00, stock:28, image_url:'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=600' }
    ];

    // ----- low-level get/set -----
    function get(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch (e) { return fallback; }
    }
    function set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    // ----- SHA-256 password hashing (Web Crypto API) -----
    async function hashPassword(password, salt) {
        if (!salt) salt = generateSalt();
        const encoder = new TextEncoder();
        const data = encoder.encode(salt + ':' + password);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return salt + '$' + hashHex;
    }
    async function verifyPassword(password, stored) {
        if (!stored || !stored.includes('$')) return false;
        const salt = stored.split('$')[0];
        const computed = await hashPassword(password, salt);
        return computed === stored;
    }
    function generateSalt() {
        const arr = new Uint8Array(16);
        crypto.getRandomValues(arr);
        return Array.from(arr).map(b => b.toString(16).padStart(2,'0')).join('');
    }

    // ----- Seed initial data -----
    async function seedIfEmpty() {
        if (get(K.seeded, false)) return;

        set(K.categories, SEED_CATEGORIES);
        set(K.products, SEED_PRODUCTS);

        // Default admin: admin@shopnest.local / Admin@1234
        // Default customer: jane@example.com / Customer@1234
        const adminHash = await hashPassword('Admin@1234');
        const customerHash = await hashPassword('Customer@1234');

        const users = [
            {
                id: 1,
                full_name: 'Site Administrator',
                email: 'admin@shopnest.local',
                password_hash: adminHash,
                role: 'admin',
                phone: '+61 2 9000 0000',
                address: 'Sydney HQ, NSW',
                created_at: new Date().toISOString()
            },
            {
                id: 2,
                full_name: 'Jane Customer',
                email: 'jane@example.com',
                password_hash: customerHash,
                role: 'customer',
                phone: '+61 4 1234 5678',
                address: '12 Pitt Street, Sydney NSW 2000',
                created_at: new Date().toISOString()
            }
        ];
        set(K.users, users);
        set(K.orders, []);
        set(K.seeded, true);
    }

    // ----- Helpers -----
    function nextId(arr) {
        return arr.length === 0 ? 1 : Math.max(...arr.map(x => x.id)) + 1;
    }
    function generateOrderRef() {
        const arr = new Uint8Array(4);
        crypto.getRandomValues(arr);
        return 'SN-' + Array.from(arr).map(b => b.toString(16).padStart(2,'0')).join('').toUpperCase();
    }

    // ----- Public API -----
    return {
        // init
        init: seedIfEmpty,

        // password helpers (exposed for register / login)
        hashPassword,
        verifyPassword,

        // categories
        getCategories: () => get(K.categories, []),
        getCategoryBySlug: (slug) => get(K.categories, []).find(c => c.slug === slug),
        getCategoryById: (id) => get(K.categories, []).find(c => c.id === +id),

        // products
        getProducts: () => get(K.products, []),
        getActiveProducts: () => get(K.products, []).filter(p => p.is_active !== false),
        getProduct: (id) => get(K.products, []).find(p => p.id === +id),
        addProduct: (p) => {
            const list = get(K.products, []);
            p.id = nextId(list);
            p.created_at = new Date().toISOString();
            p.is_active = true;
            list.push(p);
            set(K.products, list);
            return p;
        },
        updateProduct: (id, patch) => {
            const list = get(K.products, []);
            const i = list.findIndex(x => x.id === +id);
            if (i === -1) return null;
            list[i] = { ...list[i], ...patch };
            set(K.products, list);
            return list[i];
        },
        deleteProduct: (id) => {
            const list = get(K.products, []);
            const i = list.findIndex(x => x.id === +id);
            if (i === -1) return false;
            list[i].is_active = false;
            set(K.products, list);
            return true;
        },

        // users
        getUsers: () => get(K.users, []),
        getUserByEmail: (email) => get(K.users, []).find(u => u.email === email),
        getUserById: (id) => get(K.users, []).find(u => u.id === +id),
        addUser: async (data) => {
            const list = get(K.users, []);
            if (list.find(u => u.email === data.email)) {
                throw new Error('An account with that email already exists.');
            }
            const user = {
                id: nextId(list),
                full_name: data.full_name,
                email: data.email,
                password_hash: await hashPassword(data.password),
                role: 'customer',
                phone: data.phone || null,
                address: data.address || null,
                created_at: new Date().toISOString()
            };
            list.push(user);
            set(K.users, list);
            return user;
        },

        // session
        getSession: () => get(K.session, null),
        setSession: (userId) => {
            const u = DB.getUserById(userId);
            if (!u) return null;
            // Don't store password hash in session
            const safe = { id: u.id, full_name: u.full_name, email: u.email, role: u.role };
            set(K.session, safe);
            return safe;
        },
        clearSession: () => localStorage.removeItem(K.session),

        // cart
        getCart: () => get(K.cart, []),
        setCart: (cart) => set(K.cart, cart),
        addToCart: (productId, quantity) => {
            const cart = get(K.cart, []);
            const p = DB.getProduct(productId);
            if (!p) throw new Error('Product not found.');
            if (quantity > p.stock) throw new Error('Not enough stock available.');
            const existing = cart.find(item => item.id === p.id);
            if (existing) {
                if (existing.quantity + quantity > p.stock) throw new Error('Not enough stock available.');
                existing.quantity += quantity;
            } else {
                cart.push({
                    id: p.id, name: p.name, price: p.price,
                    image: p.image_url, quantity: quantity
                });
            }
            set(K.cart, cart);
            return cart;
        },
        updateCartItem: (productId, quantity) => {
            const cart = get(K.cart, []);
            const item = cart.find(x => x.id === +productId);
            if (item) {
                item.quantity = Math.max(1, +quantity);
                set(K.cart, cart);
            }
            return cart;
        },
        removeFromCart: (productId) => {
            const cart = get(K.cart, []).filter(x => x.id !== +productId);
            set(K.cart, cart);
            return cart;
        },
        clearCart: () => set(K.cart, []),
        cartCount: () => get(K.cart, []).reduce((n, item) => n + item.quantity, 0),
        cartTotal: () => get(K.cart, []).reduce((s, item) => s + item.price * item.quantity, 0),

        // orders
        getOrders: () => get(K.orders, []),
        getOrdersByUser: (userId) => get(K.orders, []).filter(o => o.user_id === +userId),
        getOrder: (id) => get(K.orders, []).find(o => o.id === +id),
        createOrder: (data) => {
            const cart = get(K.cart, []);
            if (cart.length === 0) throw new Error('Cart is empty.');

            // Validate stock for every item first (transaction-like)
            const products = get(K.products, []);
            for (const item of cart) {
                const p = products.find(x => x.id === item.id);
                if (!p || p.stock < item.quantity) {
                    throw new Error('Not enough stock for "' + item.name + '".');
                }
            }
            // Decrement stock
            for (const item of cart) {
                const p = products.find(x => x.id === item.id);
                p.stock -= item.quantity;
            }
            set(K.products, products);

            // Create order
            const orders = get(K.orders, []);
            const order = {
                id: nextId(orders),
                user_id: data.user_id,
                order_reference: generateOrderRef(),
                items: cart.map(i => ({ ...i })),
                total_amount: DB.cartTotal(),
                shipping_address: data.shipping_address,
                payment_method: data.payment_method,
                status: 'confirmed',
                created_at: new Date().toISOString()
            };
            orders.push(order);
            set(K.orders, orders);
            DB.clearCart();
            return order;
        },
        updateOrderStatus: (id, status) => {
            const orders = get(K.orders, []);
            const o = orders.find(x => x.id === +id);
            if (o) {
                o.status = status;
                set(K.orders, orders);
            }
            return o;
        },

        // reset (for testing)
        resetAll: () => {
            Object.values(K).forEach(k => localStorage.removeItem(k));
        }
    };
})();
