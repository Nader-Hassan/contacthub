var contactNameInput = document.getElementById("contactName");
var contactPhoneInput = document.getElementById("contactPhone");
var contactEmailInput = document.getElementById("contactEmail");
var contactAddressInput = document.getElementById("contactAddress");
var contactGroupInput = document.getElementById("contactGroup");
var contactNotesInput = document.getElementById("contactNotes");
var contactFavoriteCheck = document.getElementById("contactFavorite");
var contactEmergencyCheck = document.getElementById("contactEmergency");
var searchInput = document.getElementById("searchInput");
var currentEditId = null;
var groupStyles = {
  family:  { bg: "bg-blue-100",   text: "text-blue-700" },
  friends: { bg: "bg-emerald-100", text: "text-emerald-700" },
  work:    { bg: "bg-violet-100", text: "text-violet-700" },
  school:  { bg: "bg-amber-100",  text: "text-amber-700" },
  other:   { bg: "bg-gray-100",   text: "text-gray-700" }
};
var avatarGradients = [
  "bg-gradient-indigo500-violet",
  "bg-gradient-fire",
  "bg-gradient-sunset",
  "bg-gradient-blue-cool",
  "bg-gradient-indigo-violet",
];
var contactPhotoInput = document.getElementById("contactPhoto");
var currentPhotoBase64 = null;

contactPhotoInput.addEventListener("change", function () {
  var file = contactPhotoInput.files[0];
  if (!file) {
    return;
  }
  var reader = new FileReader();
  reader.onload = function (event) {
    currentPhotoBase64 = event.target.result;
    showAvatarPreview(currentPhotoBase64);
  };
  reader.readAsDataURL(file);
});
document
  .getElementById("contactModal")
  .addEventListener("hidden.bs.modal", function () {
    currentEditId = null;
    clearForm();
  });

document.getElementById("submit-btn").addEventListener("click", addContact);
searchInput.addEventListener("input", search);
contactNameInput.addEventListener("input", validateName);
contactPhoneInput.addEventListener("input", validatePhone);

var contactList = [];

function validateName() {
  var nameValue = contactNameInput.value.trim();
  var nameError = document.getElementById("contactNameError");
  var namePattern = /^[a-zA-Z\u0621-\u064A\s]{2,50}$/;
  var isNameValid = nameValue === "" || namePattern.test(nameValue);
  nameError.classList.toggle("d-none", isNameValid);
}
function validatePhone() {
  var phoneValue = contactPhoneInput.value.trim();
  var phoneError = document.getElementById("contactPhoneError");
  var phonePattern = /^01[0125][0-9]{8}$/;
  var isPhoneValid = phoneValue === "" || phonePattern.test(phoneValue);
  phoneError.classList.toggle("d-none", isPhoneValid);
}

