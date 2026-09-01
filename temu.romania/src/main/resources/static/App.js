document.addEventListener('DOMContentLoaded', () => {
    console.log("Aplicația VIVA ROMÂNIA RO a fost inițializată cu succes.");
    updateCartDisplay();
    connectWebSocket();
    loadProductsFromDatabase();
});

let videoStream = null;
let cart = JSON.parse(localStorage.getItem('viva_cart')) || [];

let stompClient = null;
let peerConnection = null;
const rtcConfig = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };

function connectWebSocket() {
    if (stompClient && stompClient.connected) return;
    const socket = new SockJS('http://localhost:8080/ws-signaling');
    stompClient = Stomp.over(socket);
    stompClient.debug = null;
    stompClient.connect({}, function () {
        stompClient.subscribe('/topic/signal', function (message) {
            const signal = JSON.parse(message.body);
            handleSignalingData(signal);
        });
        stompClient.subscribe('/topic/cart-sync', function (message) {
            const syncedCart = JSON.parse(message.body);
            if (syncedCart && Array.isArray(syncedCart)) {
                cart = syncedCart;
                localStorage.setItem('viva_cart', JSON.stringify(cart));
                updateCartDisplay();
            }
        });
    }, function(error) {
        console.log("WebSocket connection error, retrying...");
    });
}

function handleSignalingData(signal) {
    if (!peerConnection) createPeerConnection();
    if (signal.type === 'offer') {
        peerConnection.setRemoteDescription(new RTCSessionDescription(signal))
            .then(() => peerConnection.createAnswer())
            .then(answer => peerConnection.setLocalDescription(answer))
            .then(() => {
                stompClient.send("/app/signal", {}, JSON.stringify(peerConnection.localDescription));
            });
    } else if (signal.type === 'answer') {
        peerConnection.setRemoteDescription(new RTCSessionDescription(signal));
    } else if (signal.type === 'ice' && signal.candidate) {
        peerConnection.addIceCandidate(new RTCIceCandidate(signal.candidate));
    }
}

function createPeerConnection() {
    peerConnection = new RTCPeerConnection(rtcConfig);
    if (videoStream) {
        videoStream.getTracks().forEach(track => peerConnection.addTrack(track, videoStream));
    }
    peerConnection.ontrack = event => {
        const video = document.getElementById('cameraStream');
        if (video) video.srcObject = event.streams[0];
    };
    peerConnection.onicecandidate = event => {
        if (event.candidate && stompClient) {
            stompClient.send("/app/signal", {}, JSON.stringify({ type: 'ice', candidate: event.candidate }));
        }
    };
}

function startCamera() {
    const video = document.getElementById('cameraStream');
    const overlay = document.getElementById('videoProductOverlay');

    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
            videoStream = stream;
            if (video) {
                video.srcObject = stream;
                video.style.display = 'block';
            }
            if (overlay) {
                overlay.style.display = 'flex';
            }

            connectWebSocket();
            setTimeout(() => {
                createPeerConnection();
                peerConnection.createOffer()
                    .then(offer => peerConnection.setLocalDescription(offer))
                    .then(() => {
                        stompClient.send("/app/signal", {}, JSON.stringify(peerConnection.localDescription));
                    });
            }, 1000);
        })
        .catch(err => {
            alert("Erore la pornirea camerei: " + err.message);
        });
}

function pauseCamera() {
    if (videoStream) {
        videoStream.getTracks().forEach(track => {
            track.enabled = !track.enabled;
        });
        alert("Camera a fost pusă în pauză sau repornită temporar.");
    } else {
        alert("Camera nu este pornită momentan.");
    }
}

function stopCamera() {
    const video = document.getElementById('cameraStream');
    const overlay = document.getElementById('videoProductOverlay');

    if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
        videoStream = null;
    }
    if (peerConnection) {
        peerConnection.close();
        peerConnection = null;
    }
    if (video) {
        video.style.display = 'none';
        video.srcObject = null;
    }
    if (overlay) {
        overlay.style.display = 'none';
    }
    alert("Sesiunea video a fost încheiată cu succes.");
}

function openProfileModal() {
    const modal = document.getElementById('profileModal');
    if (modal) modal.style.display = 'block';
}

