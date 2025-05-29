document.getElementById('login_form').addEventListener('submit', (e) => {
  e.preventDefault();
  const password = document.getElementById('password').value;
  const username = document.getElementById('username').value;

  if (!password || !username) {
    alert('The fields cannot be empty!');
    return;
  }

  const data = {
    username,
    password,
  };

  const url = '/api/login';

  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
    .then((resp) => {
      if (resp.ok) {
        document.getElementById('login_form').reset();
        window.location.href = '/';
      }
      return resp.json();
    })
    .then((resp) => {
      if (resp.error) {
        alert(resp.error);
      }
    })
    .catch((error) => {
      console.error(`Error: ${error}`);
    });
});
