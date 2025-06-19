function deleteSubject(id) {
  if (!id) {
    return;
  }

  const url = `/api/subjects/${id}`;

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

deleteSubject();

function getDescription(id) {
  if (!id) {
    return;
  }
  const url = `/api/subjects/${id}/description`;

  fetch(url)
    .then(async (resp) => {
      const subjectData = await resp.json();
      if (resp.ok) {
        document.getElementById(`desc_${id}`).innerText = subjectData.description;
      }
      return subjectData;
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
        // alert(resp.error);
      }
    })
    .catch((error) => {
      console.error(`Error: ${error}`);
    });
}

getDescription();