function closeProfileModal() {
    const modal = document.getElementById('profileModal');
    if (modal) modal.style.display = 'none';
}

let isLoginMode = true;
function switchAuthMode(mode) {
    isLoginMode = (mode === 'login');
    const titleEl = document.getElementById('modalTitle');
    const descEl = document.getElementById('modalDesc');
    const extraFields = document.getElementById('registerExtraFields');
    const submitBtn = document.getElementById('authSubmitBtn');
    const btnLogin = document.getElementById('btnTabLogin');
    const btnRegister = document.getElementById('btnTabRegister');

    if (isLoginMode) {
        if (titleEl) titleEl.innerText = "Autentificare Cont Existent";
        if (descEl) descEl.innerText = "Introdu datele contului tău vechi pentru conectare.";
        if (extraFields) extraFields.style.display = "none";
        if (submitBtn) submitBtn.innerText = "Conectare";
        if (btnLogin) btnLogin.style.background = "var(--accent)";
        if (btnRegister) btnRegister.style.background = "#333";
    } else {
        if (titleEl) titleEl.innerText = "Creează Cont Nou";
        if (descEl) descEl.innerText = "Completează datele de mai jos pentru a te înregistra.";
        if (extraFields) extraFields.style.display = "block";
        if (submitBtn) submitBtn.innerText = "Înregistrare";
        if (btnLogin) btnLogin.style.background = "#333";
        if (btnRegister) btnRegister.style.background = "var(--accent)";
    }
}

function handleAuthSubmit() {
    const emailInput = document.getElementById('authEmail') || document.getElementById('regEmail');
    const passwordInput = document.getElementById('authPassword') || document.getElementById('regPassword');
    const nameInput = document.getElementById('authName') || document.getElementById('regName');

    const email = emailInput ? emailInput.value.trim() : "";
    const password = passwordInput ? passwordInput.value.trim() : "";

    if (!email || !password) {
        alert("Erore: Te rog completează email-ul și parola înainte de a continua!");
        return;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
        alert("Erore: Adresa de e-mail introdusă este invalidă! Te rugăm să introduci un e-mail real.");
        return;
    }

    if (password.length < 8) {
        alert("Erore: Parola este prea scurtă (" + password.length + " caractere). Parola trebuie să conțină cel puțin 8 caractere!");
        return;
    }

    if (isLoginMode) {
        localStorage.setItem('userEmail', email);
        closeProfileModal();
        alert(`Autentificare reușită pentru contul: ${email}`);
    } else {
        const name = nameInput ? nameInput.value.trim() : "";
        if (!name) {
            alert("Erore: Numele lipsă! Te rog introdu numele tău complet.");
            return;
        }

        const userData = { username: name, email: email, password: password };

        fetch('http://localhost:8080/api/user/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        })
            .then(async response => {
                const textData = await response.text();
                if (!response.ok) {
                    throw new Error(textData || "Erore pe server.");
                }
                return textData;
            })
            .then(data => {
                localStorage.setItem('userEmail', email);
                localStorage.setItem('userName', name);
                closeProfileModal();
                alert(`✨ ${data}`);
            })
            .catch(error => {
                alert("Erore la înregistrare: " + error.message);
            });
    }
}

// --- إدارة سلة المشتريات وإرسال الطلبات لقاعدة البيانات مع المزامنة الفورية ---
function addToCart(event, productName, price) {
    if (event) event.preventDefault();

    if (!productName || typeof price !== 'number' || isNaN(price) || price < 0) {
        alert("Erore: Nu s-a putut adăuga produsul deoarece datele acestuia sunt invalide.");
        return;
    }

    cart.push({ name: productName, price: price });
    localStorage.setItem('viva_cart', JSON.stringify(cart));
    updateCartDisplay();

    if (stompClient && stompClient.connected) {
        stompClient.send("/app/cart-sync", {}, JSON.stringify(cart));
    }

    alert(`Ai adăugat "${productName}" (${price} Lei) în coșul tău de cumpărături!`);
}

function updateCartDisplay() {
    let totalSum = 0;
    cart.forEach(item => {
        totalSum += (typeof item.price === 'number' ? item.price : 0);
    });
    const cartTotalEl = document.getElementById('cartTotal');
    if (cartTotalEl) {
        cartTotalEl.innerText = totalSum;
    }
}

function checkoutOrder() {
    if (!cart || cart.length === 0) {
        alert("Erore: Coșul tău este gol! Adaugă cel puțin un produs înainte de a plasa comanda.");
        return;
    }

    const userEmail = localStorage.getItem('userEmail');

    if (!userEmail) {
        alert("Erore: Nu ești autentificat! Te rugăm să te autentifici în cont pentru a finaliza comanda.");
        openProfileModal();
        return;
    }

    let totalAmount = 0;
    cart.forEach(item => totalAmount += (typeof item.price === 'number' ? item.price : 0));

    const orderData = {
        userEmail: userEmail,
        totalPrice: totalAmount,
        items: cart
    };

    fetch('http://localhost:8080/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
    })
        .then(async response => {
            const textData = await response.text();
            if (!response.ok) {
                throw new Error(textData || "Serverul a respins comanda");
            }
            return textData;
        })
        .then(data => {
            alert("Comanda a fost plasată și salvată în baza de date cu succes!");
            cart = [];
            localStorage.removeItem('viva_cart');
            updateCartDisplay();
            if (stompClient && stompClient.connected) {
                stompClient.send("/app/cart-sync", {}, JSON.stringify(cart));
            }
        })
        .catch(error => {
            alert("Erore la plasarea comenzii: " + error.message);
        });
}

