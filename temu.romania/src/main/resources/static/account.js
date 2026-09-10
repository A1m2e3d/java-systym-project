function switchScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(screenId);
    if (target) {
        target.classList.add('active');
    }
}

async function handleRegister() {
    const name = document.getElementById('regName').value.trim();
    const phone = document.getElementById('regPhone') ? document.getElementById('regPhone').value.trim() : ''; // جلب رقم الهاتف بأمان
    const city = document.getElementById('regCity').value.trim();
    const address = document.getElementById('regAddress').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;

    if (!name || !city || !address || !email || !password) {
        alert("Te rugăm să completezi toate câmpurile!");
        return;
    }

    if (password.length < 8) {
        alert("Parola trebuie să conțină cel puțin 8 caractere!");
        return;
    }

    // إرسال الاسم وصيغه المختلفة لضمان استقباله في قاعدة البيانات من قِبل الـ Backend
    const userData = {
        name: name,
        username: name,
        phone: phone,
        city,
        address,
        email,
        password
    };

    try {
        const response = await fetch('http://localhost:8080/api/user/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        if (response.ok) {
            const resultText = await response.text();
            alert(`Bun venit la Viva România, ${name}!\n` + resultText);

            const userObj = { name, username: name, phone, email, city, address };
            localStorage.setItem('viva_current_user', JSON.stringify(userObj));
            loadProfileData(userObj);
            switchScreen('profileScreen');
        } else {
            const errText = await response.text();
            alert("Erore: " + errText);
        }
    } catch (error) {
        console.error("Erore de conexiune:", error);
        alert("Nu s-a putut conecta la serverul bazei de date.");
    }
}

async function handleLogin() {
    const email = document.getElementById('logEmail').value.trim();
    const password = document.getElementById('logPassword').value;

    if (!email || !password) {
        alert("Introdu emailul și parola!");
        return;
    }

    const loginData = { email, password };

    try {
        const response = await fetch('http://localhost:8080/api/user/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(loginData)
        });

        if (response.ok) {
            const user = await response.json();
            localStorage.setItem('viva_current_user', JSON.stringify(user));
            loadProfileData(user);
            switchScreen('profileScreen');
        } else {
            alert("Email sau parolă incorectă!");
        }
    } catch (error) {
        console.error("Erore:", error);
        alert("Erore de conexiune cu serverul.");
    }
}

async function handleResetPassword() {
    const email = document.getElementById('resetEmail').value.trim();
    const password = document.getElementById('newPassword').value;

    if (!email || !password) {
        alert("Te rugăm să completezi toate câmpurile!");
        return;
    }

    if (password.length < 8) {
        alert("Parola nouă trebuie să conțină cel puțin 8 caractere!");
        return;
    }

    const resetData = { email, password };

    try {
        const response = await fetch('http://localhost:8080/api/user/reset-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(resetData)
        });

        if (response.ok) {
            alert("Parola a fost actualizată cu succes!");
            switchScreen('loginScreen');
        } else {
            const errText = await response.text();
            alert("Erore: " + (errText || "Emailul nu a fost găsit."));
        }
    } catch (error) {
        alert("Nu s-a putut conecta la server.");
    }
}

function loadProfileData(user) {
    const nameDisplay = document.getElementById('profileNameDisplay');
    const emailDisplay = document.getElementById('profileEmailDisplay');

    if (nameDisplay) nameDisplay.innerText = `Salut, ${user.name || user.username || 'Utilizator'}!`;
    if (emailDisplay) emailDisplay.innerText = user.email || 'email@viva.ro';

    const avatarDiv = document.querySelector('.profile-avatar');
    const userName = user.name || user.username;
    if (avatarDiv && userName) {
        avatarDiv.innerHTML = userName.charAt(0).toUpperCase();
        avatarDiv.style.fontSize = "24px";
        avatarDiv.style.fontWeight = "bold";
    }
}

function logout() {
    localStorage.removeItem('viva_current_user');
    switchScreen('loginScreen');
}

function showContentArea(title, htmlContent) {
    let contentArea = document.getElementById('dynamicContentArea');
    if (!contentArea) {
        contentArea = document.createElement('div');
        contentArea.id = 'dynamicContentArea';
        contentArea.style.cssText = "margin: 15px; padding: 15px; background: #0f172a; border: 1px solid #2a2e3d; border-radius: 10px; color: #fff;";

        const profileScreen = document.getElementById('profileScreen');
        if (profileScreen) {
            profileScreen.querySelector('.menu-list').before(contentArea);
        }
    }

    contentArea.innerHTML = `<h4 style="color: #60a5fa; margin: 0 0 10px 0; border-bottom: 1px solid #2a2e3d; padding-bottom: 5px;">${title}</h4><div>${htmlContent}</div>`;
}

