(() => {
  'use strict';

  const defaultApprovedReviews = [
    {
      name: 'Rajesh Nair',
      company: 'Enterprise Logistics Ltd.',
      rating: 5,
      comment: 'Datta Guru Tech Solution handled our data-center maintenance and cloud setup seamlessly. Highly reliable and proactive support.',
      date: 'October 2026',
    },
    {
      name: 'Pooja Kulkarni',
      company: 'Fintech Assurance Partners',
      rating: 5,
      comment: 'Exceptional cybersecurity and ISO 27001 advisory. Shashank and his team helped us identify critical gaps and remediate them on time.',
      date: 'September 2026',
    },
    {
      name: 'Amitabh Sen',
      company: 'Zenith Global Systems',
      rating: 5,
      comment: 'We engaged their L3 Network Engineers for firewall configuration and high-availability routing. Quick turnaround and deep domain expertise.',
      date: 'August 2026',
    },
  ];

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

    let reviews = [];
    try {
      const res = await fetch('/api/reviews');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.reviews) && data.reviews.length > 0) {
          reviews = data.reviews;
        }
      }
    } catch {
      // Fallback to initial verified reviews
    }

    if (reviews.length === 0) {
      reviews = defaultApprovedReviews;
    }

    listEl.innerHTML = reviews
      .map((rev) => {
        const stars = renderStars(rev.rating);
        const name = escapeHtml(rev.name);
        const company = rev.company ? escapeHtml(rev.company) : '';
        const comment = escapeHtml(rev.comment);
        const dateStr = rev.created_at
          ? new Date(rev.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
          : (rev.date || 'Verified Client');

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
            <span class="review-badge">✔ Verified Client</span>
          </div>
        </article>`;
      })
      .join('');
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
