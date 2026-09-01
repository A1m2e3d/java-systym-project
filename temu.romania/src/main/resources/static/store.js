let products = [
    { id: 1, name: "Ceas Elegant Bărbați", price: 150, category: "men", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&auto=format&fit=crop" },
    { id: 2, name: "Geantă Piele Femei", price: 220, category: "women", image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=300&auto=format&fit=crop" },
    { id: 3, name: "Jachetă Copii iarnă", price: 110, category: "kids", image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=300&auto=format&fit=crop" },
    { id: 4, name: "Ochelari de Soare", price: 80, category: "accessories", image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=300&auto=format&fit=crop" },
    { id: 5, name: "Cămașă Bărbați Casual", price: 90, category: "men", image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=300&auto=format&fit=crop" },
    { id: 6, name: "Rochie Elegantă Femei", price: 250, category: "women", image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=300&auto=format&fit=crop" }
];

let mediaStream = null;
let recognition = null;
let isCameraRunning = false;

document.addEventListener("DOMContentLoaded", function() {
    loadProductsFromDatabase();
});

// --- جلب المنتجات من قاعدة البيانات عبر الـ API ---
async function loadProductsFromDatabase() {
    try {
        let response = await fetch('/api/products');
        if (response.ok) {
            let dbProducts = await response.json();
            if (dbProducts && dbProducts.length > 0) {
                products = dbProducts;
            }
        }
    } catch (error) {
        console.error("خطأ في جلب المنتجات من قاعدة البيانات، سيتم استخدام المنتجات الافتراضية:", error);
    }
    displayProducts(products);
}

// --- عرض المنتجات ---
function displayProducts(itemsToDisplay) {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    grid.innerHTML = '';

    itemsToDisplay.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';

        const pName = product.name || product.title;
        const pPrice = product.price;
        const pImage = product.image || 'default.png';

        card.innerHTML = `
            <div>
                <img src="${pImage}" alt="${pName}">
                <div class="product-title">${pName}</div>
                <div class="product-price">${pPrice} Lei</div>
            </div>
            <button class="btn-add" onclick="addToCart('${pName}', ${pPrice})">
                <i class="fa-solid fa-cart-plus"></i> Adaugă
            </button>
        `;
        grid.appendChild(card);
    });
}

// --- تصفية المنتجات (معالجة الخطأ وتحديث الأزرار بنجاح) ---
function filterProducts(category, btnElement) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    if (btnElement) {
        btnElement.classList.add('active');
    }

    if (category === 'all') {
        displayProducts(products);
    } else {
        const filtered = products.filter(p => p.category === category);
        displayProducts(filtered);
    }
}

// --- إضافة للسلة ---
function addToCart(name, price) {
    CartManager.addItem(name, price);
    alert(`Adăugat în coș: ${name}`);
}

// --- تشغيل الكاميرا الحية ---
async function startCamera() {
    try {
        isCameraRunning = true;
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        const videoElement = document.getElementById('webcamVideo');
        videoElement.srcObject = mediaStream;
        document.getElementById('camPlaceholder').style.display = 'none';
        document.getElementById('shareBox').style.display = 'none';

        startVoiceRecognition();
    } catch (err) {
        isCameraRunning = false;
        console.error("Erore cameră:", err);
        alert("Nu s-a putut accesa camera sau microfonul.");
    }
}

// --- إيقاف مؤقت للكاميرا ---
function pauseCamera() {
    if (mediaStream) {
        mediaStream.getVideoTracks().forEach(track => {
            track.enabled = !track.enabled;
        });
    }
}

// --- إغلاق الكاميرا نهائياً وتوليد رابط المشاركة ---
function stopCameraFinal() {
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
        mediaStream.getTracks().forEach(track => {
            track.stop();
        });
        mediaStream = null;
    }

    const videoElement = document.getElementById('webcamVideo');
    if (videoElement) {
        videoElement.srcObject = null;
    }

    const placeholder = document.getElementById('camPlaceholder');
    if (placeholder) {
        placeholder.style.display = 'block';
    }

    const voiceStatus = document.getElementById('voiceStatus');
    if (voiceStatus) {
        voiceStatus.innerText = "🎤 Asistentul vocal este oprit";
    }

    const cartData = encodeURIComponent(JSON.stringify(CartManager.getCart()));
    const uniqueId = Math.random().toString(36).substring(2, 10);
    const shareUrl = window.location.origin + window.location.pathname + "?shared_cart=" + uniqueId + "&data=" + cartData;

    const shareBox = document.getElementById('shareBox');
    const shareInput = document.getElementById('shareLinkInput');
    if (shareInput && shareBox) {
        shareInput.value = shareUrl;
        shareBox.style.display = 'block';
    }
}

// --- التعرف على الصوت والأوامر (باللغة الرومانية بالكامل) ---
function startVoiceRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        const statusEl = document.getElementById('voiceStatus');
        if (statusEl) statusEl.innerText = "⚠️ Browserul nu suportă recunoașterea vocală";
        return;
    }

    recognition = new SpeechRecognition();
    recognition.lang = 'ro-RO';
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onstart = function() {
        const statusEl = document.getElementById('voiceStatus');
        if (statusEl) statusEl.innerText = "🟢 Ascultare activă... Vorbiți pentru a modifica coșul";
    };

    recognition.onresult = function(event) {
        const speechResult = event.results[event.results.length - 1][0].transcript.toLowerCase();
        let currentCart = CartManager.getCart();

        products.forEach(product => {
            const productName = product.name || product.title;
            const pNameLower = productName.toLowerCase();
            if (speechResult.includes(pNameLower)) {
                if (speechResult.includes("șterge") || speechResult.includes("scoate") || speechResult.includes("elimină")) {
                    const index = currentCart.findIndex(item => item.name === productName);
                    if (index !== -1) {
                        CartManager.removeItem(index);
                        alert(`Șters din coș: ${productName}`);
                    }
                } else {
                    CartManager.addItem(productName, product.price);
                    alert(`Adăugat în coș: ${productName}`);
                }
            }
        });
    };

    recognition.onerror = function(event) {
        console.error("Erore voce:", event.error);
    };

    recognition.onend = function() {
        if (isCameraRunning && mediaStream) {
            try {
                recognition.start();
            } catch (err) {
                console.error(err);
            }
        }
    };

    try {
        recognition.start();
    } catch (err) {
        console.error(err);
    }
}