function addContact(event) {
  event.preventDefault();

  var nameValue = contactNameInput.value.trim();
  var phoneValue = contactPhoneInput.value.trim();

  if (nameValue === "") {
    Swal.fire({
      title: "Missing Name",
      text: "Please enter a name for the contact!",
      icon: "error",
      confirmButtonText: "OK",
    });
    return;
  }

  if (phoneValue === "") {
    Swal.fire({
      title: "Missing Phone",
      text: "Please enter a phone number!",
      icon: "error",
      confirmButtonText: "OK",
    });
    return;
  }

  var namePattern = /^[a-zA-Z\u0621-\u064A\s]{2,50}$/;
  var isNameValid = namePattern.test(nameValue);
  if (isNameValid === false) {
    Swal.fire({
      title: "Invalid Name",
      text: "Name should contain only letters and spaces (2-50 characters)",
      icon: "error",
      confirmButtonText: "OK",
    });
    return;
  }

  var phonePattern = /^(\+201|01)[0125][0-9]{8}$/;
  var isPhoneValid = phonePattern.test(phoneValue);
  if (isPhoneValid === false) {
    Swal.fire({
      title: "Invalid Phone",
      text: "Please enter a valid Egyptian phone number (e.g., 01012345678 or +201012345678)",
      icon: "error",
      confirmButtonText: "OK",
    });
    return;
  }
  var duplicateContact = null;

  for (var i = 0; i < contactList.length; i++) {
    if (currentEditId !== null && contactList[i].id === currentEditId) {
      continue;
    }

    if (contactList[i].phone === phoneValue) {
      duplicateContact = contactList[i];
      break;
    }
  }

  if (duplicateContact !== null) {
    Swal.fire({
      title: "Duplicate Phone Number",
      text:
        "A contact with this phone number already exists: " +
        duplicateContact.name,
      icon: "error",
      confirmButtonText: "OK",
    });
    return;
  }
  if (currentEditId !== null) {
    for (var i = 0; i < contactList.length; i++) {
      if (contactList[i].id === currentEditId) {
        contactList[i].name = nameValue;
        contactList[i].phone = phoneValue;
        contactList[i].email = contactEmailInput.value;
        contactList[i].address = contactAddressInput.value;
        contactList[i].group = contactGroupInput.value;
        contactList[i].favorite = contactFavoriteCheck.checked;
        contactList[i].emergency = contactEmergencyCheck.checked;
        contactList[i].photo = currentPhotoBase64;
        break;
      }
    }

    localStorage.setItem("contacts", JSON.stringify(contactList));
    displayContact();

    var modalElement = document.getElementById("contactModal");
    var modalInstance = bootstrap.Modal.getInstance(modalElement);
    modalInstance.hide();

    clearForm();
    currentEditId = null;

    Swal.fire({
      title: "Updated!",
      text: "Contact has been updated.",
      icon: "success",
      timer: 1500,
      showConfirmButton: false,
    });

    return;
  }

  var newContact = {
    id: Date.now(),
    name: contactNameInput.value,
    phone: contactPhoneInput.value,
    email: contactEmailInput.value,
    address: contactAddressInput.value,
    group: contactGroupInput.value,
    favorite: contactFavoriteCheck.checked,
    emergency: contactEmergencyCheck.checked,
    avatarGradient:
      avatarGradients[Math.floor(Math.random() * avatarGradients.length)],
    photo: currentPhotoBase64,
  };

  contactList.push(newContact);
  localStorage.setItem("contacts", JSON.stringify(contactList));
  displayContact();
  var modalElement = document.getElementById("contactModal");
  var modalInstance = bootstrap.Modal.getInstance(modalElement);
  modalInstance.hide();
  clearForm();
  Swal.fire({
    title: "Added!",
    text: "Contact has been added.",
    icon: "success",
    timer: 1500,
    showConfirmButton: false,
  });
}

function clearForm() {
  contactNameInput.value = "";
  contactPhoneInput.value = "";
  contactEmailInput.value = "";
  contactAddressInput.value = "";
  contactGroupInput.value = "";
  contactNotesInput.value = "";
  contactFavoriteCheck.checked = false;
  contactEmergencyCheck.checked = false;
  contactPhotoInput.value = "";
  currentPhotoBase64 = null;  
  showAvatarPreview(null); 
}

