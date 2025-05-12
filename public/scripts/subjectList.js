// eslint-disable-next-line no-unused-vars
function deleteSubject(id) {
  const data = {
    code: id,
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
        document.getElementById(id).remove();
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
}
