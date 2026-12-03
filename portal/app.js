const profileNames = [
    "Fan de acción",
    "Cinéfilo de drama",
    "Familiar",
    "Comedia/Romance",
    "Ciencia ficción/Terror"
];

const genreByProfile = [
    "Accion",
    "Drama",
    "Familiar",
    "Comedia",
    "Ciencia ficcion"
];

const directors = [
    "Ana Torres",
    "Luis Ramirez",
    "Marta Silva",
    "Carlos Vega",
    "Elena Paredes"
];

const coverColors = [
    "linear-gradient(135deg, #bd3e64, #222b55)",
    "linear-gradient(135deg, #3c668a, #c65b4c)",
    "linear-gradient(135deg, #2f765d, #d0a349)",
    "linear-gradient(135deg, #7144a3, #c95e91)",
    "linear-gradient(135deg, #384c8a, #8d4c3e)"
];

let movies = [];
let users = [];
let interactions = [];

async function loadData() {
    try {
        const [movieText, userText, interactionText] = await Promise.all([
            fetch("../output/fase1/peliculas.csv").then(response => response.text()),
            fetch("../output/fase1/usuarios.csv").then(response => response.text()),
            fetch("../output/fase1/interacciones.csv").then(response => response.text())
        ]);

        movies = parseCSV(movieText).map(row => ({
            id: Number(row.pelicula_id),
            title: row.titulo,
            genre: row.genero,
            director: row.director,
            language: row.idioma,
            year: Number(row.anio),
            duration: Number(row.duracion),
            profile: Number(row.perfil_principal),
            sequel: Number(row.grupo_secuela)
        }));
        users = parseCSV(userText).map(row => ({
            id: Number(row.usuario_id),
            profile: Number(row.perfil_latente),
            name: row.nombre_perfil,
            language: row.idioma,
            age: Number(row.edad)
        }));
        interactions = parseCSV(interactionText).map(row => ({
            userId: Number(row.usuario_id),
            movieId: Number(row.pelicula_id),
            rating: Number(row.calificacion),
            time: Number(row.tiempo_visto_min),
            completion: Number(row.finalizacion),
            liked: row.gusto === "true"
        }));

        document.getElementById("dataset-status").textContent =
            `${users.length.toLocaleString("es")} usuarios · ${movies.length} películas`;
        document.getElementById("hero-users").textContent =
            users.length.toLocaleString("es");
        document.getElementById("hero-movies").textContent =
            movies.length.toLocaleString("es");
        generateRecommendations();
    } catch (error) {
        document.getElementById("dataset-status").textContent =
            "Datos no disponibles";
        console.error(error);
    }
}

function parseCSV(text) {
    const lines = text.trim().split(/\r?\n/);
    const headers = lines.shift().split(";").map(value => value.trim());
    return lines.map(line => {
        const values = line.split(";").map(value => value.trim());
        const row = {};
        headers.forEach((header, index) => {
            row[header] = values[index];
        });
        return row;
    });
}

function setupNavigation() {
    const titleMap = {
        inicio: "Bienvenido a StreamFlix",
        recomendador: "Recomendador interactivo",
        datos: "Datos y patrones",
        modelo: "Modelos de recomendación",
        resultados: "Resultados y validación",
        arquitectura: "Arquitectura tecnológica"
    };

    document.querySelectorAll(".nav-item").forEach(button => {
        button.addEventListener("click", () => {
            document.querySelectorAll(".nav-item").forEach(item =>
                item.classList.remove("active")
            );
            document.querySelectorAll(".view").forEach(view =>
                view.classList.remove("active")
            );
            button.classList.add("active");
            const view = button.dataset.view;
            document.getElementById(`view-${view}`).classList.add("active");
            document.getElementById("view-title").textContent = titleMap[view];
        });
    });

    document.querySelector("[data-open-recommender]").addEventListener("click", () => {
        document.querySelector('[data-view="recomendador"]').click();
    });
}

function setupControls() {
    const range = document.getElementById("interactions-range");
    range.addEventListener("input", () => {
        document.getElementById("interaction-value").textContent = range.value;
        const n = Number(range.value);
        document.getElementById("alpha-value").textContent =
            `${(n / (n + 30) * 100).toFixed(2)}%`;
    });
    document.getElementById("generate-button").addEventListener("generate",
        generateRecommendations);
    document.getElementById("generate-button").addEventListener("click",
        generateRecommendations);
}

function generateRecommendations() {
    if (!movies.length) return;

    const profile = Number(document.getElementById("profile-select").value);
    const language = document.getElementById("language-select").value;
    const interactionCount = Number(document.getElementById("interactions-range").value);
    const alpha = interactionCount === 0
        ? 0
        : interactionCount / (interactionCount + 30);

    const ranked = movies.map(movie => {
        const profileMatch = movie.profile === profile ? 1 : 0;
        const languageMatch = movie.language === language ? 1 : 0;
        const genreMatch = movie.genre === genreByProfile[profile] ? 1 : 0;
        const directorAffinity =
            movie.director === directors[profile] ? 0.7 : 0.15;

        const contentScore =
            profileMatch * 2.2
            + languageMatch * 1.2
            + genreMatch * 1.8
            + directorAffinity
            + (movie.duration >= 90 && movie.duration <= 150 ? 0.45 : 0);

        const collaborativeProxy =
            (profileMatch * 3.8)
            + (languageMatch * 1.1)
            + (genreMatch * 1.2)
            + ((movie.id % 7) / 20);

        const score =
            interactionCount === 0
                ? contentScore * 25 + languageMatch * 20
                : alpha * collaborativeProxy + (1 - alpha) * contentScore;

        const likedByTree =
            profileMatch === 1
            && (languageMatch === 1 || movie.duration >= 90);

        return {
            ...movie,
            score,
            likedByTree,
            profileMatch,
            languageMatch
        };
    }).sort((a, b) => b.score - a.score).slice(0, 10);

    renderRecommendations(ranked, profile, language, interactionCount);
}

