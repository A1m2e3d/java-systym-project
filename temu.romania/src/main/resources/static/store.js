let products = [
    { id: 1, name: "Ceas Elegant Bărbați", price: 150, category: "men", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&auto=format&fit=crop", colors: [{name: "Dark", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&auto=format&fit=crop"}, {name: "Silver", image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=300&auto=format&fit=crop"}], sizes: ["S", "M", "L", "XL"] },
    { id: 2, name: "Geantă Piele Femei", price: 220, category: "women", image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=300&auto=format&fit=crop", colors: [{name: "Brown", image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=300&auto=format&fit=crop"}, {name: "Black", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=300&auto=format&fit=crop"}], sizes: ["S", "M", "L"] },
    { id: 3, name: "Jachetă Copii iarnă", price: 110, category: "kids", image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=300&auto=format&fit=crop", colors: [{name: "Orange", image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=300&auto=format&fit=crop"}], sizes: ["2-3ani", "4-5ani", "6-7ani"] },
    { id: 4, name: "Ochelari de Soare", price: 80, category: "accessories", image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=300&auto=format&fit=crop", colors: [{name: "Black", image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=300&auto=format&fit=crop"}], sizes: ["Standard"] },
    { id: 5, name: "Cămașă Bărbați Casual", price: 90, category: "men", image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=300&auto=format&fit=crop", colors: [{name: "White", image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=300&auto=format&fit=crop"}, {name: "Blue", image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=300&auto=format&fit=crop"}], sizes: ["M", "L", "XL", "XXL"] },
    { id: 6, name: "Rochie Elegantă Femei", price: 250, category: "women", image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=300&auto=format&fit=crop", colors: [{name: "Red", image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=300&auto=format&fit=crop"}], sizes: ["XS", "S", "M", "L"] }
];

let mediaStream = null;
let proStream = null;
let recognition = null;
let isCameraRunning = false;
let currentCategory = 'all';

let activeProduct = null;
let selectedColor = '';
let selectedSize = '';

// --- إدارة سلة التسوق المحدثة والمعتمدة على الـ API بشكل أساسي وآمن ---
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
            console.error("الخادم غير متصل، يتم الاعتماد على البيانات المحلية المؤقتة:", error);
        }
        return JSON.parse(localStorage.getItem('viva_cart')) || [];
    }

    static async addItem(productId, name, price, size = "Standard", color = "Standard", imageUrl = "", quantity = 1) {
        let clientId = localStorage.getItem('viva_user_id') || 'guest';

        let cartItem = {
            clientId: clientId,
            productId: String(productId),
            name: `${name} (Mărime: ${size}, Culoare: ${color})`,
            price: price,
            imageUrl: imageUrl,
            quantity: quantity
        };

        try {
            let response = await fetch('/api/cart/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(cartItem)
            });

            if (response.ok) {
                await updateCartCount();
                alert(`Adăugat în coș (${quantity}x): ${name}`);
            } else {
                throw new Error("فشل الخادم في حفظ العنصر");
            }
        } catch (error) {
            console.error("مشكلة في الاتصال بالخادم، تم الحفظ محلياً مؤقتاً:", error);
            let localCart = JSON.parse(localStorage.getItem('viva_cart')) || [];
            localCart.push(cartItem);
            localStorage.setItem('viva_cart', JSON.stringify(localCart));
            updateCartCount();
            alert(`Adăugat local (دون اتصال): ${name}`);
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
            console.error("Erore la ștergerea elementului din DB:", error);
            let localCart = JSON.parse(localStorage.getItem('viva_cart')) || [];
            localCart = localCart.filter(item => item.id !== cartItemId && item.productId !== String(cartItemId));
            localStorage.setItem('viva_cart', JSON.stringify(localCart));
            updateCartCount();
        }
    }
}

// --- تحديث عدد العناصر في واجهة المستخدم ---
async function updateCartCount() {
    let cart = await CartManager.getCart();
    const cartCountEl = document.getElementById('cartCount');
    if (cartCountEl) {
        cartCountEl.innerText = cart.length;
    }
}

document.addEventListener("DOMContentLoaded", function() {
    updateCartCount();
    loadProductsFromDatabase();
});

// --- Preluarea produselor din baza de date prin API ---
async function loadProductsFromDatabase() {
    try {
        let response = await fetch('/api/products');
        if (response.ok) {
            let dbProducts = await response.json();
            if (dbProducts && Array.isArray(dbProducts) && dbProducts.length > 0) {
                products = dbProducts;
            }
        }
    } catch (error) {
        console.error("Nu s-au putut prelua produsele din DB, se folosesc cele implicite.");
    }
    applyFiltersAndSearch(currentCategory, '');
}

