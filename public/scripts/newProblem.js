document.getElementById('create_problem_form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const subjectCode = document.getElementById('subject_code_header').textContent;
  const problemShortDescription = document.getElementById('problem_short_description').value;
  const problemDeadline = document.getElementById('problem_deadline').value;
  const problemDescription = document.getElementById('problem_description').files[0];
  console.log(subjectCode);
  if (!subjectCode || !problemShortDescription || !problemDeadline || !problemDescription) {
    alert('The subject code, the problem description and the deadline cannot be empty!');
    return;
  }

  const data = new FormData();
  data.append('problemDescription', problemDescription);
  data.append('code', subjectCode);
  data.append('problemShortDescription', problemShortDescription);
  data.append('deadline', problemDeadline);

  const url = '/api/problems';

  try {
    console.log(data);
    const resp = await fetch(url, {
      method: 'POST',
      body: data,
    });
    const data2 = await resp.json();
    if (resp.ok) {
      document.getElementById('create_problem_form').reset();
      location.reload();
    }
    if (data2.error) {
      alert(data2.error);
    }
  } catch (error) {
    console.error(`Error: ${error}`);
  }
});

// eslint-disable-next-line no-unused-vars
function deleteProblem(id) {
  if (!id) {
    return;
  }
  const url = `/api/delete_problem/${id}`;
  fetch(url, {
    method: 'DELETE',
  })
    .then(async (resp) => {
      if (resp.ok) {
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
