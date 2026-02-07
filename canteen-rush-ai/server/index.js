const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// --- DATA STORE (In-Memory) ---

let vendors = [
    { id: 1, name: "Spicy Bites", cuisine: "Indian", load: 0, image: "https://images.unsplash.com/photo-1585937421612-70a0f261c0bd?auto=format&fit=crop&q=80&w=400" },
    { id: 2, name: "Burger Point", cuisine: "American", load: 0, image: "https://images.unsplash.com/photo-1512152272829-e3139592d56f?auto=format&fit=crop&q=80&w=400" },
    { id: 3, name: "Healthy Greens", cuisine: "Salads", load: 0, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=400" },
    { id: 4, name: "Noodle House", cuisine: "Asian", load: 0, image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&q=80&w=400" },
    { id: 5, name: "Pizza Hut", cuisine: "Italian", load: 0, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=400" },
    { id: 6, name: "Sweet Treats", cuisine: "Desserts", load: 0, image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&q=80&w=400" }
];

const menu = {
    1: [
        { id: 101, name: "Chicken Biryani", price: 120, prepTime: 5, category: "Main" },
        { id: 102, name: "Samosa (2pcs)", price: 40, prepTime: 1, category: "Snacks" },
        { id: 103, name: "Masala Dosa", price: 80, prepTime: 4, category: "Main" },
        { id: 104, name: "Paneer Tikka", price: 150, prepTime: 6, category: "Snacks" },
        { id: 105, name: "Butter Chicken", price: 180, prepTime: 8, category: "Main" }
    ],
    2: [
        { id: 201, name: "Veg Burger", price: 80, prepTime: 3, category: "Main" },
        { id: 202, name: "Cheeseburger", price: 110, prepTime: 4, category: "Main" },
        { id: 203, name: "Fries", price: 50, prepTime: 2, category: "Sides" },
        { id: 204, name: "Bacon Burger", price: 130, prepTime: 5, category: "Main" },
        { id: 205, name: "Onion Rings", price: 60, prepTime: 3, category: "Sides" }
    ],
    3: [
        { id: 301, name: "Caesar Salad", price: 140, prepTime: 4, category: "Salad" },
        { id: 302, name: "Fruit Bowl", price: 90, prepTime: 2, category: "Dessert" },
        { id: 303, name: "Greek Salad", price: 150, prepTime: 4, category: "Salad" },
        { id: 304, name: "Quinoa Bowl", price: 170, prepTime: 6, category: "Main" }
    ],
    4: [
        { id: 401, name: "Hakka Noodles", price: 100, prepTime: 5, category: "Main" },
        { id: 402, name: "Manchurian", price: 90, prepTime: 4, category: "Snacks" },
        { id: 403, name: "Spring Rolls", price: 60, prepTime: 3, category: "Snacks" },
        { id: 404, name: "Fried Rice", price: 110, prepTime: 5, category: "Main" }
    ],
    5: [
        { id: 501, name: "Margherita Pizza", price: 200, prepTime: 8, category: "Main" },
        { id: 502, name: "Pepperoni Pizza", price: 250, prepTime: 10, category: "Main" },
        { id: 503, name: "Garlic Bread", price: 70, prepTime: 4, category: "Sides" },
        { id: 504, name: "Pasta Carbonara", price: 180, prepTime: 8, category: "Main" }
    ],
    6: [
        { id: 601, name: "Chocolate Cake", price: 120, prepTime: 3, category: "Dessert" },
        { id: 602, name: "Ice Cream Scoop", price: 50, prepTime: 1, category: "Dessert" },
        { id: 603, name: "Brownie", price: 90, prepTime: 2, category: "Dessert" },
        { id: 604, name: "Waffle", price: 150, prepTime: 6, category: "Dessert" }
    ]
};

let vendorQueues = {
    1: Date.now(), 2: Date.now(), 3: Date.now(), 4: Date.now(), 5: Date.now(), 6: Date.now()
};

let orders = [];

// --- HELPER FUNCTIONS ---

function getRushFactor() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const currentTimeMinutes = hours * 60 + minutes;

    // Simulate break times (12:30-13:30 and 16:00-16:45)
    if ((currentTimeMinutes >= 750 && currentTimeMinutes <= 810) ||
        (currentTimeMinutes >= 960 && currentTimeMinutes <= 1005)) {
        return 1.4; // 40% increase in prep time during rush
    }
    return 1.0;
}

function calculateOrderTotalPrep(items, vendorId) {
    let totalTime = 0;
    const vendorMenu = menu[vendorId];
    items.forEach(item => {
        const menuItem = vendorMenu.find(m => m.id === item.id);
        if (menuItem) {
            // First item full time, others take 60%
            totalTime += menuItem.prepTime + (menuItem.prepTime * 0.6 * (item.quantity - 1));
        }
    });

    // Apply Rush Factor
    totalTime = totalTime * getRushFactor();

    return Math.ceil(totalTime);
}

function updateVendorLoad(vendorId) {
    const now = Date.now();
    const queueEnd = vendorQueues[vendorId];
    const loadMs = Math.max(0, queueEnd - now);
    const loadMin = Math.ceil(loadMs / 60000);

    // Traffic factor is orders ahead
    const ordersAhead = orders.filter(o => o.vendorId === vendorId && ['pending', 'preparing'].includes(o.status)).length;
    const trafficFactor = ordersAhead * 1.5;

    const vIndex = vendors.findIndex(v => v.id == vendorId);
    if (vIndex !== -1) {
        vendors[vIndex].load = Math.ceil(loadMin + trafficFactor);
    }
}

// --- API ROUTES ---

app.get('/api/vendors', (req, res) => {
    vendors.forEach(v => updateVendorLoad(v.id));
    res.json(vendors);
});

app.get('/api/menu/:vendorId', (req, res) => {
    const vid = parseInt(req.params.vendorId);
    res.json(menu[vid] || []);
});

app.post('/api/order', (req, res) => {
    const { vendorId: vIdRaw, studentName, items } = req.body;
    if (!items || items.length === 0) return res.status(400).json({ error: "No items" });

    const vendorId = parseInt(vIdRaw);
    if (isNaN(vendorId)) return res.status(400).json({ error: "Invalid vendor ID" });
    console.log(`Order placement for vendor ${vendorId} by ${studentName}`);

    const rushFactor = getRushFactor();
    const basePrepMinutes = calculateOrderTotalPrep(items, vendorId);
    const now = Date.now();

    // AI PREDICTION ENGINE
    // 1. Check current queue
    const currentQueueEnd = Math.max(now, vendorQueues[vendorId]);
    const ordersAhead = orders.filter(o => o.vendorId === vendorId && ['pending', 'preparing'].includes(o.status)).length;

    // 2. Deterministic ready time = Current Queue End + Prep Time
    const orderStartTime = currentQueueEnd;
    const orderReadyTime = orderStartTime + (basePrepMinutes * 60 * 1000);

    // 3. Update global queue tracker for this vendor
    vendorQueues[vendorId] = orderReadyTime;

    const vendor = vendors.find(v => v.id === vendorId);
    const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const newOrder = {
        id: `ORD-${Math.floor(Math.random() * 10000)}`,
        vendorId,
        vendorName: vendor ? vendor.name : "Unknown",
        studentName,
        items,
        status: 'pending',
        createdAt: now,
        estimatedReadyTime: orderReadyTime,
        token: Math.floor(100 + Math.random() * 900),
        total: totalAmount,
        predictionMeta: {
            rushFactor: rushFactor > 1 ? "HIGH_RUSH" : "NORMAL",
            ordersAhead,
            basePrepMinutes
        }
    };

    orders.push(newOrder);
    updateVendorLoad(vendorId);

    const roomName = `vendor-${String(vendorId)}`;
    console.log(`Broadcasting new order to ${roomName}`);
    io.to(roomName).emit('new_order', newOrder);
    io.emit('load_update', { vendorId, load: vendors.find(v => v.id == vendorId).load });

    res.json(newOrder);
});

app.get('/api/orders/vendor/:vendorId', (req, res) => {
    const vid = req.params.vendorId;
    const vendorOrders = orders.filter(o => o.vendorId == vid && o.status !== 'collected');
    res.json(vendorOrders);
});

app.get('/api/orders/student/:studentName', (req, res) => {
    const myOrders = orders.filter(o => o.studentName === req.params.studentName && o.status !== 'collected');
    res.json(myOrders);
});

// --- SOCKET.IO ---

app.get('/api/orders/vendor/:vendorId/stats', (req, res) => {
    const vid = req.params.vendorId;
    const vendorOrders = orders.filter(o => o.vendorId == vid);
    const earnings = vendorOrders.filter(o => o.status === 'collected').reduce((sum, o) => sum + (o.total || 0), 0);
    res.json({
        totalOrders: vendorOrders.length,
        earnings,
        collectedCount: vendorOrders.filter(o => o.status === 'collected').length,
        activeCount: vendorOrders.filter(o => ['pending', 'preparing', 'ready'].includes(o.status)).length
    });
});

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);
    socket.on('join_vendor', (vendorId) => {
        const roomName = `vendor-${String(vendorId)}`;
        socket.join(roomName);
        console.log(`Socket ${socket.id} joined ${roomName}`);
    });
    socket.on('join_student', (studentName) => {
        socket.join(`student-${studentName}`);
        console.log(`Socket joined student-${studentName}`);
    });
    socket.on('update_status', ({ orderId, status }) => {
        const orderIndex = orders.findIndex(o => o.id === orderId);
        if (orderIndex !== -1) {
            orders[orderIndex].status = status;
            const order = orders[orderIndex];
            // Broadcast order update to all clients
            io.emit('order_update', { orderId, status, vendorId: order.vendorId });
            // Specifically notify student room
            io.to(`student-${order.studentName}`).emit('order_status_msg', { id: order.id, status });
        }
    });
    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`SERVER RUNNING ON PORT ${PORT}`);
});