// --- فتح نافذة تفاصيل المنتج وتفعيل صور الألوان التفاعلية ---
function openProductDetails(product) {
    activeProduct = product;

    let colorList = product.colors && product.colors.length > 0 ? product.colors : [{name: 'Standard', image: product.image || product.imageUrl || ''}];

    selectedColor = typeof colorList[0] === 'object' ? (colorList[0].name || colorList[0].image) : colorList[0];
    selectedSize = product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Standard';

    let modal = document.getElementById('productDetailModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'productDetailModal';
        modal.className = 'modal';
        modal.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.6); display:flex; justify-content:center; align-items:center; z-index:10000; padding:15px;";
        modal.innerHTML = `
            <div class="modal-content" style="background:#fff; width:100%; max-width:420px; border-radius:12px; padding:20px; box-shadow:0 5px 15px rgba(0,0,0,0.2); max-height:90vh; overflow-y:auto;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                    <h3 id="detailTitle" style="margin:0; font-size:15px; color:#2c3e50;"></h3>
                    <button onclick="closeProductModal()" style="background:none; border:none; font-size:18px; cursor:pointer; font-weight:bold;">&times;</button>
                </div>
                <img id="detailImage" src="" style="width:100%; height:200px; object-fit:cover; border-radius:8px; margin-bottom:10px;">
                <p id="detailPrice" style="color:#27ae60; font-weight:bold; font-size:15px; margin:0 0 10px;"></p>
                <div style="margin-bottom:12px;">
                    <span id="selectedColorName" style="font-size:12px; font-weight:bold; display:block; margin-bottom:6px; color:#2c3e50;">Color: Culoare</span>
                    <div id="detailColors" style="display:flex; gap:8px; overflow-x:auto; padding-bottom:4px;"></div>
                </div>
                <div style="margin-bottom:15px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                        <span style="font-size:12px; font-weight:bold; color:#2c3e50;">Size</span>
                    </div>
                    <div id="detailSizes" style="display:flex; gap:6px; flex-wrap:wrap;"></div>
                </div>
                <button class="btn-custom" onclick="confirmAddToCart()" style="background:#e74c3c; color:#fff; border:none; padding:12px; font-size:14px; border-radius:8px; width:100%; cursor:pointer; font-weight:bold;"><i class="fa-solid fa-cart-plus"></i> Add to cart</button>
            </div>
        `;
        document.body.appendChild(modal);
    } else {
        modal.style.display = 'flex';
    }

    document.getElementById('detailTitle').innerText = product.name || product.title;
    let initialImage = typeof colorList[0] === 'object' ? colorList[0].image : colorList[0];
    document.getElementById('detailImage').src = initialImage || product.image || product.imageUrl || '';
    document.getElementById('detailPrice').innerText = `${product.price} Lei`;
    document.getElementById('selectedColorName').innerText = `Color: ${typeof colorList[0] === 'object' ? colorList[0].name : 'Standard'}`;

    const colorsContainer = document.getElementById('detailColors');
    colorsContainer.innerHTML = '';

    colorList.forEach((col, idx) => {
        let colImg = typeof col === 'object' ? col.image : col;
        let colName = typeof col === 'object' ? col.name : `Color ${idx + 1}`;

        const imgThumb = document.createElement('img');
        imgThumb.src = colImg;
        imgThumb.className = `color-thumbnail-option ${idx === 0 ? 'selected' : ''}`;
        imgThumb.style.cssText = "width:50px; height:50px; border-radius:6px; object-fit:cover; cursor:pointer; border:2px solid #e2e8f0; flex-shrink:0; transition:all 0.2s;";

        imgThumb.onclick = () => {
            document.querySelectorAll('.color-thumbnail-option').forEach(el => {
                el.style.borderColor = '#e2e8f0';
                el.classList.remove('selected');
            });
            imgThumb.style.borderColor = '#e74c3c';
            imgThumb.classList.add('selected');

            document.getElementById('detailImage').src = colImg;
            document.getElementById('selectedColorName').innerText = `Color: ${colName}`;
            selectedColor = colName;
        };
        colorsContainer.appendChild(imgThumb);
    });

    const sizesContainer = document.getElementById('detailSizes');
    sizesContainer.innerHTML = '';
    if (product.sizes && product.sizes.length > 0) {
        product.sizes.forEach((sz, idx) => {
            const btn = document.createElement('button');
            btn.className = `size-option ${idx === 0 ? 'selected' : ''}`;
            btn.innerText = sz;
            btn.style.cssText = `background:${idx === 0 ? '#e74c3c' : '#f4f7f6'}; color:${idx === 0 ? '#fff' : '#2c3e50'}; border:1px solid ${idx === 0 ? '#e74c3c' : '#e2e8f0'}; padding:8px 14px; border-radius:6px; font-size:12px; font-weight:bold; cursor:pointer;`;

            btn.onclick = () => {
                document.querySelectorAll('.size-option').forEach(el => {
                    el.style.background = '#f4f7f6';
                    el.style.color = '#2c3e50';
                    el.style.borderColor = '#e2e8f0';
                    el.classList.remove('selected');
                });
                btn.style.background = '#e74c3c';
                btn.style.color = '#fff';
                btn.style.borderColor = '#e74c3c';
                btn.classList.add('selected');
                selectedSize = sz;
            };
            sizesContainer.appendChild(btn);
        });
    }
}

