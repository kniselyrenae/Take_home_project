const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const moviesGrid = document.getElementById("moviesGrid");
const resultsInfo = document.getElementById("resultsInfo");
const sortSelect = document.getElementById("sortSelect");
let currentResults = [];

function renderShows(results) {
  moviesGrid.innerHTML = results
    .map(({ show }) => {
      const poster =
        show.image && show.image.medium
          ? `<img class="movie-card__img" src="${show.image.medium}" alt="${show.name}">`
          : `<div class="movie-card__poster-placeholder">Image<br />Not Available</div>`;
      const year = show.premiered ? show.premiered.slice(0, 4) : "Unknown";

      return `
      <div class="movie-card">
        ${poster}
        <h2 class="movie-card__title">${show.name}</h2>
        <p class="movie-card__year">${show.status || "Unknown"} — ${year}</p>
      </div>`;
    })
    .join("");
}

function sortShows(results, sortOrder) {
  const sortedResults = [...results];

  if (sortOrder === "a-z" || sortOrder === "z-a") {
    const direction = sortOrder === "a-z" ? 1 : -1;
    return sortedResults.sort(
      (a, b) => direction * a.show.name.localeCompare(b.show.name),
    );
  }

  if (sortOrder === "newest" || sortOrder === "oldest") {
    const direction = sortOrder === "newest" ? -1 : 1;
    return sortedResults.sort((a, b) => {
      const dateA = a.show.premiered || "";
      const dateB = b.show.premiered || "";

      if (!dateA) return dateB ? 1 : 0;
      if (!dateB) return -1;
      return direction * dateA.localeCompare(dateB);
    });
  }

  return sortedResults;
}

function showSpinner() {
  moviesGrid.innerHTML = `
    <div class="loading-spinner">
      <i class="fa-solid fa-spinner fa-spin"></i>
    </div>
  `;
}

function searchShows(query) {
  showSpinner();
  const spinnerStartedAt = Date.now();

  fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`TVMaze request failed: ${response.status}`);
      }

      return response.json();
    })
    .then((results) => {
      const spinnerDuration = Date.now() - spinnerStartedAt;
      const remainingSpinnerTime = Math.max(0, 300 - spinnerDuration);

      return new Promise((resolve) => {
        setTimeout(() => resolve(results), remainingSpinnerTime);
      });
    })
    .then((results) => {
      currentResults = results;
      if (results.length === 0) {
        moviesGrid.innerHTML = `<p class="no-results">No shows found. Try another search.</p>`;
      } else {
        renderShows(sortShows(currentResults, sortSelect.value));
      }
      resultsInfo.textContent = `Showing: ${query}`;
    })
    .catch((error) => {
      console.error("Could not load shows:", error);
      moviesGrid.textContent = "Unable to load shows. Please try again.";
    });
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();

  if (query) {
    searchShows(query);
  }
});

sortSelect.addEventListener("change", () => {
  renderShows(sortShows(currentResults, sortSelect.value));
});

searchShows("Rick");
