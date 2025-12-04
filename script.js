fetch("https://dummyjson.com/products")
.then(res => res.json())
.then(data => {

    const produtos = data.products;
    const container = document.getElementById("produto-card");
    const btnCarregar = document.getElementById("btn-carregar");
    const search = document.getElementById("search");

    let exibidos = 0;
    let porPagina = 12;
    let carrinho = {};
    let totalCarrinho = 0;

    const contador = document.getElementById("cart-count");
    const modalQR = document.getElementById("modalQR");
    const qrcodeImg = document.getElementById("qr-img");
    const modalCarrinho = document.getElementById("modalCarrinho");
    const listaCarrinho = document.getElementById("lista-carrinho");
    const btnFinalizar = document.getElementById("btn-finalizar");

    function atualizarContador() {
        totalCarrinho = Object.values(carrinho).reduce((a, b) => a + b, 0);
        contador.textContent = totalCarrinho;
        contador.style.display = totalCarrinho > 0 ? "block" : "none";
    }

    function renderProduto(item) {
        return `
        <div class="card">
            <img src="${item.thumbnail}" alt="${item.title}">
            <h2>${item.title}</h2>
            <p>${item.description}</p>
            <div class="price">Preço: R$ ${item.price}</div>
            <div class="rating">Ranking: ${item.rating}</div>
            <button class="btn-comprar" data-id="${item.id}" data-price="${item.price}">Comprar</button>
            <div class="btn-container">
                <button class="btn-menos" data-id="${item.id}">−</button>
                <button class="btn-mais" data-id="${item.id}">+</button>
            </div>
        </div>`;
    }

    function carregarProdutos() {
        for (let i = exibidos; i < exibidos + porPagina; i++) {
            if (!produtos[i]) break;
            container.innerHTML += renderProduto(produtos[i]);
        }
        exibidos += porPagina;
    }

    carregarProdutos();

    document.addEventListener("click", function (e) {

        if (e.target.classList.contains("btn-mais")) {
            let id = e.target.getAttribute("data-id");
            carrinho[id] = (carrinho[id] || 0) + 1;
            atualizarContador();
        }

        if (e.target.classList.contains("btn-menos")) {
            let id = e.target.getAttribute("data-id");
            if (carrinho[id] > 0) carrinho[id]--;
            atualizarContador();
        }

        if (e.target.classList.contains("btn-comprar")) {
            atualizarQR();
        }
    });

    btnCarregar.addEventListener("click", carregarProdutos);

    document.querySelector(".cart-container").addEventListener("click", () => {
        listaCarrinho.innerHTML = "";
        let total = 0;

        Object.keys(carrinho).forEach(id => {
            if (carrinho[id] > 0) {
                let item = produtos.find(p => p.id == id);
                let subtotal = item.price * carrinho[id];
                total += subtotal;

                listaCarrinho.innerHTML += `
                    <p>${item.title} — <strong>${carrinho[id]} un.</strong> — R$ ${item.price} — <strong>Subtotal: R$ ${subtotal}</strong></p>
                `;
            }
        });

        document.getElementById("total-carrinho").textContent =
            `Total da compra: R$ ${total}`;

        modalCarrinho.style.display = "block";
    });

    document.getElementById("fecharCarrinho").onclick = () =>
        modalCarrinho.style.display = "none";

    document.getElementById("fecharQR").onclick = () =>
        modalQR.style.display = "none";

    function atualizarQR() {
        let total = 0;

        Object.keys(carrinho).forEach(id => {
            if (carrinho[id] > 0) {
                let item = produtos.find(p => p.id == id);
                total += carrinho[id] * item.price;
            }
        });

        if (total === 0) total = 1;

        qrcodeImg.src =
            `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=Pagamento R$ ${total}`;

        modalQR.style.display = "block";
    }

    btnFinalizar.addEventListener("click", () => {
        modalCarrinho.style.display = "none";
        atualizarQR();
    });

    search.addEventListener("input", () => {
        const texto = search.value.toLowerCase();
        container.innerHTML = "";

        produtos
            .filter(item => item.title.toLowerCase().includes(texto))
            .forEach(item => container.innerHTML += renderProduto(item));
    });

})
.catch(error => console.error("Erro ao carregar produtos", error));
