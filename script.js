const directory = document.getElementById("directory");
const search = document.getElementById("search");
const alphabet = document.getElementById("alphabet");

let blogs = [];

fetch("blogs.json")
    .then(response => response.json())
    .then(data => {

        blogs = data.sort((a, b) =>
            a.titulo.localeCompare(b.titulo, "pt")
        );

        criarIndice();
        renderizar(blogs);

    });

function criarIndice() {

    const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

    letras.forEach(letra => {

        const link = document.createElement("a");

        link.href = "#" + letra;
        link.textContent = letra;

        alphabet.appendChild(link);

    });

}

function renderizar(lista) {

    directory.innerHTML = "";

    let letraAtual = "";

    lista.forEach(blog => {

const primeiraLetra = blog.titulo
    .charAt(0)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();


        if (primeiraLetra !== letraAtual) {

            letraAtual = primeiraLetra;

            const letra = document.createElement("div");

            letra.className = "letter";
            letra.id = letraAtual;
            letra.textContent = letraAtual;

            directory.appendChild(letra);

        }

const row = document.createElement("div");

row.className = "blog";

// Verificar se o blog tem URL
const urlPrincipal = blog.url?.trim() || "";

let html = `
    ${urlPrincipal
        ? `<a href="${urlPrincipal}" target="_blank" rel="noopener noreferrer">
               ${blog.titulo}
           </a>`
        : `<span class="blog-title">${blog.titulo}</span>`
    }

    ${blog.url ? `<span class="url">${blog.url}</span>` : ""}
`;

        if (blog.urlsapo) {

            html += `
                <span class="urlsapo">
                    Arquivo: ${blog.urlsapo}
                </span>
            `;

        }

        if (blog.arquivo) {

            html += `
                <span class="arquivo">
                    <a href="${blog.arquivo}"
                       class="arquivo-link"
                       target="_blank"
                       rel="noopener noreferrer">
                        Ver no Arquivo.pt
                    </a>
                </span>
            `;

        }

        row.innerHTML = html;

        directory.appendChild(row);

    });

}


// Pesquisa de blogs

search.addEventListener("input", () => {

    const termo = search.value.toLowerCase();

    const filtrados = blogs.filter(blog =>

        (blog.titulo || "").toLowerCase().includes(termo) ||
        (blog.url || "").toLowerCase().includes(termo) ||
        (blog.urlsapo || "").toLowerCase().includes(termo)

    );

    renderizar(filtrados);

});


// ========================================
// Sugestões de leitura automáticas
// ========================================

const feedUrl =
    "https://postodeescuta.blogspot.com/feeds/posts/default/-/blogs?alt=rss&max-results=3";

fetch(
    "https://api.rss2json.com/v1/api.json?rss_url=" +
    encodeURIComponent(feedUrl)
)
.then(response => response.json())
.then(data => {

    const container = document.getElementById("highlights-feed");

    if (!data.items || data.items.length === 0) {

        container.innerHTML =
            "<p>Sem sugestões disponíveis.</p>";

        return;
    }

    const cards = data.items.slice(0, 3).map(post => {

        const parser = new DOMParser();

        const doc = parser.parseFromString(
            post.description,
            "text/html"
        );

        const primeiroLink = doc.querySelector("a");

        if (!primeiroLink) {
            return "";
        }

        return `
            <article class="highlight-card">

                <h3>
                    <a href="${primeiroLink.href}"
                       target="_blank"
                       rel="noopener noreferrer">
                        ${primeiroLink.textContent}
                    </a>
                </h3>

            </article>
        `;

    }).join("");

    // Inserir apenas os cartões na grelha.
    // O link "Mais sugestões" está no index.html.

    container.innerHTML = cards;

})
.catch(error => {

    console.error(error);

    document.getElementById("highlights-feed").innerHTML =
        "<p>Não foi possível carregar as sugestões.</p>";

});
