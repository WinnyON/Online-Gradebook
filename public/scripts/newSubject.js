document.getElementById('create_subject_form').addEventListener('submit', (e) => {
  e.preventDefault();
  const subjectCode = document.getElementById('subject_code').value;
  const subjectDescription = document.getElementById('subject_description').value;
  const username = document.getElementById('subject_user_select').value;

  if (!subjectCode || !subjectDescription || !username) {
    alert('The subject code and description cannot be empty!');
    return;
  }

  const data = {
    code: subjectCode,
    description: subjectDescription,
    username,
  };
  const url = 'http://127.0.0.1:8080/api/subjects';

  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
    .then((resp) => {
      if (resp.ok) {
        alert('Subject created successfully!');
        document.getElementById('create_subject_form').reset();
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
