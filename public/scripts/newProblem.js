document.getElementById('create_problem_form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const subjectCode = document.getElementById('subject_code').value;
  const problemShortDescription = document.getElementById('problem_short_description').value;
  const problemDeadline = document.getElementById('problem_deadline').value;
  const problemDescription = document.getElementById('problem_description').files[0];

  if (!subjectCode || !problemShortDescription || !problemDeadline || !problemDescription) {
    alert('The subject code, the problem description and the deadline cannot be empty!');
    return;
  }

  //   const data = {
  //     code: subjectCode,
  //     shortDescription: problemShortDescription,
  //     deadline: problemDeadline,
  //   };

  const data = new FormData();
  data.append('problemDescription', problemDescription);
  data.append('code', subjectCode);
  data.append('problemShortDescription', problemShortDescription);
  data.append('deadline', problemDeadline);

  const url = 'http://127.0.0.1:8080/api/problems';

  try {
    console.log(data);
    const resp = await fetch(url, {
      method: 'POST',
      body: data,
    });
    const data2 = await resp.json();
    if (resp.ok) {
      alert('Problem added successfully!');
      document.getElementById('create_problem_form').reset();
    }
    if (data2.error) {
      alert(data2.error);
    }
  } catch (error) {
    console.error(`Error: ${error}`);
  }

  // fetch(url, {
  //   method: 'POST',
  //   body: data,
  // })
  //   .then((resp) => {
  //     if (resp.ok) {
  //       alert('Problem added successfully!');
  //     }
  //     return resp.json();
  //   })
  //   .then((resp) => {
  //     if (resp.error) {
  //       alert(resp.error);
  //     }
  //   })
  //   .catch((error) => {
  //     console.error(`Error: ${error}`);
  //   });
});
