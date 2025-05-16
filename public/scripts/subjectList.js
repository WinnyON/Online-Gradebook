// eslint-disable-next-line no-unused-vars
function deleteSubject(id) {
  const data = {
    code: id,
  };

  const url = '/api/delete_subject';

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

// eslint-disable-next-line no-unused-vars
function getDescription(id) {
  const url = `/api/subject_description/${id}`;

  fetch(url)
    .then(async (resp) => {
      const subjectData = await resp.json();
      if (resp.ok) {
        document.getElementById(id).innerText = subjectData.description;
      }
      return subjectData;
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
