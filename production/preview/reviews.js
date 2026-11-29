(() => {
  'use strict';

  function renderStars(rating) {
    const r = Math.min(Math.max(parseInt(rating, 10) || 5, 1), 5);
    return '★'.repeat(r) + '☆'.repeat(5 - r);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  async function loadApprovedReviews() {
    const listEl = document.getElementById('reviews-list');
    if (!listEl) return;

    try {
      const res = await fetch('/api/reviews');
      if (!res.ok) throw new Error(`Review service returned ${res.status}.`);
      const data = await res.json();
      if (!Array.isArray(data.reviews)) throw new Error('Review service returned an invalid response.');

      if (data.reviews.length === 0) {
        listEl.textContent = 'No approved reviews are available yet.';
        listEl.classList.add('reviews-empty');
        listEl.setAttribute('aria-busy', 'false');
        return;
      }
      listEl.classList.remove('reviews-empty');
      listEl.innerHTML = data.reviews
        .map((rev) => {
        const stars = renderStars(rev.rating);
        const name = escapeHtml(rev.name);
        const company = rev.company ? escapeHtml(rev.company) : '';
        const comment = escapeHtml(rev.comment);
        const createdAt = rev.created_at ? new Date(rev.created_at) : null;
        const dateStr = createdAt && !Number.isNaN(createdAt.valueOf())
          ? createdAt.toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
          : 'Approved review';

        return `
        <article class="card review-card">
          <div class="review-header">
            <div class="review-stars" aria-label="${rev.rating} out of 5 stars">${stars}</div>
            <span class="review-date">${dateStr}</span>
          </div>
          <p class="review-comment">“${comment}”</p>
          <div class="review-author">
            <strong>${name}</strong>
            ${company ? `<span class="review-company">${company}</span>` : ''}
            <span class="review-badge">Approved review</span>
          </div>
        </article>`;
      })
      .join('');
      listEl.setAttribute('aria-busy', 'false');
    } catch (error) {
      console.error('Unable to load approved reviews:', error);
      listEl.textContent = 'Client reviews are temporarily unavailable. Please check back later.';
      listEl.classList.add('reviews-empty');
      listEl.setAttribute('aria-busy', 'false');
    }
  }

  function initReviewForm() {
    const form = document.getElementById('review-form');
    if (!form) return;

    const status = document.getElementById('review-status');
    const button = document.getElementById('submit-review');

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      button.disabled = true;
      status.textContent = 'Submitting your review…';
      status.className = 'status-msg';

      const formData = new FormData(form);
      const data = {
        name: formData.get('name')?.toString().trim() || '',
        company: formData.get('company')?.toString().trim() || '',
        email: formData.get('email')?.toString().trim() || '',
        rating: parseInt(formData.get('rating'), 10) || 5,
        comment: formData.get('comment')?.toString().trim() || '',
        consent: document.getElementById('review-consent')?.checked || false,
        website: formData.get('website')?.toString() || '',
      };

      try {
        const response = await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });

        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(result.error || 'Unable to submit review. Please try again.');
        }

        status.textContent = result.message || 'Thank you! Your review has been submitted and will appear once approved by our moderation team.';
        status.className = 'status-msg success';
        form.reset();
      } catch (err) {
        status.textContent = err.message || 'Unable to submit review at this time.';
        status.className = 'status-msg error';
      } finally {
        button.disabled = false;
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      loadApprovedReviews();
      initReviewForm();
    });
  } else {
    loadApprovedReviews();
    initReviewForm();
  }
})();
