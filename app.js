let slideIndex = 1;
showSlides(slideIndex);

function plusSlides(n) {
    showSlides(slideIndex += n);
}

function showSlides(n) {
    let i;
    let slides = document.getElementsByClassName("mySlides");

    if (n > slides.length) { 
        slideIndex = 1; 
    }
    if (n < 1) { 
        slideIndex = slides.length; 
    }

    for (i = 0; i < slides.length; i++) {
        slides[i].style.display = "none";
    }

    slides[slideIndex - 1].style.display = "block";
}

document.addEventListener('DOMContentLoaded', () => {
    const productList = document.getElementById('product-list');
    let cart = [];

    fetch('products.json')
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            const productsData = data;
            renderProducts(productsData);

            productList.addEventListener('click', (event) => {
                if (event.target.classList.contains('add-to-cart')) {
                    const productId = parseInt(event.target.dataset.id);
                    
                    const productToAdd = productsData.products.find(p => p.id === productId);
                    const existingItem = cart.find(item => item.id === productId);
                    
                    if (existingItem) {
                        existingItem.quantity += 1;
                    } else {
                        cart.push({...productToAdd, quantity: 1 });
                    }
                    
                    updateCartCount();
                    alert(`${productToAdd.name} has been added to your cart!`);
                }
            });
        })
        .catch(error => console.error('Error fetching product data:', error));

    function renderProducts(productsData) {
        productsData.products.forEach(product => {
            const productItem = document.createElement('div');
            productItem.className = 'product-item';
            productItem.innerHTML = `
                <img src="${product.image}" alt="${product.name}">
                <h3>${product.name}</h3>
                <p class="price">RM${product.price}</p>
                <p class="colors">Colors: ${product.colors.join(', ')}</p>
                <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
            `;
            productList.appendChild(productItem);
        });
    }

    function updateCartCount() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        document.getElementById('cart-count').textContent = totalItems;
    }

    const cartModal = document.getElementById('cart-modal');
    const cartIcon = document.getElementById('cart-icon');
    const closeButton = document.querySelector('.close-button');
    const cartContent = document.getElementById('cart-content');

    cartIcon.addEventListener('click', () => {
        renderCart();
        cartModal.style.display = 'block';
    });

    closeButton.addEventListener('click', () => {
        cartModal.style.display = 'none';
    });

    window.addEventListener('click', (event) => {
        if (event.target == cartModal) {
            cartModal.style.display = 'none';
        }
    });

    function removeItem(productId) {
        cart = cart.filter(item => item.id !== productId);
        updateCartCount();
        renderCart();
    }

    function checkout() {
        alert("Thank you for your purchase! Your order has been placed.");
        cart = [];
        updateCartCount();
        cartModal.style.display = 'none';
    }

    function renderCart() {
        if (cart.length === 0) {
            cartContent.innerHTML = `<p style="text-align: center;">Cart is empty.</p>`;
        } else {
            const cartItemsHtml = cart.map(item => `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" style="width:50px;">
                    <span>${item.name} (x${item.quantity}) - RM${item.price * item.quantity}</span>
                    <button class="remove-item" data-id="${item.id}">Remove</button>
                </div>
            `).join('');
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            
            cartContent.innerHTML = `
                <h2>Shopping Cart</h2>
                ${cartItemsHtml}
                <h3>Total: RM${total}</h3>
                <button id="checkout-button">Checkout</button>
            `;
        }
    }

    cartContent.addEventListener('click', (event) => {
        if (event.target.classList.contains('remove-item')) {
            const productId = parseInt(event.target.dataset.id);
            removeItem(productId);
        }
        if (event.target.id === 'checkout-button') {
            checkout();
        }
    });
});