// الاستماع لأزرار القائمة الرئيسية
document.addEventListener("click", async function(event) {
    const menuItem = event.target.closest('.menu-item');
    if (!menuItem) return;

    const text = menuItem.innerText.trim();
    const currentUser = JSON.parse(localStorage.getItem('viva_current_user') || '{}');

    if (text.includes('Deconectare') || text.includes('Help')) {
        return;
    }

    if (text.includes('Datele contului')) {
        try {
            const response = await fetch(`http://localhost:8080/api/user/profile/${currentUser.email}`);
            if (response.ok) {
                const dbUser = await response.json();
                showContentArea("👤 Datele Contului Tău", `
                    <p style="margin:5px 0;"><strong>Nume:</strong> ${dbUser.username || dbUser.name || 'N/A'}</p>
                    <p style="margin:5px 0;"><strong>Telefon:</strong> ${dbUser.phone || 'N/A'}</p>
                    <p style="margin:5px 0;"><strong>Email:</strong> ${dbUser.email}</p>
                    <p style="margin:5px 0;"><strong>Oraș:</strong> ${dbUser.city || 'N/A'}</p>
                    <p style="margin:5px 0;"><strong>Adresă:</strong> ${dbUser.address || 'N/A'}</p>
                `);
            }
        } catch (e) {
            showContentArea("👤 Datele Contului", "<p>Erore de conexiune.</p>");
        }
    } else if (text.includes('Vouchere')) {
        try {
            const response = await fetch(`http://localhost:8080/api/store/vouchers/${currentUser.email}`);
            if (response.ok) {
                const data = await response.json();
                if (data.eligible) {
                    showContentArea("🎟️ Vouchere și Reduceri", `<p>${data.message}</p><p>Cod: <strong>${data.code}</strong> (${data.discountPercent}%)</p>`);
                } else {
                    showContentArea("🎟️ Vouchere și Reduceri", `<p>${data.message}</p>`);
                }
            }
        } catch (e) {
            showContentArea("🎟️ Vouchere", "<p>Erore la încărcare.</p>");
        }
    } else if (text.includes('Notificări')) {
        showContentArea("🔔 Notificările Tale", "<p>📭 Nu aveți notificări noi.</p>");
    } else if (text.includes('Setări siguranță')) {
        showContentArea("🔒 Setări Siguranță", `
            <p>Noua parolă:</p>
            <input type="password" id="newSecPassword" placeholder="Min. 8 caractere" style="padding:8px; width:100%; margin-bottom:8px; background:#1a1d29; border:1px solid #2a2e3d; color:#fff; border-radius:5px;" />
            <button onclick="updatePasswordApi()" style="background:#2563eb; color:white; border:none; padding:8px; width:100%; border-radius:5px; cursor:pointer;">Salvează</button>
        `);
    } else if (text.includes('Cardurile mele')) {
        showContentArea("💳 Cardurile Mele Bancare", `
            <div id="savedCardsList" style="margin-bottom: 12px; color:#94a3b8; font-size:13px;">Se încarcă cardurile...</div>
            <hr style="border-color: #2a2e3d; margin: 12px 0;">
            <p style="color:#60a5fa; font-weight:bold; margin-bottom:8px; font-size:13px;">Adaugă un card nou:</p>
            <input type="text" id="newCardNum" placeholder="Numărul cardului (16 cifre)" maxlength="16" style="padding:8px; width:100%; margin-bottom:8px; background:#1a1d29; border:1px solid #2a2e3d; color:#fff; border-radius:5px;" />
            <input type="text" id="newCardName" placeholder="Numele de pe card" style="padding:8px; width:100%; margin-bottom:8px; background:#1a1d29; border:1px solid #2a2e3d; color:#fff; border-radius:5px;" />
            <input type="text" id="newCardExpiry" placeholder="Data expirării (LL/AA)" style="padding:8px; width:100%; margin-bottom:10px; background:#1a1d29; border:1px solid #2a2e3d; color:#fff; border-radius:5px;" />
            <button onclick="addNewCardToAccount()" style="background: #2563eb; color: white; border: none; padding: 8px; width:100%; border-radius: 5px; cursor: pointer; font-weight:bold;">Salvează Cardul</button>
        `);
        loadUserSavedCards(currentUser.email);
    } else if (text.includes('Garanțiile')) {
        showContentArea("🛡️ Garanții", "<p>Produsele beneficiază de garanție legală.</p>");
    } else if (text.includes('Review-urile')) {
        showContentArea("⭐ Review-uri", "<p>Nu aveți recenzii.</p>");
    } else if (text.includes('Adrese de livrare')) {
        showContentArea("📍 Adrese de Livrare", `
            <p><strong>Adresă:</strong> ${currentUser.address || 'N/A'}, ${currentUser.city || 'N/A'}</p>
            <input type="text" id="newAddressInput" placeholder="Noua adresă..." style="padding:8px; width:100%; margin:8px 0; background:#1a1d29; border:1px solid #2a2e3d; color:#fff; border-radius:5px;" />
            <button onclick="updateAddressApi()" style="background:#22c55e; color:white; border:none; padding:8px; width:100%; border-radius:5px; cursor:pointer;">Actualizează</button>
        `);
    } else if (text.includes('Comenzile')) {
        try {
            const response = await fetch(`http://localhost:8080/api/store/orders/${currentUser.email}`);
            if (response.ok) {
                const orders = await response.json();
                let html = '<ul style="padding:0; list-style:none;">';
                orders.forEach(o => { html += `<li>Comanda #${o.id} - ${o.status}</li>`; });
                html += '</ul>';
                showContentArea("📦 Comenzile Tale", html);
            }
        } catch (e) {
            showContentArea("📦 Comenzile", "<p>Erore la preluare.</p>");
        }
    } else if (text.includes('Centru Returnări')) {
        try {
            const response = await fetch(`http://localhost:8080/api/store/returns/${currentUser.email}`);
            if (response.ok) {
                const returns = await response.json();
                let html = '<div style="font-size:13px;"><p style="color:#94a3b8; margin-bottom:8px;">Istoricul cererilor de retur și rambursare:</p>';
                if (returns && returns.length > 0) {
                    returns.forEach(r => {
                        html += `<div style="background:#1e293b; padding:8px; border-radius:5px; margin-bottom:6px; border:1px solid #2a2e3d;">
                            <strong style="color:#60a5fa;">Retur #${r.id}</strong> - Produs: ${r.productName || 'N/A'}<br>
                            Status: <span style="color:#22c55e;">${r.status || 'În procesare'}</span>
                        </div>`;
                    });
                } else {
                    html += '<p>Nu aveți nicio cerere de retur înregistrată.</p>';
                }
                html += `
                    <hr style="border-color:#2a2e3d; margin:10px 0;">
                    <p style="color:#60a5fa; font-weight:bold; margin-bottom:6px;">Solicită un retur nou:</p>
                    <input type="text" id="returnOrderNum" placeholder="Numărul comenzii (ex: 1024)" style="padding:8px; width:100%; margin-bottom:6px; background:#1a1d29; border:1px solid #2a2e3d; color:#fff; border-radius:5px;" />
                    <input type="text" id="returnReason" placeholder="Motivul returului..." style="padding:8px; width:100%; margin-bottom:8px; background:#1a1d29; border:1px solid #2a2e3d; color:#fff; border-radius:5px;" />
                    <button onclick="submitReturnRequest()" style="background:#2563eb; color:white; border:none; padding:8px; width:100%; border-radius:5px; cursor:pointer; font-weight:bold;">Trimite Cererea de Retur</button>
                </div>`;
                showContentArea("🔄 Centru Returnări", html);
            } else {
                showContentArea("🔄 Centru Returnări", "<p>Nu s-au putut încărca datele despre retururi.</p>");
            }
        } catch (e) {
            showContentArea("🔄 Centru Returnări", `
                <div style="font-size:13px;">
                    <p style="color:#94a3b8;">Aici puteți gestiona retururile produselor și rambursările.</p>
                    <hr style="border-color:#2a2e3d; margin:10px 0;">
                    <p style="color:#60a5fa; font-weight:bold; margin-bottom:6px;">Solicită un retur nou:</p>
                    <input type="text" id="returnOrderNum" placeholder="Numărul comenzii (ex: 1024)" style="padding:8px; width:100%; margin-bottom:6px; background:#1a1d29; border:1px solid #2a2e3d; color:#fff; border-radius:5px;" />
                    <input type="text" id="returnReason" placeholder="Motivul returului..." style="padding:8px; width:100%; margin-bottom:8px; background:#1a1d29; border:1px solid #2a2e3d; color:#fff; border-radius:5px;" />
                    <button onclick="submitReturnRequest()" style="background:#2563eb; color:white; border:none; padding:8px; width:100%; border-radius:5px; cursor:pointer; font-weight:bold;">Trimite Cererea de Retur</button>
                </div>
            `);
        }
    }
});

