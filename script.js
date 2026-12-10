var colors = {
  Food: "#0ea5e9",
  Transport: "#6366f1",
  Shopping: "#8b5cf6",
  Bills: "#14b8a6",
  Other: "#3b82f6"
};

var expenses = JSON.parse(localStorage.getItem("expenses")) || [];
var budget = parseFloat(localStorage.getItem("budget")) || 0;

function saveData() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

function setBudget() {
  var value = parseFloat(document.getElementById("budgetInput").value);
  if (isNaN(value) || value <= 0) {
    alert("Please enter a valid budget.");
    return;
  }
  budget = value;
  localStorage.setItem("budget", budget);
  showExpenses();
}

function updateSummary(total) {
  var remaining = budget - total;
  var fill = document.getElementById("progressFill");
  var text = document.getElementById("progressText");

  document.getElementById("budgetShown").textContent = budget.toFixed(2);
  document.getElementById("remaining").textContent = Math.abs(remaining).toFixed(2);
  document.getElementById("remainLabel").textContent = remaining < 0 ? "Over budget by" : "Savings left";

  if (budget <= 0) {
    fill.style.width = "0%";
    text.textContent = "Set a budget to get started.";
    return;
  }

  var percent = total / budget * 100;
  fill.style.width = Math.min(percent, 100) + "%";

  if (percent > 100) {
    fill.style.background = "#f87171";
    text.textContent = "⚠️ You are over budget! Used " + percent.toFixed(0) + "% of your budget.";
  } else if (percent >= 80) {
    fill.style.background = "#c4b5fd";
    text.textContent = "Careful! You have used " + percent.toFixed(0) + "% of your budget.";
  } else {
    fill.style.background = "#67e8f9";
    text.textContent = "You have used " + percent.toFixed(0) + "% of your budget.";
  }
}

function addExpense() {
  var title = document.getElementById("title").value.trim();
  var amount = parseFloat(document.getElementById("amount").value);
  var category = document.getElementById("category").value;

  if (title === "" || isNaN(amount) || amount <= 0) {
    alert("Please enter a name and a valid amount.");
    return;
  }

  expenses.unshift({ id: Date.now(), title: title, amount: amount, category: category });
  saveData();
  document.getElementById("title").value = "";
  document.getElementById("amount").value = "";
  showExpenses();
}

function deleteExpense(id) {
  expenses = expenses.filter(function (e) { return e.id !== id; });
  saveData();
  showExpenses();
}

function showExpenses() {
  // list
  var list = document.getElementById("list");
  list.innerHTML = "";
  if (expenses.length === 0) {
    list.innerHTML = '<div class="empty">No expenses yet. Add your first one above.</div>';
  }
  expenses.forEach(function (e) {
    var li = document.createElement("li");

    var dot = document.createElement("span");
    dot.className = "dot";
    dot.style.background = colors[e.category] || "#999";

    var info = document.createElement("div");
    info.className = "info";
    var name = document.createElement("div");
    name.className = "name";
    name.textContent = e.title;
    var cat = document.createElement("div");
    cat.className = "cat";
    cat.textContent = e.category;
    info.appendChild(name);
    info.appendChild(cat);

    var price = document.createElement("span");
    price.className = "price";
    price.textContent = "₹" + e.amount.toFixed(2);

    var btn = document.createElement("button");
    btn.className = "delete-btn";
    btn.textContent = "✕";
    btn.title = "Delete";
    btn.onclick = function () { deleteExpense(e.id); };

    li.appendChild(dot);
    li.appendChild(info);
    li.appendChild(price);
    li.appendChild(btn);
    list.appendChild(li);
  });

  // total
  var total = expenses.reduce(function (sum, e) { return sum + e.amount; }, 0);
  document.getElementById("total").textContent = total.toFixed(2);
  updateSummary(total);

  // chart
  var totals = {};
  expenses.forEach(function (e) { totals[e.category] = (totals[e.category] || 0) + e.amount; });
  var max = Math.max.apply(null, Object.values(totals).concat([1]));
  var chart = document.getElementById("chart");
  chart.innerHTML = "";
  if (Object.keys(totals).length === 0) {
    chart.innerHTML = '<div class="empty">Your chart will appear here.</div>';
  }
  Object.keys(totals).forEach(function (cat) {
    var row = document.createElement("div");
    row.className = "bar-row";

    var label = document.createElement("span");
    label.className = "bar-label";
    label.textContent = cat;

    var track = document.createElement("div");
    track.className = "bar-track";
    var bar = document.createElement("div");
    bar.className = "bar";
    bar.style.width = (totals[cat] / max * 100) + "%";
    bar.style.background = colors[cat] || "#999";
    track.appendChild(bar);

    var value = document.createElement("span");
    value.className = "bar-value";
    value.textContent = "₹" + totals[cat].toFixed(2);

    row.appendChild(label);
    row.appendChild(track);
    row.appendChild(value);
    chart.appendChild(row);
  });
}

document.getElementById("addBtn").onclick = addExpense;
document.getElementById("budgetBtn").onclick = setBudget;
document.getElementById("budgetInput").addEventListener("keydown", function (ev) {
  if (ev.key === "Enter") setBudget();
});
if (budget > 0) document.getElementById("budgetInput").value = budget;
document.getElementById("amount").addEventListener("keydown", function (ev) {
  if (ev.key === "Enter") addExpense();
});
showExpenses();