function displayContact() {
  updateStats();
  var favStatusContainer = document.getElementById("favorites-status");
  var favBox = "";

  for (i = 0; i < contactList.length; i++) {
    if (contactList[i].favorite === true) {
      favBox += `
      <div class="col-sm-12 col-md-6 col-xl-12">
      <div class="d-flex align-items-center gap-3-tw p-3-tw bg-gray-50 hover:bg-amber-50 rounded-xl duration-200 cursor-pointer mb-2">
          <div class="flex-shrink-0">
            ${
  contactList[i].photo
    ? `<img src="${contactList[i].photo}" class="w-10 h-10 rounded-3 object-cover border border-gray-200">`
    : `<div class="w-10 h-10 text-sm rounded-3 ${contactList[i].avatarGradient} d-flex align-items-center justify-content-center text-white shadow-sm fw-semibold">
        ${
          contactList[i].name.split(" ").length >= 2
            ? (contactList[i].name.split(" ")[0][0] + contactList[i].name.split(" ")[1][0]).toUpperCase()
            : contactList[i].name.substring(0, 2).toUpperCase()
        } 
       </div>`
}
          </div>
          <div class="flex-grow-1">
            <h4 class="fw-medium text-gray-900 text-sm text-truncate mb-0">${contactList[i].name}</h4>
            <p class="text-xs text-gray-500 text-truncate mb-0">${contactList[i].phone}</p>
          </div>
          <a href="tel:${contactList[i].phone}" class="flex-shrink-0 w-8 h-8 bg-emerald-100 hover:bg-emerald-500 text-emerald-600 hover:text-white rounded-3 duration-200 d-flex justify-content-center align-items-center cursor-pointer text-decoration-none">
            <i class="fa-solid fa-phone text-xs"></i>
          </a>
        </div>
      </div>
        `;
    }
  }
  if (favBox !== "") {
    favStatusContainer.innerHTML = favBox;
  } else {
    favStatusContainer.innerHTML = `
      <div class="text-center py-8">
        <p class="text-gray-400 text-sm mb-0">No favorites yet</p>
      </div>`;
  }

  var emergencyStatusContainer = document.getElementById("emergency-status");
  var emergencyBox = "";

  for (i = 0; i < contactList.length; i++) {
    if (contactList[i].emergency === true) {
      emergencyBox += `<div class="col-sm-12 col-md-6 col-xl-12">
      <div class="d-flex align-items-center gap-3-tw p-3-tw bg-gray-50 hover:bg-rose-50 rounded-xl duration-200 cursor-pointer mb-2">
          <div class="flex-shrink-0">
            ${
  contactList[i].photo
    ? `<img src="${contactList[i].photo}" class="w-10 h-10 rounded-3 object-cover border border-gray-200">`
    : `<div class="w-10 h-10 text-sm rounded-3 ${contactList[i].avatarGradient} d-flex align-items-center justify-content-center text-white shadow-sm fw-semibold">
        ${
          contactList[i].name.split(" ").length >= 2
            ? (contactList[i].name.split(" ")[0][0] + contactList[i].name.split(" ")[1][0]).toUpperCase()
            : contactList[i].name.substring(0, 2).toUpperCase()
        } 
       </div>`
}
          </div>
          <div class="flex-grow-1">
            <h4 class="fw-medium text-gray-900 text-sm text-truncate mb-0">${contactList[i].name}</h4>
            <p class="text-xs text-gray-500 text-truncate mb-0">${contactList[i].phone}</p>
          </div>
          <a href="tel:${contactList[i].phone}" class="flex-shrink-0 w-8 h-8 bg-rose-100 hover:bg-rose-500 text-rose-600 hover:text-white rounded-3 duration-200 d-flex justify-content-center align-items-center cursor-pointer text-decoration-none">
            <i class="fa-solid fa-phone text-xs"></i>
          </a>
        </div>
      </div>`;
    }
  }
  if (emergencyBox !== "") {
    emergencyStatusContainer.innerHTML = emergencyBox;
  } else {
    emergencyStatusContainer.innerHTML = `
      <div class="text-center py-8">
                <p class="text-gray-400 text-sm mb-0">No emergency contacts</p>
              </div>`;
  }

  if (contactList.length === 0) {
    return (document.getElementById("contacts-grid").innerHTML =
      `<div class="py-20 text-center">
                  <div class="w-20 h-20 mx-auto mb-3 bg-gray-100 rounded-4 d-flex justify-content-center align-items-center">
                    <i class="text-3xl text-gray-300 fa-solid fa-address-book"></i>
                  </div>
                  <p class="text-gray-500 fw-medium mb-0">No contacts found</p>
                  <p class="text-gray-400 text-sm mt-1">Click "Add Contact" to get started</p>
                </div>`);
  }

  var box = "";
  for (i = 0; i < contactList.length; i++) {
    var contact = contactList[i];
    box += `
    <div id="${contact.id}" class="col-12 col-sm-6">
                  <div class="bg-white rounded-4 border border-1 border-gray-100 shadow-sm hover:shadow-lg hover:border-gray-200 duration-200 overflow-hidden h-100 d-flex flex-column">
                    <div class="p-3 pb-3-tw flex-grow-1">
                      <div class="d-flex align-items-center gap-3-tw">
                        <div class="position-relative flex-shrink-0">
                          ${
                            contact.photo
                              ? `<img src="${contact.photo}" class="w-14 h-14 rounded-xl object-cover border border-gray-200">`
                              : `<div class="w-14 h-14 text-lg rounded-xl ${contact.avatarGradient} d-flex justify-content-center align-items-center text-white fw-semibold shadow-sm">
        ${
          contact.name.split(" ").length >= 2
            ? (
                contact.name.split(" ")[0][0] + contact.name.split(" ")[1][0]
              ).toUpperCase()
            : contact.name.substring(0, 2).toUpperCase()
        }
       </div>`
                          }
                              ${
                                contact.emergency
                                  ? `<div class="status-badge-heart rounded-full bg-rose-500 d-flex justify-content-center align-items-center border border-2 border-white z-1">
                                <i class="fas fa-heart-pulse text-white"></i>
                            </div>`
                                  : ""
                              }
                            ${
                              contact.favorite
                                ? `<div class="status-badge-star rounded-full bg-amber-500 d-flex justify-content-center align-items-center border border-2 border-white z-1">
                                <i class="fa-solid fa-star text-white"></i>
                            </div>`
                                : ""
                            }
                        </div>
                        <div class="flex-grow-1 pt-1">
                          <h3 class="fw-semibold text-gray-900 text-base text-truncate mb-0">${contact.name}</h3>
                          <div class="d-flex align-items-center gap-2 mt-1">
                            <div class="w-6 h-6 rounded-md bg-blue-100 d-flex align-items-center justify-content-center flex-shrink-0">
                              <i class="fa-solid fa-phone text-blue-600"></i>
                            </div>
                            <span class="text-gray-500 text-sm text-truncate">${contact.phone}</span>
                          </div>
                        </div>
                      </div>
                      ${
                        contact.email
                          ? `<div class="mt-3 d-flex flex-column gap-2">
                        <div class="d-flex align-items-center gap-3-tw">
                          <div class="w-7 h-7 rounded-3 bg-violet-100 d-flex align-items-center justify-content-center flex-shrink-0">
                            <i class="fa-solid fa-envelope text-violet-600"></i>
                          </div>
                          <span class="text-gray-600 text-sm text-truncate">${contact.email}</span>
                        </div>
                      </div>`
                          : ""
                      }
                      ${
                        contact.address
                          ? `<div class="mt-2 d-flex flex-column gap-2">
                        <div class="d-flex align-items-center gap-3-tw">
                          <div class="w-7 h-7 rounded-3 bg-emerald-100 d-flex align-items-center justify-content-center flex-shrink-0">
                            <i class="fa-solid fa-location-dot text-emerald-600"></i>
                          </div>
                          <span class="text-gray-600 text-sm text-truncate">${contact.address}</span>
                        </div>
                      </div>`
                          : ""
                      }
                      <div class="d-flex flex-wrap gap-1 mt-3">
                        ${getGroupBadge(contact.group)}
                      </div>
                    </div>
                    <div class="border-top border-1 border-gray-100 bg-gray-50-80 px-3 py-2.5 d-flex align-items-center justify-content-between">
                      <div class="d-flex align-items-center gap-2">
                        <a href="tel:${contact.phone}" class="w-9 h-9 text-decoration-none bg-emerald-50 text-emerald-600 rounded-3 hover:bg-emerald-100 duration-200 d-flex justify-content-center align-items-center cursor-pointer" title="Call">
                          <i class="text-sm fa-solid fa-phone"></i>
                        </a>
                        ${
                          contact.email
                            ? `<a href="mailto:${contact.email}" class="w-9 h-9 text-decoration-none bg-violet-50 text-violet-600 rounded-3 hover:bg-violet-100 duration-200 d-flex justify-content-center align-items-center cursor-pointer" title="Email">
                          <i class="text-sm fa-solid fa-envelope"></i>
                        </a>`
                            : ""
                        }
                      </div>
                      <div class="d-flex align-items-center gap-2">
                        <button onclick="toggleFavoriteContact(${contact.id})" class="w-9 h-9 ${contact.favorite ? `text-amber-400 bg-amber-50 hover:bg-amber100` : `text-gray-400 bg-gray-50 hover:bg-gray-100 hover:text-amber-400`} rounded-3 duration-200 d-flex justify-content-center align-items-center border-0" title="Favorite">
                          <i class="${contact.favorite ? `fa-solid` : `fa-regular`} fa-star"></i>
                        </button>
                        <button onclick="toggleEmergencyContact(${contact.id})" class="w-9 h-9 ${contact.emergency ? `text-rose-500 bg-rose-50 hover:bg-rose-100` : `text-gray-400 bg-gray-50 hover:bg-gray-100 hover:text-rose-500`}  rounded-3 duration-200 d-flex justify-content-center align-items-center border-0" title="Emergency">
                          <i class="${contact.emergency ? `fas fa-heart-pulse ` : `fa-regular fa-heart`} "></i>
                        </button>
                        <button onclick="editContact(${contact.id})" class="w-9 h-9 bg-gray-50 text-gray-500 rounded-3 hover:bg-indigo-50 hover:text-indigo-600 duration-200 d-flex align-items-center justify-content-center border-0" title="Edit">
                          <i class="text-sm fa-solid fa-pen"></i>
                        </button>
                        <button onclick="deleteContact(${i})" class="w-9 h-9 bg-gray-50 text-gray-500 rounded-3 hover:bg-rose-50 hover:text-rose-600 duration-200 d-flex align-items-center justify-content-center border-0" title="Delete">
                          <i class="text-sm fa-solid fa-trash"></i>
                        </button>
                      </div>
                  </div>
                  </div>
                  
                </div>`;
  }
  document.getElementById("contacts-grid").innerHTML = box;
}

