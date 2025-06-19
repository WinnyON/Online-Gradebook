function getHTML(problem) {
  const date = new Date(problem.problemDeadline);
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const formattedDateForInput = `${year}-${month}-${day}`;
  return `
      <div class="subject_container" id="${problem.id}">
        <label for="short_description_${problem.id}">Short Description:</label>
        <input type="text" name="short_description_${problem.id}" id="short_description_${problem.id}" value="${problem.problemShortDescription}">
        <label for="deadline_${problem.id}">Deadline:</label>
        <input type="date" id="deadline_${problem.id}" name="deadline_${problem.id}" required value="${formattedDateForInput}">
        <p>Detailed description: <a href="../uploads/${problem.problemDescription}">${problem.problemDescription}</a></p>
        <button class="delete_button" onclick="deleteProblem('${problem.id}')">Delete</button>
        <button class="update_button" onclick="updateProblem('${problem.id}')">Update</button>
      </div>
        `;
}

const createProblemForm = document.getElementById('create_problem_form');
if (createProblemForm) {
  createProblemForm.addEventListener('submit', async (e) => {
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
      const resp = await fetch(url, {
        method: 'POST',
        body: data,
      });
      const data2 = await resp.json();
      if (resp.ok) {
        document.getElementById('create_problem_form').reset();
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
}

function deleteProblem(id) {
  if (!id) {
    return;
  }
  const url = `/api/problems/${id}`;
  fetch(url, {
    method: 'DELETE',
  })
    .then((resp) => {
      if (resp.ok) {
        document.getElementById(id).remove();
      }
      return resp.json();
    })
    .then((resp) => {
      if (resp.error) {
        let errorDiv = document.getElementById(id).getElementsByClassName('error')[0];
        if (errorDiv) {
          errorDiv.textContent = resp.error;
        } else {
          errorDiv = document.createElement('div');
          errorDiv.className = 'error';
          errorDiv.textContent = resp.error;
          document.getElementById(id).appendChild(errorDiv);
        }
      }
    })
    .catch((error) => {
      console.error(`Error: ${error}`);
    });
}

deleteProblem();

function createStatistics(data) {
  return `
    <div class="statistics">
        <span>Min: ${data.min ?? '-'}</span><br>
        <span>Max: ${data.max ?? '-'}</span><br>
        <span>Average: ${data.avg ?? '-'}</span>
    </div>
  `;
}

async function showGradeStatistics(problemId) {
  if (!problemId) {
    return;
  }
  const statisticsDiv = document.getElementById(problemId).getElementsByClassName('statistics')[0];
  if (statisticsDiv) {
    statisticsDiv.remove();
    document.getElementById(`grade_statistics_${problemId}`).textContent = 'Show Grade Statistics';
    return;
  }
  const url = `/api/statistics?problemId=${problemId}`;
  const resp = await fetch(url);
  const data = await resp.json();
  if (resp.ok) {
    const html = createStatistics(data);
    document.getElementById(problemId).insertAdjacentHTML('beforeend', html);
    document.getElementById(`grade_statistics_${problemId}`).textContent = 'Hide Grade Statistics';
  } else {
    const html = `<div class="statistics">There was an error: ${data.error}</div>`;
    document.getElementById(problemId).insertAdjacentHTML('beforeend', html);
  }
}
showGradeStatistics();

async function showFinalGradeStatistics(subjectCode) {
  if (!subjectCode) {
    return;
  }
  const statisticsDiv = document.getElementById('final_grade_container').getElementsByClassName('statistics')[0];
  if (statisticsDiv) {
    document.getElementById('final_grade_statistics_button').textContent = 'Show Final Grade Statistics';
    statisticsDiv.remove();
    return;
  }
  const url = `/api/statistics?subjectCode=${subjectCode}`;
  const resp = await fetch(url);
  const data = await resp.json();
  if (resp.ok) {
    const html = createStatistics(data);
    document.getElementById('final_grade_container').insertAdjacentHTML('beforeend', html);
    document.getElementById('final_grade_statistics_button').textContent = 'Hide Final Grade Statistics';
  } else {
    const html = `<div class="statistics">There was an error: ${data.error}</div>`;
    document.getElementById('final_grade_container').insertAdjacentHTML('beforeend', html);
  }
}
showFinalGradeStatistics();

function updateSubjectDescription(subjectCode) {
  if (!subjectCode) {
    return;
  }
  const description = document.getElementById('subject_description_input').value;
  const data = { description };
  const url = `/api/subjects/${subjectCode}`;
  fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
    .then((resp) => {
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
updateSubjectDescription();

function updateProblem(problemId) {
  if (!problemId) {
    return;
  }
  const url = `/api/problems/${problemId}`;
  const shortDescription = document.getElementById(`short_description_${problemId}`).value;
  const deadline = document.getElementById(`deadline_${problemId}`).value;
  const data = { shortDescription, deadline };
  fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
    .then((resp) => {
      return resp.json();
    })
    .then((resp) => {
      if (resp.error) {
        let errorDiv = document.getElementById(problemId).getElementsByClassName('error')[0];
        if (errorDiv) {
          errorDiv.textContent = resp.error;
        } else {
          errorDiv = document.createElement('div');
          errorDiv.className = 'error';
          errorDiv.textContent = resp.error;
          document.getElementById(problemId).appendChild(errorDiv);
        }
      }
    })
    .catch((error) => {
      console.error(`Error: ${error}`);
    });
}
updateProblem();
