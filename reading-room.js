const bookSearchForm = document.querySelector('#book-search');
const bookQuery = document.querySelector('#book-query');
const bookSearchButton = bookSearchForm.querySelector('button');
const bookStatus = document.querySelector('#book-status');
const bookResults = document.querySelector('#book-results');

function createBookCard(book) {
    const card = document.createElement('li');
    card.className = 'book-result';

    const title = document.createElement('h3');
    if (typeof book.key === 'string' && /^\/works\/OL\d+W$/.test(book.key)) {
        const link = document.createElement('a');
        link.href = new URL(book.key, 'https://openlibrary.org').href;
        link.textContent = book.title;
        title.append(link);
    } else {
        title.textContent = book.title;
    }

    const details = document.createElement('p');
    const authors = Array.isArray(book.author_name) && book.author_name.length
        ? book.author_name.join(', ')
        : 'Author not listed';
    const year = Number.isInteger(book.first_publish_year)
        ? ` · First published ${book.first_publish_year}`
        : '';
    details.textContent = authors + year;
    card.append(title, details);
    return card;
}

bookSearchForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (bookSearchButton.disabled) return;

    const query = bookQuery.value.trim();
    if (!query) {
        bookStatus.textContent = 'Enter a book title, author, or topic to search.';
        bookQuery.focus();
        return;
    }

    bookSearchButton.disabled = true;
    bookResults.replaceChildren();
    bookStatus.textContent = 'Searching Open Library…';

    const endpoint = new URL('https://openlibrary.org/search.json');
    endpoint.searchParams.set('q', query);
    endpoint.searchParams.set('limit', '6');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
        const response = await fetch(endpoint, { signal: controller.signal });
        if (!response.ok) throw new Error(`Open Library returned ${response.status}`);

        const { docs } = await response.json();
        const books = docs.filter((book) => typeof book.title === 'string' && book.title.trim());
        bookResults.append(...books.map(createBookCard));
        bookStatus.textContent = books.length
            ? `Showing ${books.length} ${books.length === 1 ? 'book' : 'books'} for “${query}”.`
            : `No books found for “${query}”. Try a different title, author, or topic.`;
    } catch {
        bookStatus.textContent = 'Book results are unavailable right now. Please try again.';
    } finally {
        clearTimeout(timeout);
        bookSearchButton.disabled = false;
    }
});
