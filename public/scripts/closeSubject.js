function closeSubject(subjectCode) {
  if (!subjectCode) {
    return;
  }
  const data = {
    subjectCode,
  };
  const url = '/api/closeSubject';
  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
    .then((resp) => {
      if (resp.ok) {
        alert('Subject closed successfully!');
        location.reload();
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
closeSubject();
