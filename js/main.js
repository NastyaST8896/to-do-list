const AddButton = document.querySelector('#add-btn');
const List = document.querySelector('#list');
const Input = document.querySelector('#input');
const Footer = document.querySelector('#footer');
const AllCheckedButton = document.querySelector('#all-checked');

let toDoList = [];

let list = fetch('http://localhost:3000/api/todos')
    .then(res => res.json())
    .then(data => {
        toDoList = data.data;
        renderList();
        renderFilters();
    });

let filter = 'All';

let counter = 0;

function clearInput() {
    Input.value = '';
}

function focusInput() {
    Input.focus();
}

function createListItem(item) {
    const li = document.createElement('li');
    li.classList.add('list-item');
    li.setAttribute('data-id', item.id);

    const textDiv = document.createElement('div');
    textDiv.classList.add('text');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.classList.add('checkbox');
    checkbox.id = item.id;
    checkbox.checked = item.checked;

    const label = document.createElement('label');
    label.classList.add('task-name');
    label.htmlFor = item.id;
    label.textContent = item.text;

    const buttonsDiv = document.createElement('div');
    buttonsDiv.classList.add('buttons');

    const editBtn = document.createElement('button');
    editBtn.classList.add('edit-btn');

    const removeBtn = document.createElement('button');
    removeBtn.classList.add('remove-btn');

    li.append(textDiv);

    textDiv.append(checkbox);
    textDiv.append(label);

    li.append(buttonsDiv);

    buttonsDiv.append(editBtn);
    buttonsDiv.append(removeBtn);

    return li;
}

function renderFilters() {
    Footer.innerHTML = '';

    const ItemsLeft = document.createElement('span');
    ItemsLeft.classList.add('counter');
    ItemsLeft.textContent = `${counter} items left`;

    const FiltersDiv = document.createElement('div');
    FiltersDiv.classList.add('filters');

    const ItemsCompleted = document.createElement('button');
    ItemsCompleted.classList.add('clear-completed');
    ItemsCompleted.textContent = 'Clear completed';

    [
        { data: 'all', text: 'All' },
        { data: 'active', text: 'Active' },
        { data: 'completed', text: 'Completed' },
    ].forEach((item) => {
        const filterBtn = document.createElement('button');

        filterBtn.setAttribute('data-filter', item.data);
        filterBtn.textContent = item.text;

        if (filter === item.text) {
            filterBtn.classList.add('active');
        }

        FiltersDiv.append(filterBtn);
    });

    Footer.append(ItemsLeft);
    Footer.append(FiltersDiv);
    Footer.append(ItemsCompleted);

    return Footer;
}

function renderList() {
    List.innerHTML = '';

    let listToRender = toDoList;

    if (filter === 'Completed') {
        listToRender = toDoList.filter(function (element) {
            return element.checked === true;
        });
    }

    if (filter === 'Active') {
        listToRender = toDoList.filter(function (element) {
            return element.checked === false;
        });
    }

    for (let i = 0; i < listToRender.length; i++) {
        const listItem = createListItem(listToRender[i]);

        List.append(listItem);
    }

    let CountList = toDoList.filter(function (element) {
        return element.checked === false;
    });
    counter = CountList.length;

    /* localStorage.setItem('toDoList', JSON.stringify(toDoList));*/
}

function addNewToDo() {
    let text = Input.value.trim();
    fetch('http://localhost:3000/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text })
    })
        .then(res => res.json())
        .then(data => {
            toDoList = data.data;
            renderList();
            renderFilters();
        });
}

focusInput();

AddButton.addEventListener('click', () => {
    if (Input.value.trim() !== '') {
        addNewToDo();
    }

    clearInput();
    focusInput();
});

Input.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') {
        return;
    }

    if (Input.value.trim() !== '') {
        addNewToDo();
    }

    clearInput();
});

List.addEventListener('click', (event) => {
    event.preventDefault();

    const li = event.target.closest('li');
    const id = +li.dataset.id;

    if (event.target.className === 'remove-btn') {
        fetch(`http://localhost:3000/api/todos/${id}`, {
            method: 'DELETE',
        })
            .then(res => res.json())
            .then(data => {
                toDoList = data.data;
                renderList();
                renderFilters();
            });
    }

    if (event.target.className === 'checkbox' || event.target.className === 'task-name') {
        fetch(`http://localhost:3000/api/todos/${id}`, {
            method: 'PUT',
        })
            .then(res => res.json())
            .then(data => {
                if (data.data) {
                    toDoList = data.data;
                }

                renderList();
            });

        renderFilters();
    }

    if (event.target.className === 'edit-btn') {
        li.innerHTML = '';
        const editInput = document.createElement('input');
        const editItem = toDoList.find(function (element) {
            return element.id === id;
        });
        editInput.type = 'text';
        editInput.value = editItem.text;
        editInput.classList.add('editInput');

        li.append(editInput);
        editInput.focus();

        editInput.addEventListener('blur', () => {
            renderList();
        });

        editInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' && editInput.value.trim() !== '') {
                let text = editInput.value.trim();
                fetch(`http://localhost:3000/api/todos/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text: text }),
                })
                    .then(res => res.json())
                    .then(data => {
                        if (data.data) {
                            toDoList = data.data;
                        }

                        renderList();
                    });
            } else if (event.key === 'Escape' || (event.key === 'Enter' && editInput.value.trim() === '')) {
                renderList();
            }
        });
    }
});

Footer.addEventListener('click', (event) => {
    const filterType = event.target.dataset.filter;

    if (filterType) {
        switch (filterType) {
            case 'all':
                filter = 'All';
                break;
            case 'active':
                filter = 'Active';
                break;
            case 'completed':
                filter = 'Completed';
                break;
            default:
                return;
        }
    }

    if (event.target.className === 'clear-completed') {
        toDoList = toDoList.filter(function (element) {
            return element.checked === false;
        });
    }

    renderList();
    renderFilters();
});

AllCheckedButton.addEventListener('click', (event) => {
    event.preventDefault();

    const isAllChecked = !toDoList.some(function (element) {
        return !element.checked;
    });

    for (let i = 0; i < toDoList.length; i++) {
        toDoList[i].checked = !isAllChecked;
    }

    renderList();
    renderFilters();
});