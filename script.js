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

        const primeiraLetra =
            blog.titulo.charAt(0).toUpperCase();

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

        let html = `
            <a href="${blog.url}" target="_blank">
                ${blog.titulo}
            </a>

            <span class="url">${blog.url}</span>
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
                    <a href="${blog.arquivo}" target="_blank" rel="noopener noreferrer" class="arquivo-link">
                        Ver no Arquivo.pt
                    </a>
                </span>
            `;

        }

        row.innerHTML = html;

        directory.appendChild(row);

    });

}

search.addEventListener("input", () => {

    const termo = search.value.toLowerCase();

    const filtrados = blogs.filter(blog =>

        (blog.titulo || "").toLowerCase().includes(termo) ||
        (blog.url || "").toLowerCase().includes(termo) ||
        (blog.urlsapo || "").toLowerCase().includes(termo)

    );

    renderizar(filtrados);

});

// Sugestões de leitura automáticas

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
    container.innerHTML = "<p>Sem sugestões disponíveis.</p>";
    return;
  }

  container.innerHTML = data.items.map(post => {

    const texto = post.description
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .substring(0, 250);

    return `
      <article class="highlight-card">

        <h3>
          <a href="${post.link}" target="_blank" rel="noopener">
            ${post.title}
          </a>
        </h3>

        <p class="highlight-excerpt">
          ${texto}...
        </p>

        <a
          class="read-more"
          href="${post.link}"
          target="_blank"
          rel="noopener"
        >
          Ler mais →
        </a>

      </article>
    `;
  }).join("");

})
.catch(error => {
  console.error(error);

  document.getElementById("highlights-feed").innerHTML =
    "<p>Não foi possível carregar os destaques.</p>";
});
