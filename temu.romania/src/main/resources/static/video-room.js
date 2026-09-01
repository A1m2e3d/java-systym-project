const params = new URLSearchParams(window.location.search);
const roomId = params.get("room") || "DEMO1234";
const productId = params.get("product");
const clientId = localStorage.getItem("clientId") || crypto.randomUUID();

let stompClient = null;
let peerConnection = null;
let localStream = null;
let remoteStream = null;
let cameraEnabled = false;
let micEnabled = false;
let isInitiator = false;
let pendingCandidates = [];
let discountTimer = null; // متغير جديد للعداد

const configuration = {
    iceServers: [
        {
            urls: "stun:stun.l.google.com:19302"
        }
    ]
};

document.addEventListener("DOMContentLoaded", async () => {
    document.getElementById("roomCode").innerText = "الغرفة: " + roomId;
    await loadRoomProducts();

    if (productId) {
        selectProduct(Number(productId));
    }

    connectWebSocket();
});

function connectWebSocket() {
    stompClient = new StompJs.Client({
        brokerURL: `ws://${window.location.host}/ws-signaling`,
        reconnectDelay: 5000,
        debug: () => {}
    });

    stompClient.onConnect = async () => {
        stompClient.subscribe("/topic/room", message => {
            const data = JSON.parse(message.body);
            handleRoomMessage(data);
        });

        sendMessage("JOIN", {});
        await startCamera();
    };

    stompClient.onStompError = error => {
        console.error("STOMP error", error);
    };

    stompClient.activate();
}

function sendMessage(type, data) {
    if (!stompClient || !stompClient.connected) {
        return;
    }

    stompClient.publish({
        destination: `/app/room/${roomId}`,
        body: JSON.stringify({
            roomId: roomId,
            sender: clientId,
            type: type,
            data: data
        })
    });
}

async function handleRoomMessage(message) {
    if (message.roomId !== roomId) {
        return;
    }

    if (message.sender === clientId) {
        return;
    }

    switch (message.type) {
        case "JOIN":
            if (!peerConnection) {
                isInitiator = true;
                await createPeerConnection();
                await createOffer();
            }
            break;

        case "OFFER":
            isInitiator = false;
            await createPeerConnection();
            await handleOffer(message.data);
            break;

        case "ANSWER":
            await handleAnswer(message.data);
            break;

        case "ICE":
            await handleIce(message.data);
            break;

        case "CHAT":
            showMessage(message.data.text, false);
            break;

        case "PRODUCT":
            if (message.data) {
                showRemoteProduct(message.data);
            }
            break;

        case "CART":
            showToast("الطرف الآخر أضاف منتجًا للسلة", "🛒");
            break;

        case "BUY":
            showToast("الطرف الآخر اشترى منتجًا", "💰");
            break;

        case "DISCOUNT": // إضافة حالة الخصم
            triggerDiscountEffect(message.data.duration);
            break;

        case "LEAVE":
            closePeer();
            break;
    }
}

// دالة تفعيل الخصم الجديدة
function startFlashDiscount() {
    sendMessage("DISCOUNT", { duration: 120 });
    triggerDiscountEffect(120);
}

// دالة تشغيل تأثير العداد
function triggerDiscountEffect(seconds) {
    const timerDiv = document.getElementById("flashTimer");
    if (!timerDiv) return;

    let timeLeft = seconds;
    clearInterval(discountTimer);

    showToast("⚡ تم تفعيل خصم فوري لمدة دقيقتين!", "⚡");

    discountTimer = setInterval(() => {
        let mins = Math.floor(timeLeft / 60);
        let secs = timeLeft % 60;
        timerDiv.innerText = `⏳ ينتهي الخصم خلال: ${mins}:${secs < 10 ? '0' : ''}${secs}`;

        timeLeft--;

        if (timeLeft < 0) {
            clearInterval(discountTimer);
            timerDiv.innerText = "❌ انتهى وقت الخصم الفوري";
        }
    }, 1000);
}

async function startCamera() {
    try {
        localStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
        });

        document.getElementById("localVideo").srcObject = localStream;
        cameraEnabled = true;
        micEnabled = true;
        updateButtons();
    } catch (error) {
        console.error(error);
        alert("لم يتم السماح باستخدام الكاميرا والمايك.");
    }
}

async function createPeerConnection() {
    if (peerConnection) {
        return;
    }

    peerConnection = new RTCPeerConnection(configuration);

    if (localStream) {
        localStream.getTracks().forEach(track => {
            peerConnection.addTrack(track, localStream);
        });
    }

    remoteStream = new MediaStream();
    document.getElementById("remoteVideo").srcObject = remoteStream;

    peerConnection.ontrack = event => {
        event.streams[0].getTracks().forEach(track => {
            remoteStream.addTrack(track);
        });
    };

    peerConnection.onicecandidate = event => {
        if (event.candidate) {
            sendMessage("ICE", event.candidate);
        }
    };

    peerConnection.onconnectionstatechange = () => {
        console.log("WebRTC:", peerConnection.connectionState);
    };
}

