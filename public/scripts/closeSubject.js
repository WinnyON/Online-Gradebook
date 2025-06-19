function closeSubject(subjectCode) {
  if (!subjectCode) {
    return;
  }
  const url = `/api/subjects/${subjectCode}/close`;
  fetch(url, {
    method: 'POST',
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
