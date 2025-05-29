function logout() {
  const url = '/api/logout';
  fetch(url, {
    method: 'POST',
  })
    .then((resp) => {
      if (resp.ok) {
        window.location.href = '/';
      }
    })
    .catch((error) => {
      console.error(`Error: ${error}`);
    });
}

const logoutButton = document.getElementById('logout');
if (logoutButton) {
  logoutButton.addEventListener('onclick', logout);
}
