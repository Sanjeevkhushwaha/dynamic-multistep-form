const app = document.getElementById("app");

let currentStep = 0;
const formData = {};
const errors = {};
let isTermsAccepted = false;

/* ---------------- FORM SCHEMA ---------------- */

const formSchema = [
  {
    title: "Basic Details",
    fields: [
      { name: "firstName", label: "First Name", type: "text", required: true, minLength: 2 },
      { name: "lastName", label: "Last Name", type: "text", required: true, minLength: 2 },
      { name: "email", label: "Email", type: "email", required: true }
    ]
  },
  {
    title: "Address Details",
    fields: [
      { name: "city", label: "City", type: "text", required: true },
      { name: "country", label: "Country", type: "text", required: true }
    ]
  },
  {
    title: "Preview & Confirmation",
    preview: true
  }
];

/* ---------------- VALIDATION ---------------- */

function validateField(field, value) {
  if (field.required && !value) return "This field is required";

  if (field.type === "email" && value) {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!pattern.test(value)) return "Invalid email format";
  }

  if (field.minLength && value.length < field.minLength) {
    return `Minimum ${field.minLength} characters required`;
  }

  return "";
}

function validateStep() {
  const step = formSchema[currentStep];
  if (step.preview) return true;

  let isValid = true;

  step.fields.forEach(field => {
    const value = formData[field.name] || "";
    const error = validateField(field, value);

    if (error) {
      errors[field.name] = error;
      isValid = false;
    } else {
      delete errors[field.name];
    }
  });

  return isValid;
}

/* ---------------- PROGRESS BAR ---------------- */

function renderProgress() {
  let html = `<div class="flex items-center mb-6">`;

  formSchema.forEach((step, index) => {
    const isActive = index === currentStep;
    const isCompleted = index < currentStep;

    html += `
      <div class="flex items-center w-full">
        <div class="
          flex items-center justify-center
          w-8 h-8 rounded-full text-sm font-bold
          ${isActive ? "bg-orange-500 text-white" : ""}
          ${isCompleted ? "bg-green-500 text-white" : ""}
          ${!isActive && !isCompleted ? "bg-gray-300" : ""}
        ">
          ${isCompleted ? "✓" : index + 1}
        </div>

        <div class="ml-2 text-sm ${isActive ? "font-bold" : "text-gray-500"}">
          ${step.title}
        </div>
      </div>
    `;

    if (index < formSchema.length - 1) {
      html += `<div class="flex-1 h-1 bg-gray-300 mx-2"></div>`;
    }
  });

  html += `</div>`;
  return html;
}

/* ---------------- PREVIEW ---------------- */

function renderPreview() {
  let html = `<div class="space-y-4">`;

  formSchema.forEach((step, index) => {
    if (step.preview) return;

    html += `
      <div class="border rounded-lg p-4">
        <div class="flex justify-between mb-2">
          <h3 class="font-bold">${step.title}</h3>
          <button onclick="goToStep(${index})" class="text-orange-500 text-sm">
            Edit
          </button>
        </div>
    `;

    step.fields.forEach(field => {
      html += `
        <div class="flex justify-between text-sm">
          <span class="text-gray-500">${field.label}</span>
          <span class="font-medium">${formData[field.name] || "-"}</span>
        </div>
      `;
    });

    html += `</div>`;
  });

  html += `
    <div class="border rounded-lg p-4">
      <label class="flex items-center gap-2">
        <input type="checkbox"
               ${isTermsAccepted ? "checked" : ""}
               onchange="toggleTerms(this.checked)">
        <span>I agree to Terms & Conditions</span>
      </label>
    </div>
  `;

  html += `</div>`;
  return html;
}

/* ---------------- RENDER ---------------- */

function renderStep() {
  const step = formSchema[currentStep];

  let content = "";

  if (step.preview) {
    content = renderPreview();
  } else {
    step.fields.forEach(field => {
      const error = errors[field.name] || "";
      const border = error ? "border-red-500" : "border-gray-300";

      content += `
        <div class="mb-4">
          <label class="block mb-1 font-medium">${field.label}</label>

          <input
            type="${field.type}"
            value="${formData[field.name] || ""}"
            oninput="handleInput('${field.name}', this.value)"
            class="w-full border ${border} p-2 rounded-lg"
          />

          ${error ? `<p class="text-red-500 text-sm mt-1">${error}</p>` : ""}
        </div>
      `;
    });
  }

  app.innerHTML = `
    ${renderProgress()}
    <h2 class="text-2xl font-bold mb-4">${step.title}</h2>
    ${content}

    <div class="flex justify-between mt-6">
      <button onclick="prevStep()" class="px-4 py-2 bg-gray-300 rounded-lg">
        Back
      </button>

      <button onclick="nextStep()" class="px-4 py-2 bg-orange-500 text-white rounded-lg">
        ${currentStep === formSchema.length - 1 ? "Confirm & Submit" : "Next"}
      </button>
    </div>
  `;
}

/* ---------------- NAVIGATION ---------------- */

function nextStep() {
  if (!validateStep()) {
    renderStep();
    return;
  }

  if (currentStep < formSchema.length - 1) {
    currentStep++;
    renderStep();
  } else {
    if (!isTermsAccepted) {
      alert("Please accept Terms & Conditions");
      return;
    }
    showSuccess();
  }
}

function prevStep() {
  if (currentStep > 0) {
    currentStep--;
    renderStep();
  }
}

function goToStep(index) {
  currentStep = index;
  renderStep();
}

/* ---------------- DATA ---------------- */

function handleInput(name, value) {
  formData[name] = value;
}

function toggleTerms(value) {
  isTermsAccepted = value;
}

/* ---------------- SUCCESS UI ---------------- */

function showSuccess() {
  app.innerHTML = `
    <div class="text-center p-6">
      <div class="text-5xl mb-4">✅</div>
      <h2 class="text-2xl font-bold mb-2">Form Submitted Successfully</h2>
      <p class="text-gray-500">Thank you for your submission</p>
    </div>
  `;
}

/* ---------------- INIT ---------------- */

renderStep();
