document.getElementById('delete_subject_form').addEventListener('submit', (e) => {
  e.preventDefault();
  const subjectCode = document.getElementById('subject_code').value;

  if (subjectCode === '') {
    alert('The subject code cannot be empty!');
    return;
  }

  const data = {
    code: subjectCode,
  };

  const url = 'http://127.0.0.1:8080/api/delete_subject';

  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
    .then((resp) => {
      if (resp.ok) {
        alert('Subject deleted successfully!');
        document.getElementById('delete_subject_form').reset();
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
