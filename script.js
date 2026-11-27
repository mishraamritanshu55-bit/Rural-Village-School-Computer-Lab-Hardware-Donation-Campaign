// Get the elements we need from the page
var form = document.getElementById("donateForm");
var message = document.getElementById("message");
var countText = document.getElementById("count");
var bar = document.getElementById("bar");
var searchBox = document.getElementById("search");
var noResult = document.getElementById("noResult");
var districtSelect = document.getElementById("district");
var schoolRows = document.querySelectorAll("#schoolTable tr");
var myList = document.getElementById("myList");
var clearBtn = document.getElementById("clearBtn");
var themeBtn = document.getElementById("themeBtn");

// Show the total computers donated (saved in localStorage)
function showProgress() {
  var total = Number(localStorage.getItem("totalComputers")) || 0;
  countText.textContent = total;
  bar.value = total;
}

// Show an error or success message
function showMessage(text, type) {
  message.textContent = text;
  message.className = type;
}

// Show the list of donations made on this browser
function showHistory() {
  var donations = JSON.parse(localStorage.getItem("donations")) || [];
  myList.innerHTML = "";

  if (donations.length == 0) {
    myList.innerHTML = "<li>No donations yet.</li>";
    return;
  }

  for (var i = 0; i < donations.length; i++) {
    var d = donations[i];
    var li = document.createElement("li");
    li.textContent = d.qty + " x " + d.item + " (" + d.condition + ") for " + d.school + " - by " + d.name;
    myList.appendChild(li);
  }
}

// Switch between light mode and dark mode
function setTheme(dark) {
  if (dark) {
    document.body.classList.add("dark");
    themeBtn.textContent = "Light mode";
  } else {
    document.body.classList.remove("dark");
    themeBtn.textContent = "Dark mode";
  }
  localStorage.setItem("dark", dark);
}

// This runs when the donation form is submitted
form.addEventListener("submit", function (event) {
  event.preventDefault(); // stop the page from reloading

  var name = document.getElementById("name").value.trim();
  var phone = document.getElementById("phone").value.trim();
  var email = document.getElementById("email").value.trim();
  var item = document.getElementById("item").value;
  var qty = Number(document.getElementById("qty").value);
  var school = document.getElementById("school").value;
  var address = document.getElementById("address").value.trim();
  var agree = document.getElementById("agree").checked;
  var condition = document.querySelector('input[name="cond"]:checked').value;

  // Check the form
  if (name.length < 2) {
    showMessage("Please enter your name.", "error");
  } else if (phone.length != 10 || isNaN(phone)) {
    showMessage("Mobile number must be 10 digits.", "error");
  } else if (email != "" && email.indexOf("@") == -1) {
    showMessage("Email is not correct.", "error");
  } else if (qty < 1 || qty > 50) {
    showMessage("Quantity must be between 1 and 50.", "error");
  } else if (address.length < 5) {
    showMessage("Please enter your pickup address.", "error");
  } else if (!agree) {
    showMessage("Please tick the agree box.", "error");
  } else {
    // Everything is fine: save the donation in localStorage
    var donations = JSON.parse(localStorage.getItem("donations")) || [];
    donations.push({ name: name, phone: phone, email: email, item: item, qty: qty, condition: condition, school: school, address: address });
    localStorage.setItem("donations", JSON.stringify(donations));

    // Add to the computer count only for desktop and laptop
    if (item == "Desktop" || item == "Laptop") {
      var total = Number(localStorage.getItem("totalComputers")) || 0;
      localStorage.setItem("totalComputers", total + qty);
    }

    showProgress();
    showHistory();
    showMessage("Thank you " + name + "! Your donation is saved.", "success");
    form.reset();
  }
});

// Show only the schools that match the search box AND the district
function filterSchools() {
  var text = searchBox.value.toLowerCase();
  var chosen = districtSelect.value;
  var found = 0;
  for (var i = 1; i < schoolRows.length; i++) { // start from 1 to skip the heading row
    var district = schoolRows[i].cells[1].textContent;
    var matchText = schoolRows[i].textContent.toLowerCase().indexOf(text) != -1;
    var matchDistrict = chosen == "All" || chosen == district;
    if (matchText && matchDistrict) {
      schoolRows[i].style.display = "";
      found++;
    } else {
      schoolRows[i].style.display = "none";
    }
  }
  noResult.hidden = found != 0;
}
searchBox.addEventListener("input", filterSchools);
districtSelect.addEventListener("change", filterSchools);

// Clear all saved donations
clearBtn.addEventListener("click", function () {
  if (confirm("Delete all your saved donations?")) {
    localStorage.removeItem("donations");
    localStorage.removeItem("totalComputers");
    showHistory();
    showProgress();
  }
});

// Dark mode button
themeBtn.addEventListener("click", function () {
  setTheme(!document.body.classList.contains("dark"));
});

// Run when the page opens
setTheme(localStorage.getItem("dark") == "true");
showHistory();
showProgress();
