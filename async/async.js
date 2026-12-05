const spanLoading = document.querySelector('.loading_span');
const getAllUsersBtn = document.getElementById('get-all-card');
const deleteAllUsersBtn = document.getElementById('delete-all-card');
const userList = document.getElementById('userList');
const userTemplate = document.getElementById('userTemplate');
const message = document.getElementById('message');

//Функция для приписывания "год/лет/года" к возрасту в карточке
function getAgeText(age) {
  const lastDigit = age % 10;
  const lastTwoDigits = age % 100;
  if (lastTwoDigits >= 11 && lastTwoDigits <= 19) {
    return `${age} лет`;
  }
  if (lastDigit === 1) {
    return `${age} год`;
  }
  if (lastDigit >= 2 && lastDigit <= 4) {
    return `${age} года`;
  }
  return `${age} лет`;
};

//Функция отображения карточек
function renderUsers(list) {
  userList.innerHTML = '';

  list.forEach(user => {
    const userClone = userTemplate.content.cloneNode(true);

    userClone.querySelector('.user-card').dataset.userId = user.id;
    userClone.querySelector('.user__name').textContent = `${user.name} ${user.surname}`;
    userClone.querySelector('.user__email').textContent = user.email;
    userClone.querySelector('.user__age').textContent = getAgeText(user.age);

    const adminBadge = userClone.querySelector('.user__admin-badge');
    if (user.isAdmin) {
      adminBadge.textContent = 'Администратор';
      adminBadge.classList.add('user__admin-badge--active');
    } else {
      adminBadge.textContent = '';
    };

    userList.appendChild(userClone);
  });
};

getAllUsersBtn.addEventListener('click', () => getUsers());
deleteAllUsersBtn.addEventListener('click', () => deleteAllUsers());

//Создал вспомогательную функцию для создания объекта исходного массива, чтобы сравнить для вывода сообщения "пользователи уже загружены"
function getStoredAllUsers() {
  try {
    const stored = localStorage.getItem('allUsers');
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    return null;
  }
};

async function getUsers() {
  const renderedCount = userList.querySelectorAll('.user-card').length;
  const allUsers = getStoredAllUsers();

  if (allUsers && renderedCount === allUsers.length) {
    showMessage('Пользователи уже загружены');
    return;
  };

  renderUsers([]);
  localStorage.removeItem('users');
  spanLoading.classList.remove('loading_span-hide')
  try {
    await new Promise(resolve => setTimeout(resolve, 1500));
    const fetchJson = await fetch('async.json');
    const data = await fetchJson.json();
    localStorage.setItem('allUsers', JSON.stringify(data.users));
    localStorage.setItem('users', JSON.stringify(data));
     renderUsers(data.users);
  } catch (error) {
    console.error('Ошибка:', error);
    showMessage('Не удалось загрузить пользователей', true);
  } finally {
    spanLoading.classList.add('loading_span-hide');
}};

//Функция вывода сообщений(красным цветом сообщения об ошибках)
function showMessage(text, isError = false) {
  const showingMessage = document.createElement('p');
  showingMessage.className = isError ? 'error-message' : 'info-message';
  showingMessage.textContent = text;
  message.innerHTML = '';
  message.appendChild(showingMessage);
  setTimeout(() => {
    showingMessage.remove();
  }, 2000);
};

function getStoredUsers() {
  try {
    spanLoading.classList.add('loading_span-hide');
    const storedUsers = localStorage.getItem('users');
    return storedUsers ? JSON.parse(storedUsers).users : null;
  } catch (error) {
    return null;
  }
};

//Удаление каждой карточки
userList.addEventListener('click', (event) => {
  if (!event.target.classList.contains('card_button')) return;

  const card = event.target.closest('.user-card');
  const userId = Number(card.dataset.userId);
  const users = getStoredUsers();

  const updatedUsers = users.filter(user => user.id !== userId);
  localStorage.setItem('users', JSON.stringify({ users: updatedUsers }));
  renderUsers(updatedUsers);
});

//Удаление всех карточек
function deleteAllUsers() {
  const storedUsers = getStoredUsers();
  const renderedCount = userList.querySelectorAll('.user-card').length;
  renderUsers([]);

  localStorage.removeItem('users');
  showMessage('Все пользователи удалены');
};

const storedUsers = getStoredUsers();
if (storedUsers) {
  renderUsers(storedUsers);
}


