(() => {
  'use strict';

  const form = document.getElementById('enquiry-form');
  if (!form) return;

  const status = document.getElementById('enquiry-status');
  const button = document.getElementById('submit-enquiry');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    button.disabled = true;
    status.textContent = 'Submitting your enquiry…';
    status.className = 'status-msg';

    const data = Object.fromEntries(new FormData(form).entries());
    data.consent = document.getElementById('enquiry-consent')?.checked || false;

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      let result = {};
      try {
        result = await response.json();
      } catch {}

      if (!response.ok) {
        throw new Error(result.error || 'Submission failed. Please try again.');
      }

      status.textContent = `Enquiry saved successfully! Your reference is ${result.reference}. Our team will contact you shortly.`;
      status.className = 'status-msg success';
      form.reset();
    } catch (err) {
      status.textContent = err.message || 'Unable to submit enquiry. Please contact us directly via email or phone.';
      status.className = 'status-msg error';
    } finally {
      button.disabled = false;
    }
  });
})();