// --- جلب وعرض المنتجات مع قراءة السعر حصرياً من المصدر وتجنب أخطاء الصور ---
function loadProductsFromDatabase() {
    fetch('http://localhost:8080/api/products', {
        method: 'GET',
        headers: {
            'Authorization': 'Bearer hw_live_oj5T6KSfrvic-ibXj2zg5YENVsvvPposozN8TXQxP-w',
            'Content-Type': 'application/json'
        }
    })
        .then(response => response.json())
        .then(products => {
            const container = document.getElementById('productsContainer');
            if (!container) return;

            container.innerHTML = '';

            products.forEach(product => {
                const card = document.createElement('div');
                card.className = 'product-card';
                card.setAttribute('data-category', product.category || 'toate');

                let imageUrl = product.imageUrl || product.image || '';
                if (!imageUrl || imageUrl.includes('shampoo.jpg')) {
                    imageUrl = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&auto=format&fit=crop';
                }

                const rawPrice = product.price;
                const productPrice = (rawPrice !== null && rawPrice !== undefined && !isNaN(rawPrice)) ? Number(rawPrice) : 0;
                const displayPriceText = (rawPrice !== null && rawPrice !== undefined && !isNaN(rawPrice)) ? (productPrice + " Lei") : "Preț la cerere";

                const productName = product.name || product.title || "Produs";
                const safeProductName = productName.replace(/'/g, "\\'");

                card.innerHTML = `
                    <div class="product-image-container">
                        <img src="${imageUrl}" alt="${productName}" style="width: 100%; height: 160px; object-fit: cover; border-radius: 6px;" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&auto=format&fit=crop';" />
                    </div>
                    <h4>${productName}</h4>
                    <p>${product.description || ''}</p>
                    <span class="price">${displayPriceText}</span>
                    <button onclick="addToCart(event, '${safeProductName}', ${productPrice})">Adaugă în coș</button>
                `;
                container.appendChild(card);
            });
        })
        .catch(error => {
            console.error("Erore la încărcarea produselor din baza de date:", error);
        });
}

function filterCategory(category, btn) {
    document.querySelectorAll('.category-item').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const cards = document.querySelectorAll('.product-card');
    cards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        if (category === 'toate' || cardCategory === category) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function filterProducts() {
    const searchInput = document.getElementById('searchInput');
    const query = searchInput ? searchInput.value.toLowerCase() : "";
    const cards = document.querySelectorAll('.product-card');

    cards.forEach(card => {
        const titleEl = card.querySelector('h4');
        const title = titleEl ? titleEl.innerText.toLowerCase() : "";
        if (title.includes(query)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}