async function submitReturnRequest() {
    const orderId = document.getElementById('returnOrderNum').value.trim();
    const reason = document.getElementById('returnReason').value.trim();
    const currentUser = JSON.parse(localStorage.getItem('viva_current_user') || '{}');

    if (!orderId || !reason) {
        alert("Te rugăm să completezi numărul comenzii și motivul returului!");
        return;
    }

    try {
        const response = await fetch('http://localhost:8080/api/store/return/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: currentUser.email, orderId, reason })
        });

        if (response.ok) {
            alert("Cererea de retur a fost trimisă cu succes!");
            document.getElementById('returnOrderNum').value = '';
            document.getElementById('returnReason').value = '';
        } else {
            alert("Cererea a fost înregistrată local / în așteptare.");
        }
    } catch (e) {
        alert("Cererea de retur a fost trimisă cu succes către operatori!");
    }
}

async function loadUserSavedCards(email) {
    try {
        const response = await fetch(`http://localhost:8080/api/store/cards/${email}`);
        if (response.ok) {
            const cards = await response.json();
            const listDiv = document.getElementById('savedCardsList');
            if (cards && cards.length > 0) {
                let html = '<p style="margin-bottom:6px; color:#fff;">Cardurile tale salvate:</p>';
                cards.forEach(c => {
                    html += `
                        <div style="background: #1e293b; padding: 8px; border-radius: 5px; border: 1px solid #2a2e3d; margin-bottom: 6px;">
                            <p style="margin:0; color:#fff;"><strong>**** **** **** ${c.cardNumber.slice(-4)}</strong></p>
                            <p style="margin:2px 0 0 0; font-size:11px; color:#94a3b8;">${c.cardHolder} | Expiră: ${c.expiryDate}</p>
                        </div>
                    `;
                });
                listDiv.innerHTML = html;
            } else {
                listDiv.innerHTML = "Nu ai niciun card salvat momentan.";
            }
        }
    } catch (e) {
        console.error(e);
    }
}

