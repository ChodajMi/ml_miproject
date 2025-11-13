document.addEventListener("DOMContentLoaded", function() {
  const fileInput = document.getElementById("fileInput");
  const preview = document.getElementById("preview");
  const previewImg = document.getElementById("previewImg");
  const uploadForm = document.getElementById("uploadForm");
  const resultArea = document.getElementById("resultArea");
  const resultName = document.getElementById("resultName");
  const resultNotes = document.getElementById("resultNotes");
  const submitBtn = document.getElementById("submitBtn");
  const clearBtn = document.getElementById("clearBtn");

  fileInput.addEventListener("change", function() {
    const file = fileInput.files[0];
    if (!file) {
      preview.style.display = "none";
      return;
    }
    const reader = new FileReader();
    reader.onload = function(evt) {
      previewImg.src = evt.target.result;
      preview.style.display = "block";
    };
    reader.readAsDataURL(file);
  });

  clearBtn.addEventListener("click", function() {
    fileInput.value = "";
    preview.style.display = "none";
    resultArea.style.display = "none";
    resultName.textContent = "";
    resultNotes.textContent = "";
  });

  uploadForm.addEventListener("submit", function(e) {
    e.preventDefault();
    const file = fileInput.files[0];
    if (!file) {
      alert("Please select a file first.");
      return;
    }
    submitBtn.disabled = true;
    submitBtn.textContent = "Identifying...";

    const formData = new FormData();
    formData.append("file", file);

    fetch("/predict", {
      method: "POST",
      body: formData
    })
    .then(async res => {
      submitBtn.disabled = false;
      submitBtn.textContent = "Identify";
      if (!res.ok) {
        const err = await res.json().catch(()=>({error:"Server error"}));
        resultName.textContent = "Error";
        resultNotes.textContent = err.error || "Unknown error";
        resultArea.style.display = "block";
        return;
      }
      const data = await res.json();
      if (data.success) {
        resultName.textContent = data.person_name || "Unknown";
        resultNotes.textContent = data.notes || "";
      } else {
        resultName.textContent = "Error";
        resultNotes.textContent = data.error || "Unknown error";
      }
      resultArea.style.display = "block";
    })
    .catch(err => {
      submitBtn.disabled = false;
      submitBtn.textContent = "Identify";
      resultName.textContent = "Upload error";
      resultNotes.textContent = err;
      resultArea.style.display = "block";
    });
  });
});
