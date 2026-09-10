// --- إدارة سلة التسوق المستقلة (متوافقة مع Spring Boot API و LocalStorage) ---
class CartManager {
    static async getCart() {
        let clientId = localStorage.getItem('viva_user_id') || 'guest';
        try {
            let response = await fetch(`/api/cart/${clientId}`);
            if (response.ok) {
                let cartData = await response.json();
                if (Array.isArray(cartData)) {
                    localStorage.setItem('viva_cart', JSON.stringify(cartData));
                    return cartData;
                }
            }
        } catch (error) {
            console.error("الخادم غير متصل، يتم الاعتماد على البيانات المحلية:", error);
        }
        return JSON.parse(localStorage.getItem('viva_cart')) || [];
    }

    static async addItem(productId, name, price, size = "Standard", imageUrl = "") {
        let clientId = localStorage.getItem('viva_user_id') || 'guest';

        let cartItem = {
            clientId: clientId,
            productId: String(productId),
            name: `${name} (${size})`,
            price: price,
            imageUrl: imageUrl,
            quantity: 1
        };

        try {
            let response = await fetch('/api/cart/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(cartItem)
            });

            if (response.ok) {
                await updateCartCount();
                alert(`Adăugat în coș: ${name} (Mărime: ${size})`);
            } else {
                throw new Error("فشل الخادم في حفظ العنصر");
            }
        } catch (error) {
            console.error("مشكلة في الاتصال، تم الحفظ محلياً:", error);
            let localCart = JSON.parse(localStorage.getItem('viva_cart')) || [];
            localCart.push(cartItem);
            localStorage.setItem('viva_cart', JSON.stringify(localCart));
            updateCartCount();
            alert(`Adăugat local: ${name} (Mărime: ${size})`);
        }
    }

    static async removeItem(cartItemId) {
        try {
            let response = await fetch(`/api/cart/${cartItemId}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                await updateCartCount();
            }
        } catch (error) {
            console.error("خطأ أثناء الحذف من قاعدة البيانات:", error);
            let localCart = JSON.parse(localStorage.getItem('viva_cart')) || [];
            localCart = localCart.filter(item => item.id !== cartItemId && item.productId !== String(cartItemId));
            localStorage.setItem('viva_cart', JSON.stringify(localCart));
            updateCartCount();
        }
    }
}

// --- تحديث عدد العناصر في الواجهة ---
async function updateCartCount() {
    let cart = await CartManager.getCart();

    const cartCountEl = document.getElementById('cartCount');
    if (cartCountEl) {
        cartCountEl.innerText = cart.length;
    }

    let cartCountElement = document.querySelector('.cart-link, #cart-count, [data-cart-count]');
    if (cartCountElement) {
        cartCountElement.textContent = `🛒 Coș (${cart.length})`;
    }
}

document.addEventListener("DOMContentLoaded", function() {
    updateCartCount();
});