function updateStats() {
  var total = contactList.length;
  var favoritesCount = 0;
  var emergencyCount = 0;

  for (i = 0; i < contactList.length; i++) {
    if (contactList[i].favorite === true) {
      favoritesCount++;
    }
    if (contactList[i].emergency === true) {
      emergencyCount++;
    }
  }
  document
    .querySelectorAll(".total-contacts-count")
    .forEach(function (element) {
      element.innerHTML = total;
    });
  document.getElementById("favorites-contacts-count").innerHTML =
    favoritesCount;
  document.getElementById("emergency-contacts-count").innerHTML =
    emergencyCount;
}
function toggleFavoriteContact(id) {
  for (i = 0; i < contactList.length; i++) {
    if (contactList[i].id === id) {
      contactList[i].favorite = !contactList[i].favorite;
      displayContact();
      localStorage.setItem("contacts", JSON.stringify(contactList));
      break;
    }
  }
}
function toggleEmergencyContact(id) {
  for (i = 0; i < contactList.length; i++) {
    if (contactList[i].id === id) {
      contactList[i].emergency = !contactList[i].emergency;
      displayContact();
      localStorage.setItem("contacts", JSON.stringify(contactList));
      break;
    }
  }
}
function deleteContact(index) {
  Swal.fire({
    title: "Delete Contact?",
    text: `Are you sure you want to delete ${contactList[index].name}? This action cannot be undone.`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
  }).then((result) => {
    if (result.isConfirmed) {
      contactList.splice(index, 1);
      localStorage.setItem("contacts", JSON.stringify(contactList));
      displayContact();
      updateStats();

      Swal.fire({
        title: "Deleted!",
        text: "Contact has been deleted.",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    }
  });
}
function editContact(id) {
  var contactToEdit = null;

  for (var i = 0; i < contactList.length; i++) {
    if (contactList[i].id === id) {
      contactToEdit = contactList[i];
      break;
    }
  }
  if (contactToEdit === null) {
    return;
  }
  contactNameInput.value = contactToEdit.name;
  contactPhoneInput.value = contactToEdit.phone;
  contactEmailInput.value = contactToEdit.email;
  contactAddressInput.value = contactToEdit.address;
  contactGroupInput.value = contactToEdit.group;
  contactFavoriteCheck.checked = contactToEdit.favorite;
  contactEmergencyCheck.checked = contactToEdit.emergency;

  currentEditId = id;
  currentPhotoBase64 = contactToEdit.photo || null;
  showAvatarPreview(currentPhotoBase64);
  

  var modalElement = document.getElementById("contactModal");
  var modalInstance = new bootstrap.Modal(modalElement);
  modalInstance.show();
}

function search() {
  var userSearch = searchInput.value.toLowerCase().trim();
  var box = "";
  for (var i = 0; i < contactList.length; i++) {
    var contact = contactList[i];
    if (
      contact.name.toLowerCase().includes(userSearch) ||
      contact.email.toLowerCase().includes(userSearch) ||
      contact.phone.includes(userSearch)
    ) {
      box += `<div id="${contact.id}" class="col-12 col-sm-6">
                  <div class="bg-white rounded-4 border border-1 border-gray-100 shadow-sm hover:shadow-lg hover:border-gray-200 duration-200 overflow-hidden h-100 d-flex flex-column">
                    <div class="p-3 pb-3-tw flex-grow-1">
                      <div class="d-flex align-items-center gap-3-tw">
                        <div class="position-relative flex-shrink-0">
                          ${
                            contact.photo
                              ? `<img src="${contact.photo}" class="w-14 h-14 rounded-xl object-cover border border-gray-200">`
                              : `<div class="w-14 h-14 text-lg rounded-xl ${contact.avatarGradient} d-flex justify-content-center align-items-center text-white fw-semibold shadow-sm">
        ${
          contact.name.split(" ").length >= 2
            ? (
                contact.name.split(" ")[0][0] + contact.name.split(" ")[1][0]
              ).toUpperCase()
            : contact.name.substring(0, 2).toUpperCase()
        }
       </div>`
                          }
                              ${
                                contact.emergency
                                  ? `<div class="status-badge-heart rounded-full bg-rose-500 d-flex justify-content-center align-items-center border border-2 border-white z-1">
                                <i class="fas fa-heart-pulse text-white"></i>
                            </div>`
                                  : ""
                              }
                            ${
                              contact.favorite
                                ? `<div class="status-badge-star rounded-full bg-amber-500 d-flex justify-content-center align-items-center border border-2 border-white z-1">
                                <i class="fa-solid fa-star text-white"></i>
                            </div>`
                                : ""
                            }
                        </div>
                        <div class="flex-grow-1 pt-1">
                          <h3 class="fw-semibold text-gray-900 text-base text-truncate mb-0">${contact.name}</h3>
                          <div class="d-flex align-items-center gap-2 mt-1">
                            <div class="w-6 h-6 rounded-md bg-blue-100 d-flex align-items-center justify-content-center flex-shrink-0">
                              <i class="fa-solid fa-phone text-blue-600"></i>
                            </div>
                            <span class="text-gray-500 text-sm text-truncate">${contact.phone}</span>
                          </div>
                        </div>
                      </div>
                      ${
                        contact.email
                          ? `<div class="mt-3 d-flex flex-column gap-2">
                        <div class="d-flex align-items-center gap-3-tw">
                          <div class="w-7 h-7 rounded-3 bg-violet-100 d-flex align-items-center justify-content-center flex-shrink-0">
                            <i class="fa-solid fa-envelope text-violet-600"></i>
                          </div>
                          <span class="text-gray-600 text-sm text-truncate">${contact.email}</span>
                        </div>
                      </div>`
                          : ""
                      }
                      ${
                        contact.address
                          ? `<div class="mt-2 d-flex flex-column gap-2">
                        <div class="d-flex align-items-center gap-3-tw">
                          <div class="w-7 h-7 rounded-3 bg-emerald-100 d-flex align-items-center justify-content-center flex-shrink-0">
                            <i class="fa-solid fa-location-dot text-emerald-600"></i>
                          </div>
                          <span class="text-gray-600 text-sm text-truncate">${contact.address}</span>
                        </div>
                      </div>`
                          : ""
                      }
                      <div class="d-flex flex-wrap gap-1 mt-3">
                        ${getGroupBadge(contact.group)}
                      </div>
                    </div>
                    <div class="border-top border-1 border-gray-100 bg-gray-50-80 px-3 py-2.5 d-flex align-items-center justify-content-between">
                      <div class="d-flex align-items-center gap-2">
                        <a href="tel:${contact.phone}" class="w-9 h-9 text-decoration-none bg-emerald-50 text-emerald-600 rounded-3 hover:bg-emerald-100 duration-200 d-flex justify-content-center align-items-center cursor-pointer" title="Call">
                          <i class="text-sm fa-solid fa-phone"></i>
                        </a>
                        ${
                          contact.email
                            ? `<a href="mailto:${contact.email}" class="w-9 h-9 text-decoration-none bg-violet-50 text-violet-600 rounded-3 hover:bg-violet-100 duration-200 d-flex justify-content-center align-items-center cursor-pointer" title="Email">
                          <i class="text-sm fa-solid fa-envelope"></i>
                        </a>`
                            : ""
                        }
                      </div>
                      <div class="d-flex align-items-center gap-2">
                        <button onclick="toggleFavoriteContact(${contact.id})" class="w-9 h-9 ${contact.favorite ? `text-amber-400 bg-amber-50 hover:bg-amber100` : `text-gray-400 bg-gray-50 hover:bg-gray-100 hover:text-amber-400`} rounded-3 duration-200 d-flex justify-content-center align-items-center border-0" title="Favorite">
                          <i class="${contact.favorite ? `fa-solid` : `fa-regular`} fa-star"></i>
                        </button>
                        <button onclick="toggleEmergencyContact(${contact.id})" class="w-9 h-9 ${contact.emergency ? `text-rose-500 bg-rose-50 hover:bg-rose-100` : `text-gray-400 bg-gray-50 hover:bg-gray-100 hover:text-rose-500`}  rounded-3 duration-200 d-flex justify-content-center align-items-center border-0" title="Emergency">
                          <i class="${contact.emergency ? `fas fa-heart-pulse ` : `fa-regular fa-heart`} "></i>
                        </button>
                        <button onclick="editContact(${contact.id})" class="w-9 h-9 bg-gray-50 text-gray-500 rounded-3 hover:bg-indigo-50 hover:text-indigo-600 duration-200 d-flex align-items-center justify-content-center border-0" title="Edit">
                          <i class="text-sm fa-solid fa-pen"></i>
                        </button>
                        <button onclick="deleteContact(${i})" class="w-9 h-9 bg-gray-50 text-gray-500 rounded-3 hover:bg-rose-50 hover:text-rose-600 duration-200 d-flex align-items-center justify-content-center border-0" title="Delete">
                          <i class="text-sm fa-solid fa-trash"></i>
                        </button>
                      </div>
                  </div>
                  </div>
                </div>`;
    }
  }
  if (box === "") {
    box = `<div class="py-20 text-center">
                  <div class="w-20 h-20 mx-auto mb-3 bg-gray-100 rounded-4 d-flex justify-content-center align-items-center">
                    <i class="text-3xl text-gray-300 fa-solid fa-address-book"></i>
                  </div>
                  <p class="text-gray-500 fw-medium mb-0">No contacts found</p>
                  <p class="text-gray-400 text-sm mt-1">Click "Add Contact" to get started</p>
                </div>`;
  }
  document.getElementById("contacts-grid").innerHTML = box;
}
function getGroupBadge(groupName) {
  if (!groupName) return "";
  var style = groupStyles[groupName.toLowerCase()] || { bg: "bg-gray-100", text: "text-gray-700" };
  return `<span class="d-inline-flex align-items-center px-2 py-1 ${style.bg} ${style.text} fw-medium rounded-md text-capitalize" style="font-size: 11px;">${groupName}</span>`;
}
function showAvatarPreview(photoBase64) {
  var previewDiv = document.getElementById("avatarPreview");
  
  if (photoBase64) {
    previewDiv.innerHTML = '<img src="' + photoBase64 + '" class="w-100 h-100 rounded-full object-cover">';
    previewDiv.classList.remove("bg-gradient-blue-cool", "d-flex", "justify-content-center", "align-items-center", "text-3xl");
    
  } else {
    previewDiv.innerHTML = '<i class="fa-solid fa-user text-white"></i>';
    previewDiv.classList.add("bg-gradient-blue-cool", "d-flex", "justify-content-center", "align-items-center", "text-3xl");
  }
}
function main() {
  contactList = JSON.parse(localStorage.getItem("contacts")) || [];
  displayContact();
}
main();
