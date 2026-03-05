
const API = "../backend/api.php";

const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const filters = document.querySelectorAll(".controls button[data-filter]");
const clearCompleted = document.getElementById("clearCompleted");
const taskCount = document.getElementById("taskCount");
const themeToggle = document.getElementById("themeToggle");

let tasks = [];
let currentFilter = "all";

async function fetchTasks() {
    const res = await fetch(API);
    tasks = await res.json();
    renderTasks();
}

function renderTasks() {
    taskList.innerHTML = "";
    let filtered = tasks.filter(t => {
        if (currentFilter === "active") return t.completed == 0;
        if (currentFilter === "completed") return t.completed == 1;
        return true;
    });

    filtered.forEach(task => {
        const li = document.createElement("li");
        if (task.completed == 1) li.classList.add("completed");

        const span = document.createElement("span");
        span.textContent = task.text;
        span.ondblclick = async () => {
            const newText = prompt("Edit task:", task.text);
            if (newText) {
                await fetch(API, {
                    method:"PUT",
                    body:JSON.stringify({id:task.id,text:newText,completed:task.completed})
                });
                fetchTasks();
            }
        };
        span.onclick = async () => {
            await fetch(API, {
                method:"PUT",
                body:JSON.stringify({id:task.id,text:task.text,completed:task.completed?0:1})
            });
            fetchTasks();
        };

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const delBtn = document.createElement("button");
        delBtn.textContent = "X";
        delBtn.onclick = async (e) => {
            e.stopPropagation();
            await fetch(API, {
                method:"DELETE",
                body:JSON.stringify({id:task.id})
            });
            fetchTasks();
        };

        actions.appendChild(delBtn);
        li.appendChild(span);
        li.appendChild(actions);
        taskList.appendChild(li);
    });

    taskCount.textContent = filtered.length + " tasks shown";
}

addBtn.onclick = async () => {
    const text = taskInput.value.trim();
    if (!text) return;
    await fetch(API, {
        method:"POST",
        body:JSON.stringify({text})
    });
    taskInput.value="";
    fetchTasks();
};

filters.forEach(btn=>{
    btn.onclick=()=>{
        document.querySelector(".controls .active")?.classList.remove("active");
        btn.classList.add("active");
        currentFilter = btn.dataset.filter;
        renderTasks();
    };
});

clearCompleted.onclick = async ()=>{
    for (let task of tasks) {
        if (task.completed == 1) {
            await fetch(API,{method:"DELETE",body:JSON.stringify({id:task.id})});
        }
    }
    fetchTasks();
};

themeToggle.onclick = ()=>document.body.classList.toggle("dark");

fetchTasks();