async function createOffer() {
    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);
    sendMessage("OFFER", peerConnection.localDescription);
}

async function handleOffer(offer) {
    if (!peerConnection) {
        await createPeerConnection();
    }

    await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
    await flushCandidates();

    const answer = await peerConnection.createAnswer();
    await peerConnection.setLocalDescription(answer);
    sendMessage("ANSWER", peerConnection.localDescription);
}

async function handleAnswer(answer) {
    if (!peerConnection) {
        return;
    }

    await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
    await flushCandidates();
}

async function handleIce(candidate) {
    if (!peerConnection) {
        return;
    }

    if (peerConnection.remoteDescription && peerConnection.remoteDescription.type) {
        try {
            await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (error) {
            console.error(error);
        }
    } else {
        pendingCandidates.push(candidate);
    }
}

async function flushCandidates() {
    for (const candidate of pendingCandidates) {
        try {
            await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (error) {
            console.error(error);
        }
    }
    pendingCandidates = [];
}

function toggleCamera() {
    if (!localStream) {
        return;
    }

    const videoTracks = localStream.getVideoTracks();
    cameraEnabled = !cameraEnabled;

    videoTracks.forEach(track => {
        track.enabled = cameraEnabled;
    });

    updateButtons();
}

function toggleMic() {
    if (!localStream) {
        return;
    }

    const audioTracks = localStream.getAudioTracks();
    micEnabled = !micEnabled;

    audioTracks.forEach(track => {
        track.enabled = micEnabled;
    });

    updateButtons();
}

function updateButtons() {
    const cameraButton = document.getElementById("cameraButton");
    const micButton = document.getElementById("micButton");

    cameraButton.innerText = cameraEnabled ? "📷 إطفاء الكاميرا" : "📷 تشغيل الكاميرا";
    micButton.innerText = micEnabled ? "🎤 إطفاء المايك" : "🎤 تشغيل المايك";
}

async function loadRoomProducts() {
    const response = await fetch("/api/products");
    const products = await response.json();
    const container = document.getElementById("roomProducts");

    container.innerHTML = "";

    products.forEach(product => {
        const div = document.createElement("div");
        div.className = "room-product";

        div.innerHTML = `
            <img src="${product.imageUrl}">
            <div>
                <strong>${product.name}</strong>
                <p>${product.price} Lei</p>
                <button>عرض داخل الفيديو</button>
            </div>
        `;

        div.querySelector("button").onclick = () => selectProduct(product.id);
        container.appendChild(div);
    });
}

async function selectProduct(id) {
    const response = await fetch(`/api/products/${id}`);
    const product = await response.json();

    showSelectedProduct(product);
    sendMessage("PRODUCT", product);
}

function showSelectedProduct(product) {
    const container = document.getElementById("selectedProduct");

    container.innerHTML = `
        <img src="${product.imageUrl}">
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <strong>${product.price} Lei</strong>
        <div class="product-actions">
            <button onclick="addVideoProductToCart(${product.id})">🛒 أضف إلى السلة</button>
            <button onclick="buyVideoProduct(${product.id})">💰 اشتر الآن</button>
            <button onclick="startFlashDiscount()" style="background: #e67e22;">⚡ خصم فوري</button>
        </div>
        <div id="flashTimer" style="color: #e74c3c; font-weight: bold; margin-top: 10px;"></div>
    `;
}

function showRemoteProduct(product) {
    showSelectedProduct(product);
    showMessage("🛍 الطرف الآخر يعرض: " + product.name, false);
}

async function addVideoProductToCart(productId) {
    const response = await fetch(
        `/api/cart/add?clientId=${clientId}&productId=${productId}&quantity=1`,
        {
            method: "POST"
        }
    );

    if (response.ok) {
        alert("تمت إضافة المنتج إلى سلتك");
        sendMessage("CART", { productId: productId });
    }
}

async function buyVideoProduct(productId) {
    await addVideoProductToCart(productId);
    window.location.href = "/cart";
    sendMessage("BUY", { productId: productId });
}

function sendChat() {
    const input = document.getElementById("chatInput");
    const text = input.value.trim();

    if (!text) {
        return;
    }

    showMessage(text, true);
    sendMessage("CHAT", { text: text });
    input.value = "";
}

function showMessage(text, own) {
    const container = document.getElementById("messages");
    const message = document.createElement("div");

    message.className = own ? "message own" : "message";
    message.innerText = text;

    container.appendChild(message);
    container.scrollTop = container.scrollHeight;
}

function showToast(message, icon = "🛒") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = "toast-notification";
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;

    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function shareRoom() {
    const url = window.location.href;

    if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => {
            alert("تم نسخ رابط الغرفة");
        });
    } else {
        prompt("انسخ الرابط:", url);
    }
}

function leaveRoom() {
    sendMessage("LEAVE", {});
    closePeer();

    if (stompClient) {
        stompClient.deactivate();
    }

    window.location.href = "/";
}

function closePeer() {
    if (peerConnection) {
        peerConnection.close();
        peerConnection = null;
    }

    const remoteVideo = document.getElementById("remoteVideo");
    remoteVideo.srcObject = null;
}