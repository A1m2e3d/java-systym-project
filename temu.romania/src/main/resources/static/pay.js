function showCardFields() {
    document.getElementById('paymentOptionsSection').style.display = 'none';
    document.getElementById('cardFieldsSection').style.display = 'block';
}

function processCardPayment() {
    const cardNum = document.getElementById('cardNumber').value.trim();
    const expiry = document.getElementById('cardExpiry').value.trim();
    const cvv = document.getElementById('cardCvv').value.trim();

    if (cardNum.length < 16 || !expiry || cvv.length < 3) {
        alert("Vă rugăm să introduceți datele valide ale cardului!");
        return;
    }

    sendOrderToBackend('card');
}

function sendOrderToBackend(paymentMethodType) {
    fetch('http://localhost:8080/api/order/pay-and-checkout', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            paymentMethod: paymentMethodType
        })
    })
        .then(response => response.text())
        .then(data => {
            alert(data);
            location.reload();
        })
        .catch(error => {
            console.error('Erore:', error);
            alert("A apărut o eroare la conexiunea cu serverul.");
        });
}