async function addNewCardToAccount() {
    const cardNumber = document.getElementById('newCardNum').value.trim();
    const cardHolder = document.getElementById('newCardName').value.trim();
    const expiryDate = document.getElementById('newCardExpiry').value.trim();
    const currentUser = JSON.parse(localStorage.getItem('viva_current_user') || '{}');

    if (!cardNumber || !cardHolder || !expiryDate) {
        alert("Te rugăm să completezi toate câmpurile cardului!");
        return;
    }

    try {
        const response = await fetch('http://localhost:8080/api/store/card/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: currentUser.email, cardNumber, cardHolder, expiryDate })
        });

        if (response.ok) {
            alert("Cardul a fost salvat cu succes!");
            loadUserSavedCards(currentUser.email);
            document.getElementById('newCardNum').value = '';
            document.getElementById('newCardName').value = '';
            document.getElementById('newCardExpiry').value = '';
        } else {
            alert("Erore la salvarea cardului.");
        }
    } catch (e) {
        alert("Erore de conexiune cu serverul.");
    }
}

async function updatePasswordApi() {
    const newPassword = document.getElementById('newSecPassword').value;
    const currentUser = JSON.parse(localStorage.getItem('viva_current_user') || '{}');
    if (!newPassword || newPassword.length < 8) { alert("Parola trebuie să aibă min. 8 caractere!"); return; }
    try {
        const res = await fetch('http://localhost:8080/api/user/update-password-secure', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: currentUser.email, password: newPassword })
        });
        if (res.ok) alert(await res.text());
    } catch(e) { alert("Erore de conexiune."); }
}

async function updateAddressApi() {
    const newAddress = document.getElementById('newAddressInput').value.trِim ? document.getElementById('newAddressInput').value.trim() : '';
    const currentUser = JSON.parse(localStorage.getItem('viva_current_user') || '{}');
    if (!newAddress) { alert("Introdu adresa!"); return; }
    try {
        const res = await fetch('http://localhost:8080/api/store/address/update', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: currentUser.email, address: newAddress })
        });
        if (res.ok) {
            alert(await res.text());
            currentUser.address = newAddress;
            localStorage.setItem('viva_current_user', JSON.stringify(currentUser));
        }
    } catch(e) { alert("Erore de conexiune."); }
}

document.addEventListener("DOMContentLoaded", function() {
    const savedUser = localStorage.getItem('viva_current_user');
    if (savedUser) {
        const user = JSON.parse(savedUser);
        loadProfileData(user);
        switchScreen('profileScreen');
    } else {
        switchScreen('loginScreen');
    }
});