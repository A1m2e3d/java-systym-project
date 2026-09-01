class CartManager {
    static addToCart(product) {
        let cart = JSON.parse(localStorage.getItem('viva_cart')) || [];
        cart.push(product);
        localStorage.setItem('viva_cart', JSON.stringify(cart));

        // تحديث العداد مباشرة إذا كانت الدالة موجودة
        if (typeof updateCartCount === 'function') {
            updateCartCount();
        }
        alert("تمت الإضافة إلى السلة بنجاح!");
    }
}