function closeProductModal() {
    let modal = document.getElementById('productDetailModal');
    if (modal) modal.style.display = 'none';
}

async function confirmAddToCart() {
    if (!activeProduct) return;
    const pId = activeProduct.id || Math.random();
    const pName = activeProduct.name || activeProduct.title;
    const pPrice = activeProduct.price;
    const pImage = document.getElementById('detailImage').src || activeProduct.image || activeProduct.imageUrl || '';

    await CartManager.addItem(pId, pName, pPrice, selectedSize, selectedColor, pImage, 1);
    closeProductModal();
}

// --- Afișarea produselor ---
function displayProducts(itemsToDisplay) {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    grid.innerHTML = '';

    if (itemsToDisplay.length === 0) {
        grid.innerHTML = '<p style="text-align:center; width:100%; color:var(--text-secondary); grid-column: 1 / -1;">Nu există produse adăugate momentan.</p>';
        return;
    }

    itemsToDisplay.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';

        const pName = product.name || product.title;
        const pPrice = product.price;
        const pImage = product.image || product.imageUrl || 'default.png';

        card.innerHTML = `
            <div onclick='openProductDetails(${JSON.stringify(product)})' style="cursor:pointer;">
                <img src="${pImage}" alt="${pName}" style="width:100%; height:120px; object-fit:cover; border-radius:6px; margin-bottom:8px;">
                <div class="product-title" style="font-size:13px; font-weight:bold; margin-bottom:4px;">${pName}</div>
                <div class="product-price" style="font-size:12px; color:#27ae60; font-weight:bold; margin-bottom:8px;">${pPrice} Lei</div>
            </div>

            <button class="btn-custom" onclick='openProductDetails(${JSON.stringify(product)})' style="margin-top: 6px; width:100%; background:#2c3e50; color:#fff; border:none; padding:8px; border-radius:6px; font-size:12px; font-weight:bold; cursor:pointer;">
                <i class="fa-solid fa-eye"></i> Alege opțiuni
            </button>
            
            <button class="btn-add" onclick='openProductDetails(${JSON.stringify(product)})' style="margin-top: 6px; width:100%; background:#27ae60; color:#fff; border:none; padding:8px; border-radius:6px; font-size:12px; font-weight:bold; cursor:pointer;">
                <i class="fa-solid fa-cart-plus"></i> Adaugă în coș
            </button>
        `;
        grid.appendChild(card);
    });
}

// --- الفلترة والبحث ---
function filterProducts(category, btnElement) {
    currentCategory = category;
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    if (btnElement) btnElement.classList.add('active');

    const searchQuery = document.getElementById('searchInput') ? document.getElementById('searchInput').value.toLowerCase() : '';
    applyFiltersAndSearch(currentCategory, searchQuery);
}

function searchProducts(query) {
    applyFiltersAndSearch(currentCategory, query.toLowerCase());
}

function applyFiltersAndSearch(category, searchQuery) {
    let filtered = products;

    if (category !== 'all') {
        filtered = filtered.filter(p => {
            let cat = (p.category || "").toLowerCase();
            return cat === category;
        });
    }

    if (searchQuery.trim() !== "") {
        filtered = filtered.filter(p => {
            const name = (p.name || p.title || "").toLowerCase();
            const cat = (p.category || "").toLowerCase();
            return name.includes(searchQuery) || cat.includes(searchQuery);
        });
    }

    displayProducts(filtered);
}

