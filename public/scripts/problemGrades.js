function applyChanges(problemId) {
  if (!problemId) {
    return;
  }
  const weight = document.getElementById('weight').value;
  const studentInputs = document.getElementsByClassName('student_grade_input');
  const studentGrades = [];
  Array.from(studentInputs).forEach((student) => {
    const username = student.id;
    const grade = student.value;
    studentGrades.push({ username, grade });
  });
  const data = {
    problemId,
    weight,
    studentGrades,
  };
  const url = '/api/problemGrades';
  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
    .then((resp) => {
      if (resp.ok) {
        alert('Changes applied successfully!');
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

applyChanges();
