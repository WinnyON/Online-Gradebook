document.getElementById('create_user_form').addEventListener('submit', (e) => {
  e.preventDefault();
  const password = document.getElementById('password').value;
  const username = document.getElementById('username').value;
  const fullName = document.getElementById('full_name').value;

  if (!password || !username || !fullName) {
    alert('The fields cannot be empty!');
    return;
  }

  const data = {
    username,
    password,
    fullName,
  };

  const url = '/api/register';

  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
    .then((resp) => {
      if (resp.ok) {
        alert('User created successfully!');
        document.getElementById('create_user_form').reset();
        window.location.href = '/login';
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