// --- نافذة البث الحي والتفاعل المباشر (محدثة لتوليد الحاوية تلقائياً لمنع اختفاء المنتجات) ---
function openProCamera() {
    let modal = document.getElementById('proCameraModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'proCameraModal';
        modal.className = 'modal';
        modal.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.6); display:flex; justify-content:center; align-items:center; z-index:10000; padding:15px;";
        modal.innerHTML = `
            <div style="background:#fff; width:100%; max-width:700px; border-radius:12px; padding:20px; display:flex; gap:15px; box-shadow:0 5px 15px rgba(0,0,0,0.2); max-height:90vh; overflow-y:auto; flex-wrap:wrap;">
                <div style="flex:1; min-width:280px; display:flex; flex-direction:column; gap:10px;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <h3 style="margin:0; font-size:16px; color:#2c3e50;">Live Stream & Produse</h3>
                        <button onclick="closeProCamera()" style="background:none; border:none; font-size:20px; cursor:pointer; font-weight:bold;">&times;</button>
                    </div>
                    <video id="proCamStream" autoplay playsinline style="width:100%; height:250px; background:#000; border-radius:8px; object-fit:cover;"></video>
                    <button onclick="closeProCamera()" style="background:#e74c3c; color:#fff; border:none; padding:10px; border-radius:6px; font-weight:bold; cursor:pointer;">Inchide</button>
                </div>
                <div style="width:250px; display:flex; flex-direction:column; gap:8px;">
                    <h4 style="margin:0; font-size:13px; color:#2c3e50;">Produse Interactive</h4>
                    <div id="proCamProductsList" style="display:flex; flex-direction:column; gap:6px; max-height:280px; overflow-y:auto;"></div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    } else {
        modal.style.display = 'flex';
    }

    const listContainer = document.getElementById('proCamProductsList');
    if (listContainer) {
        listContainer.innerHTML = products.map(p => `
            <div style="display:flex; align-items:center; gap:6px; background:#f8fafc; padding:6px; border-radius:6px; border:1px solid #e2e8f0;"> 
                <img src="${p.image || p.imageUrl}" style="width:35px; height:35px; object-fit:cover; border-radius:4px;"> 
                <div style="flex:1; overflow:hidden;"> 
                    <div style="font-size:10px; font-weight:bold; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${p.name || p.title}</div> 
                    <div style="font-size:9px; color:#27ae60; font-weight:bold;">${p.price} Lei</div> 
                </div> 
                <button onclick='openProductDetails(${JSON.stringify(p)})' style="background:#27ae60; color:#fff; border:none; border-radius:4px; padding:4px 8px; font-size:9px; cursor:pointer; font-weight:bold;">
                    Alege
                </button>
            </div>
        `).join('');
    }

    const proVideo = document.getElementById('proCamStream');
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
            proStream = stream;
            if (proVideo) proVideo.srcObject = stream;
        })
        .catch(e => console.error("Nu s-a putut porni previzualizarea live.", e));
}

function closeProCamera() {
    const modal = document.getElementById('proCameraModal');
    if (modal) modal.style.display = 'none';
    isCameraRunning = false;
    if (proStream) {
        proStream.getTracks().forEach(t => t.stop());
        proStream = null;
    }
    if (recognition) {
        try {
            recognition.onend = null;
            recognition.stop();
        } catch (e) {}
        recognition = null;
    }
    if (document.getElementById('voiceStatus')) {
        document.getElementById('voiceStatus').innerText = "🎤 Asistentul vocal este oprit";
    }
}

// --- الكاميرا والتحكم الصوتي المطور ---
async function startCamera() {
    try {
        isCameraRunning = true;
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        const videoElement = document.getElementById('webcamVideo');
        if (videoElement) videoElement.srcObject = mediaStream;

        if (document.getElementById('camPlaceholder')) document.getElementById('camPlaceholder').style.display = 'none';
        if (document.getElementById('shareBox')) document.getElementById('shareBox').style.display = 'none';

        startVoiceRecognition();
    } catch (err) {
        isCameraRunning = false;
        console.error("Erore cameră:", err);
        alert("Nu s-a putut accesa camera sau microfonul.");
    }
}

function pauseCamera() {
    if (mediaStream) {
        mediaStream.getVideoTracks().forEach(track => {
            track.enabled = !track.enabled;
        });
    }
}

async function stopCameraFinal() {
    isCameraRunning = false;

    if (recognition) {
        try {
            recognition.onend = null;
            recognition.stop();
        } catch (e) {
            console.error(e);
        }
        recognition = null;
    }

    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
        mediaStream = null;
    }

    const videoElement = document.getElementById('webcamVideo');
    if (videoElement) videoElement.srcObject = null;

    if (document.getElementById('camPlaceholder')) document.getElementById('camPlaceholder').style.display = 'block';
    if (document.getElementById('voiceStatus')) document.getElementById('voiceStatus').innerText = "🎤 Asistentul vocal este oprit";

    let cartItems = await CartManager.getCart();
    const cartData = encodeURIComponent(JSON.stringify(cartItems));
    const uniqueId = Math.random().toString(36).substring(2, 10);
    const shareUrl = window.location.origin + window.location.pathname + "?shared_cart=" + uniqueId + "&data=" + cartData;

    let shareBox = document.getElementById('shareBox');
    if (!shareBox) {
        shareBox = document.createElement('div');
        shareBox.id = 'shareBox';
        shareBox.style.cssText = "background:#f8fafc; border:1px dashed #3498db; padding:12px; border-radius:8px; margin-top:10px; font-size:12px; text-align:center;";
        shareBox.innerHTML = `
            <span style="font-weight:bold; display:block; margin-bottom:6px; color:#2c3e50;">🔗 Link partajare sesiune și coș / Link sharing:</span>
            <input type="text" id="shareLinkInput" readonly style="width:100%; font-size:11px; padding:6px; text-align:center; margin-bottom:8px; border:1px solid #cbd5e1; border-radius:4px;" />
            <button onclick="copyShareLink()" style="background:#27ae60; color:#fff; border:none; padding:8px 12px; border-radius:6px; font-size:12px; font-weight:bold; cursor:pointer; width:100%;">📋 Copiază linkul / Copy Link</button>
        `;
        const camSidebar = document.querySelector('.camera-sidebar') || document.body;
        camSidebar.appendChild(shareBox);
    }

    const shareInput = document.getElementById('shareLinkInput');
    if (shareInput && shareBox) {
        shareInput.value = shareUrl;
        shareBox.style.display = 'block';
    }
}

function copyShareLink() {
    const shareInput = document.getElementById('shareLinkInput');
    if (shareInput) {
        shareInput.select();
        navigator.clipboard.writeText(shareInput.value);
        alert("Linkul a fost copiat cu succes în clipboard! / Link copied!");
    }
}

// --- نظام التعرف الصوتي المحصن كلياً ضد InvalidStateError ---
function startVoiceRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        if (document.getElementById('voiceStatus')) {
            document.getElementById('voiceStatus').innerText = "⚠️ Browserul nu suportă recunoașterea vocală";
        }
        return;
    }

    if (recognition) {
        return;
    }

    try {
        recognition = new SpeechRecognition();
        recognition.lang = 'ro-RO';
        recognition.continuous = true;
        recognition.interimResults = false;

        recognition.onstart = function() {
            if (document.getElementById('voiceStatus')) {
                document.getElementById('voiceStatus').innerText = "🟢 Ascultare activă (ro-RO)... Rostiți comanda";
            }
        };

        recognition.onresult = async function(event) {
            const speechResult = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
            console.log("Comandă vocală detectată:", speechResult);
            let currentCart = await CartManager.getCart();

            let quantity = 1;
            if (speechResult.includes("două") || speechResult.includes("doi") || speechResult.includes("2")) quantity = 2;
            else if (speechResult.includes("trei") || speechResult.includes("3")) quantity = 3;
            else if (speechResult.includes("patru") || speechResult.includes("4")) quantity = 4;

            products.forEach(async product => {
                const productName = product.name || product.title;
                const pNameLower = productName.toLowerCase();

                if (speechResult.includes(pNameLower) || pNameLower.split(' ').some(word => word.length > 3 && speechResult.includes(word))) {
                    if (speechResult.includes("șterge") || speechResult.includes("scoate") || speechResult.includes("elimină") || speechResult.includes("anulează")) {
                        const itemToRemove = currentCart.find(item => (item.name || "").toLowerCase().includes(pNameLower));
                        if (itemToRemove && (itemToRemove.id || itemToRemove.productId)) {
                            await CartManager.removeItem(itemToRemove.id || itemToRemove.productId);
                            alert(`Comandă vocală - Șters din coș: ${productName}`);
                        }
                    } else {
                        await CartManager.addItem(product.id, productName, product.price, "Standard", "Standard", product.image || product.imageUrl, quantity);
                    }
                }
            });
        };

        recognition.onerror = function(event) {
            console.error("Erore recunoaștere vocală:", event.error);
        };

        recognition.onend = function() {
            recognition = null;
            if (isCameraRunning) {
                setTimeout(() => {
                    if (isCameraRunning && !recognition) {
                        try {
                            startVoiceRecognition();
                        } catch (e) {
                            console.log("تم تجاوز إعادة التشغيل لتجنب التعارض.");
                        }
                    }
                }, 3000);
            }
        };

        recognition.start();
    } catch (err) {
        recognition = null;
        console.error("Nu s-a putut porni recunoașterea vocală:", err);
    }
}