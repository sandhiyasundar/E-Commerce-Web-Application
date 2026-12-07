
let cart = [];
let products = [];

async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        products = await response.json();

        const container = document.getElementById('productList');
        container.innerHTML = '';

        products.forEach(product => {
            container.innerHTML += `
                <div class="product">
                    <img src="${product.image}" alt="${product.name}">
                    <h3>${product.name}</h3>
                    <p>${product.description}</p>
                    <h3>₹${product.price}</h3>
                    <button onclick="addToCart(${product.id})">
                        Add to Cart
                    </button>
                </div>
            `;
        });
    } catch (error) {
        console.log('Unable to load products');
    }
}

function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({...product, quantity: 1});
    }

    displayCart();
}

function displayCart() {
    const container = document.getElementById('cartItems');
    let total = 0;

    container.innerHTML = '';

    cart.forEach(item => {
        total += item.price * item.quantity;

        container.innerHTML += `
            <p>
                ${item.name} - ₹${item.price} × ${item.quantity}
                <button onclick="removeItem(${item.id})">Remove</button>
            </p>
        `;
    });

    document.getElementById('total').innerText = total;
    document.getElementById('cartCount').innerText =
        cart.reduce((sum, item) => sum + item.quantity, 0);
}

function removeItem(id) {
    cart = cart.filter(item => item.id !== id);
    displayCart();
}

async function checkout() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const userId = localStorage.getItem('userId');

    if (!userId) {
        alert('Please login before checkout!');
        return;
    }

    const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            user_id: Number(userId),
            items: cart.map(item => ({
                product_id: item.id,
                quantity: item.quantity
            }))
        })
    });

    const result = await response.json();

    if (response.ok) {
        alert('Order placed successfully!');
        cart = [];
        displayCart();
    } else {
        alert(result.message || 'Order failed');
    }
}

async function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const response = await fetch('/api/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email, password})
    });

    const result = await response.json();

    document.getElementById('loginMessage').innerText =
        result.message;

    if (response.ok) {
        localStorage.setItem('userId', result.user.id);
        document.getElementById('loginMessage').innerText =
            'Welcome ' + result.user.name + ' (' + result.user.role + ')';
    }
}

async function register() {
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;

    const response = await fetch('/api/register', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name, email, password})
    });

    const result = await response.json();

    document.getElementById('regMessage').innerText = result.message;
}

async function addProduct() {
    const name = document.getElementById('productName').value;
    const description = document.getElementById('productDescription').value;
    const price = document.getElementById('productPrice').value;
    const image = document.getElementById('productImage').value;

    const userId = localStorage.getItem('userId');

    const response = await fetch('/api/manage/products', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            name,
            description,
            price,
            image,
            user_id: Number(userId)
        })
    });

    const result = await response.json();

    alert(result.message);

    if (response.ok) {
        loadProducts();

        document.getElementById('productName').value = '';
        document.getElementById('productDescription').value = '';
        document.getElementById('productPrice').value = '';
        document.getElementById('productImage').value = '';
    }
}

async function loadMyOrders() {
    const userId = localStorage.getItem('userId');

    if (!userId) {
        alert('Please login first!');
        return;
    }

    try {
        const response = await fetch(`/api/orders/my/${userId}`);
        const orders = await response.json();

        const container = document.getElementById('orderHistory');
        container.innerHTML = '';

        if (!response.ok) {
            container.innerHTML = '<p>Unable to load orders!</p>';
            return;
        }

        if (!orders.length) {
            container.innerHTML = '<p>No orders found!</p>';
            return;
        }

        orders.forEach(order => {
            container.innerHTML += `
                <div class="product">
                    <h3>Order #${order.order_id}</h3>
                    <p>Product: ${order.product_name}</p>
                    <p>Quantity: ${order.quantity}</p>
                    <p>Price: ₹${order.price}</p>
                    <p>Total: ₹${order.total}</p>
                    <p>Date: ${order.order_date}</p>
                </div>
            `;
        });

    } catch (error) {
        console.log(error);
        alert('Unable to load orders!');
    }
}
async function loadAllOrders() {
     console.log("All Orders button clicked!");
    const userId = localStorage.getItem('userId');

    if (!userId) {
        alert('Please login first!');
        return;
    }

    try {
        const response = await fetch(`/api/orders/all?user_id=${userId}`);
        const orders = await response.json();

        const container = document.getElementById('adminOrders');
        container.innerHTML = '';

        if (!response.ok) {
            container.innerHTML = `<p>${orders.message}</p>`;
            return;
        }

        if (!orders.length) {
            container.innerHTML = '<p>No orders found!</p>';
            return;
        }

        orders.forEach(order => {
            container.innerHTML += `
                <div class="product">
                    <h3>Order #${order.order_id}</h3>
                    <p>User: ${order.name}</p>
                    <p>User ID: ${order.user_id}</p>
                    <p>Total: ₹${order.total}</p>
                    <p>Date: ${order.order_date}</p>
                </div>
            `;
        });

    } catch (error) {
        console.log(error);
        alert('Unable to load all orders!');
    }
}
loadProducts();


