function handleInvite(subjectCode, response) {
  if (!subjectCode) {
    return;
  }
  const data = {
    subjectCode,
    response,
  };
  const url = '/api/invites';
  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
    .then((resp) => {
      if (resp.ok) {
        document.getElementById(subjectCode).remove();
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
handleInvite();
