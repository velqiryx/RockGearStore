const bagDrawer = document.getElementById('cart-drawer');
const bagList = document.getElementById('bag-list');
const bagCount = document.getElementById('cart-count');
const bagTotal = document.getElementById('bag-total');
const tgOrderBtn = document.getElementById('tg-order-btn');

let bag = new Array();

document.getElementById('cart-toggle').addEventListener('click', () => bagDrawer.classList.add('open'));
document.getElementById('close-cart').addEventListener('click', () => bagDrawer.classList.remove('open'));

function renderBag() {
    bagCount.textContent = bag.length;
    if (bag.length === 0) {
        bagList.innerHTML = '<li class="empty">Your bag is currently empty.</li>';
        bagTotal.textContent = '0 €';
        return;
    }
    let sum = 0;
    bagList.innerHTML = bag.map((item, idx) => {
        sum += item.price;
        return `
            <li class="bag-item">
                <span>${item.name}</span>
                <div>
                    <strong>${item.price} €</strong>
                    <button class="del-btn" onclick="removeBagItem(${idx})">✕</button>
                </div>
            </li>
        `;
    }).join('');
    bagTotal.textContent = `${sum.toLocaleString()} €`;
    const msg = `Hi! Order from RockGear Audio: ${bag.map(i => i.name).join(', ')} — Total: ${sum} EUR`;
    tgOrderBtn.href = `https://t.me{encodeURIComponent(msg)}`;
}

window.removeBagItem = function(idx) {
    bag.splice(idx, 1);
    renderBag();
};

const toneBtn = document.getElementById('tone-test-btn');
const eqBars = document.getElementById('eq-bars');

toneBtn.addEventListener('click', () => {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const notes = new Array(164.81, 220.00, 293.66, 392.00, 493.88, 659.25);
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
            gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.08 + 1.1);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(ctx.currentTime + i * 0.08);
            osc.stop(ctx.currentTime + i * 0.08 + 1.1);
        });

        eqBars.classList.add('playing');
        toneBtn.textContent = '🔊 Playing Chord...';

        setTimeout(() => {
            eqBars.classList.remove('playing');
            toneBtn.textContent = '▶ Test Amp Tone';
        }, 1400);
    } catch (e) {}
});

document.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        bag.push({ name: btn.dataset.name, price: Number(btn.dataset.price) });
        renderBag();
        bagDrawer.classList.add('open');
    });
});

document.getElementById('add-featured-bundle').addEventListener('click', () => {
    bag.push({ name: 'Prague Shredder Pack (−10%)', price: 1638 });
    renderBag();
    bagDrawer.classList.add('open');
});

const rigTotalEl = document.getElementById('rig-total');
let currentRigTotal = 1638;

function updateRig() {
    let raw = 0;
    document.querySelectorAll('.rig-card.active').forEach(opt => {
        raw += Number(opt.dataset.price);
    });
    currentRigTotal = Math.round(raw * 0.9);
    rigTotalEl.textContent = `${currentRigTotal.toLocaleString()} €`;
}

document.querySelectorAll('.rig-card').forEach(opt => {
    opt.addEventListener('click', () => {
        const col = opt.closest('.rig-col');
        col.querySelectorAll('.rig-card').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        updateRig();
    });
});

document.getElementById('add-rig-btn').addEventListener('click', () => {
    const names = Array.from(document.querySelectorAll('.rig-card.active')).map(o => o.dataset.name);
    bag.push({ name: `Custom Rig: ${names.join(' + ')} (−10%)`, price: currentRigTotal });
    renderBag();
    bagDrawer.classList.add('open');
});

const tabs = document.querySelectorAll('.tab');
const items = document.querySelectorAll('.product');

tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const filter = tab.dataset.filter;
        items.forEach(card => {
            card.style.display = (filter === 'all' || card.dataset.cat === filter) ? 'flex' : 'none';
        });
    });
});
