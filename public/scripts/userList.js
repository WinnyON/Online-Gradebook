function makeTeacher(username) {
  if (!username) {
    return;
  }
  const data = {
    username,
  };
  const url = '/api/teachers';
  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
    .then((resp) => {
      if (resp.ok) {
        document.getElementById(username).getElementsByClassName('user_role')[0].innerText = '(teacher)';
        document.getElementById(username).getElementsByClassName('change_role_button')[0].remove();
      }
      return resp.json();
    })
    .then((resp) => {
      if (resp.error) {
        let errorDiv = document.getElementById(username).getElementsByClassName('error')[0];
        if (errorDiv) {
          errorDiv.textContent = resp.error;
        } else {
          errorDiv = document.createElement('div');
          errorDiv.className = 'error';
          errorDiv.textContent = resp.error;
          document.getElementById(username).appendChild(errorDiv);
        }
      }
    })
    .catch((error) => {
      console.error(`Error: ${error}`);
    });
}

makeTeacher();

function inviteStudent(username, subjectCode) {
  if (!username || !subjectCode) {
    return;
  }
  const data = {
    username,
    subjectCode,
  };
  const url = '/api/inviteStudent';
  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
    .then((resp) => {
      if (resp.ok) {
        const studentDiv = document.getElementById(username);
        // studentDiv.getElementsByClassName('invite_student_button')[0].remove();
        // const pendingSpan = document.createElement('span');
        // pendingSpan.innerText = 'Pending invite...';
        // document.getElementById(username).appendChild(pendingSpan);
        const fullName = studentDiv.getElementsByClassName('student_full_name')[0].textContent;
        studentDiv.remove();
        const divHtml = `<div class="subject_container" id="${username}">
                          <span class="student_full_name">${fullName}</span>
                          <span class="student_username">(${username})</span>
                          <button class="revoke_invite_button" onclick="revokeInvite('${username}', '${subjectCode}')">Revoke Invite</button>
                        </div>`;
        document.getElementById('pending_invites').insertAdjacentHTML('beforeend', divHtml);
      }
      return resp.json();
    })
    .then((resp) => {
      if (resp.error) {
        let errorDiv = document.getElementById(username).getElementsByClassName('error')[0];
        if (errorDiv) {
          errorDiv.textContent = resp.error;
        } else {
          errorDiv = document.createElement('div');
          errorDiv.className = 'error';
          errorDiv.textContent = resp.error;
          document.getElementById(username).appendChild(errorDiv);
        }
      }
    })
    .catch((error) => {
      console.error(`Error: ${error}`);
    });
}
inviteStudent();

function revokeInvite(username, subjectCode) {
  if (!username || !subjectCode) {
    return;
  }
  const data = {
    username,
    subjectCode,
  };
  const url = '/api/revokeInvite';
  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
    .then((resp) => {
      if (resp.ok) {
        const studentDiv = document.getElementById(username);
        const fullName = studentDiv.getElementsByClassName('student_full_name')[0].textContent;
        studentDiv.remove();
        const divHtml = `<div class="subject_container" id="${username}">
                          <span class="student_full_name">${fullName}</span>
                          <span class="student_username">(${username})</span>
                          <button class="invite_student_button" onclick="inviteStudent('${username}', '${subjectCode}')">Send Invite</button>
                        </div>`;
        document.getElementById('other_students').insertAdjacentHTML('beforeend', divHtml);
      }
      return resp.json();
    })
    .then((resp) => {
      if (resp.error) {
        let errorDiv = document.getElementById(username).getElementsByClassName('error')[0];
        if (errorDiv) {
          errorDiv.textContent = resp.error;
        } else {
          errorDiv = document.createElement('div');
          errorDiv.className = 'error';
          errorDiv.textContent = resp.error;
          document.getElementById(username).appendChild(errorDiv);
        }
      }
    })
    .catch((error) => {
      console.error(`Error: ${error}`);
    });
}
revokeInvite();

function removeStudent(username, subjectCode) {
  if (!username || !subjectCode) {
    return;
  }
  const data = {
    username,
    subjectCode,
  };
  const url = '/api/removeStudent';
  fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
    .then((resp) => {
      if (resp.ok) {
        const studentDiv = document.getElementById(username);
        const fullName = studentDiv.getElementsByClassName('student_full_name')[0].textContent;
        studentDiv.remove();
        const divHtml = `<div class="subject_container" id="${username}">
                          <span class="student_full_name">${fullName}</span>
                          <span class="student_username">(${username})</span>
                          <button class="invite_student_button" onclick="inviteStudent('${username}', '${subjectCode}')">Send Invite</button>
                        </div>`;
        document.getElementById('other_students').insertAdjacentHTML('beforeend', divHtml);
      }
      return resp.json();
    })
    .then((resp) => {
      if (resp.error) {
        let errorDiv = document.getElementById(username).getElementsByClassName('error')[0];
        if (errorDiv) {
          errorDiv.textContent = resp.error;
        } else {
          errorDiv = document.createElement('div');
          errorDiv.className = 'error';
          errorDiv.textContent = resp.error;
          document.getElementById(username).appendChild(errorDiv);
        }
      }
    })
    .catch((error) => {
      console.error(`Error: ${error}`);
    });
}
removeStudent();