function renderRecommendations(ranked, profile, language, interactionCount) {
    const grid = document.getElementById("recommendation-grid");
    grid.innerHTML = "";

    ranked.forEach((movie, index) => {
        const card = document.createElement("article");
        card.className = "movie-card";
        card.style.setProperty("--cover", coverColors[movie.profile]);
        card.innerHTML = `
            <span class="movie-rank">${index + 1}</span>
            <div class="movie-cover">
                <strong>${movie.title}</strong>
            </div>
            <div class="movie-info">
                <p>${movie.genre} · ${movie.year}</p>
                <span>${movie.likedByTree ? "RECOMENDADA" : "Candidata"}</span>
            </div>
        `;
        card.addEventListener("click", () =>
            openMovieModal(movie, profile, language, interactionCount)
        );
        grid.appendChild(card);
    });
    document.getElementById("recommendation-count").textContent =
        `${ranked.length} películas`;
}

function openMovieModal(movie, profile, language, interactionCount) {
    const alpha = interactionCount === 0
        ? 0
        : interactionCount / (interactionCount + 30);
    document.getElementById("modal-title").textContent = movie.title;
    document.getElementById("modal-reason").textContent =
        `El modelo la clasifica como ${movie.likedByTree ? "RECOMENDADA" : "CANDIDATA"}: `
        + `pertenece al perfil ${profileNames[profile]}, `
        + `${movie.profileMatch ? "coincide" : "no coincide"} con el perfil seleccionado `
        + `y ${movie.languageMatch ? "usa" : "no usa"} el idioma preferido.`;
    document.getElementById("modal-details").innerHTML = `
        <span>Género<br><strong>${movie.genre}</strong></span>
        <span>Idioma<br><strong>${movie.language}</strong></span>
        <span>Puntaje híbrido<br><strong>${movie.score.toFixed(4)}</strong></span>
        <span>Director<br><strong>${movie.director}</strong></span>
        <span>Duración<br><strong>${movie.duration} min</strong></span>
        <span>Peso colaborativo<br><strong>${(alpha * 100).toFixed(2)}%</strong></span>
    `;
    document.getElementById("movie-modal").classList.add("open");
    document.getElementById("movie-modal").setAttribute("aria-hidden", "false");
}

function setupModal() {
    const modal = document.getElementById("movie-modal");
    document.getElementById("close-modal").addEventListener("click",
        () => closeModal());
    modal.querySelector(".modal-backdrop").addEventListener("click",
        () => closeModal());
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeModal();
    });
}

function closeModal() {
    const modal = document.getElementById("movie-modal");
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
}

const results = [
    ["Baseline", 0.030839, 0.113201, 0.069530, 0.806884, 0.667703, 0.000000, 19.600000],
    ["Solo colaborativo", 0.029663, 0.107533, 0.065382, 0.755305, 0.611914, 0.096906, 59.000000],
    ["Solo contenido", 0.033779, 0.122611, 0.073285, 1.254674, 1.095023, 0.000475, 100.000000],
    ["Híbrido", 0.030999, 0.111574, 0.068684, 0.748379, 0.607145, 0.003017, 62.200000],
    ["Híbrido + árbol + recursión", 0.030572, 0.107897, 0.065822, 0.747700, 0.619488, 0.120399, 20.200000]
];

function renderResults() {
    const tbody = document.querySelector("#results-table tbody");
    tbody.innerHTML = results.map(row => `
        <tr class="${row[3] === Math.max(...results.map(item => item[3])) ? "best-row" : ""}">
            <td><strong>${row[0]}</strong></td>
            <td>${row[1].toFixed(6)}</td>
            <td>${row[2].toFixed(6)}</td>
            <td>${row[3].toFixed(6)}</td>
            <td>${row[4].toFixed(6)}</td>
            <td>${row[5].toFixed(6)}</td>
            <td>${row[6].toFixed(6)}</td>
            <td>${row[7].toFixed(2)}%</td>
        </tr>
    `).join("");

    renderBars("ndcg-chart", results.map(row => [row[0], row[3]]), 0.08);
    renderBars("rmse-chart", results.map(row => [row[0], row[4]]), 1.4);
}

function renderBars(containerId, values, maxValue) {
    const container = document.getElementById(containerId);
    container.innerHTML = values.map(([name, value]) => `
        <div class="bar-item">
            <span>${name.replace("Híbrido + árbol + recursión", "Híbrido ampliado")}</span>
            <div class="bar-track">
                <div class="bar-fill" style="width:${Math.min(100, value / maxValue * 100)}%"></div>
            </div>
            <strong>${value.toFixed(6)}</strong>
        </div>
    `).join("");
}

setupNavigation();
setupControls();
setupModal();
renderResults();
loadData();
