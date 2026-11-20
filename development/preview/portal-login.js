for (const form of document.querySelectorAll('.portal-login-form')) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const status = form.querySelector('.status-msg');
    status.textContent = `The ${form.dataset.portalRole} portal authentication service is not connected in this release. No credentials were sent.`;
    status.className = 'status-msg error';
  });
}
