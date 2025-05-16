function getHTML(problem) {
  const date = new Date(problem.problemDeadline);
  const shorterDate = `${date.toLocaleDateString()}`;
  return `
    <div class="subject_container" id="${problem.id}">
        <h2>${problem.problemShortDescription}</h2>
        <h3>Deadline: ${shorterDate}</h3>
        <p>Detailed description: <a href="../uploads/${problem.problemDescription}">${problem.problemDescription}</a></p>
        <button class="delete_button" onclick="deleteProblem('${problem.id}')">Delete</button>
    </div>
`;
}

document.getElementById('create_problem_form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const subjectCode = document.getElementById('subject_code_header').textContent;
  const problemShortDescription = document.getElementById('problem_short_description').value;
  const problemDeadline = document.getElementById('problem_deadline').value;
  const problemDescription = document.getElementById('problem_description').files[0];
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
      // location.reload();
      const htmlString = getHTML({
        id: data2.id,
        problemShortDescription,
        problemDeadline,
        problemDescription: data2.fileName,
      });
      document.getElementById('subject_list').insertAdjacentHTML('beforeend', htmlString);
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
