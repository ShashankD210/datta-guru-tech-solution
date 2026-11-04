const list = document.querySelector('#news-list');
const status = document.querySelector('#news-status');
const refresh = document.querySelector('#news-refresh');

function formatDate(value) {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? 'Date unavailable' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function renderNews(data) {
  list.replaceChildren();
  if (!data.articles?.length) {
    const empty = document.createElement('p');
    empty.className = 'news-empty';
    empty.textContent = 'No news is available right now. Please try again shortly.';
    list.append(empty);
    return;
  }
  data.articles.forEach((article) => {
    const card = document.createElement('article');
    card.className = 'news-card';
    const meta = document.createElement('p');
    meta.className = 'news-meta';
    meta.textContent = `${article.source} · ${article.region} · ${formatDate(article.publishedAt)}`;
    const heading = document.createElement('h3');
    const link = document.createElement('a');
    link.href = article.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = article.title;
    heading.append(link);
    card.append(meta, heading);
    list.append(card);
  });
}

async function loadNews(forceRefresh = false) {
  refresh.disabled = true;
  status.textContent = 'Loading trusted feeds…';
  try {
    const response = await fetch(`/api/cyber-news${forceRefresh ? '?refresh=1' : ''}`, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('News service unavailable');
    const data = await response.json();
    return showNewsData(data);
  } catch {
    try {
      const response = await fetch('cyber-news-feed.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('Snapshot unavailable');
      return showNewsData(await response.json(), true);
    } catch {
      list.replaceChildren();
      const empty = document.createElement('p');
      empty.className = 'news-empty';
      empty.textContent = 'Cybersecurity news feeds are temporarily unavailable. Please try again later.';
      list.append(empty);
      status.textContent = 'News service unavailable';
    }
  } finally {
    refresh.disabled = false;
  }
}

function showNewsData(data, snapshot = false) {
  renderNews(data);
  const available = data.sources?.filter((source) => source.available).length || 0;
  status.textContent = `${snapshot ? 'Preview snapshot from ' : 'Updated '}${formatDate(data.updatedAt)} · ${available} source${available === 1 ? '' : 's'} available`;
}

refresh.addEventListener('click', () => loadNews(true));
loadNews();
