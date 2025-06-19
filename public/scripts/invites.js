function handleInvite(subjectCode, response) {
  if (!subjectCode) {
    return;
  }
  const data = {
    response,
  };
  const url = `/api/subjects/${subjectCode}/students`;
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
