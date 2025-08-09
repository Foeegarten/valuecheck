document.addEventListener('DOMContentLoaded', async () => {
  const userId = localStorage.getItem('userId');
  if (!userId) {
    location.href = 'login.html';
    return;
  }

  // Загрузка данных пользователя
  let currentUser = null;
  
  try {
    const response = await fetch(`/user/${userId}`);
    currentUser = await response.json();
  } catch (error) {
    console.error('Ошибка загрузки данных:', error);
    return;
  }

  // Отображение заявок в друзья
  function renderFriendRequests() {
    const container = document.getElementById('friendRequests');
    container.innerHTML = '';
    
    if (currentUser.friendRequests.length === 0) {
      container.innerHTML = '<p>Нет новых заявок</p>';
      return;
    }
    
    currentUser.friendRequests.forEach(request => {
      if (request.status === 'pending') {
        const requestEl = document.createElement('div');
        requestEl.className = 'friend-request';
        requestEl.innerHTML = `
          <p>Запрос от: ${request.fromEmail}</p>
          <div class="request-actions">
            <button class="accept-btn" data-request-id="${request.id}">Принять</button>
            <button class="reject-btn" data-request-id="${request.id}">Отклонить</button>
          </div>
        `;
        container.appendChild(requestEl);
      }
    });
    
    // Добавление обработчиков для кнопок
    document.querySelectorAll('.accept-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const requestId = e.target.dataset.requestId;
        await acceptFriendRequest(requestId);
      });
    });
    
    document.querySelectorAll('.reject-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const requestId = e.target.dataset.requestId;
        await rejectFriendRequest(requestId);
      });
    });
  }

  // Отображение списка друзей
  function renderFriendsList() {
    const container = document.getElementById('friendsList');
    container.innerHTML = '';
    
    if (currentUser.friends.length === 0) {
      container.innerHTML = '<p>У вас пока нет друзей</p>';
      return;
    }
    
    // Загрузка данных друзей
    currentUser.friends.forEach(async friendId => {
      try {
        const response = await fetch(`/user/${friendId}`);
        const friend = await response.json();
        
        const friendEl = document.createElement('div');
        friendEl.className = 'friend-item';
        friendEl.innerHTML = `
          <div class="friend-info">
            <h3>${friend.profile.name || friend.email}</h3>
            <p>Стоимость: ${friend.profile.value || 0} ₽</p>
          </div>
          <button class="compare-btn" data-friend-id="${friend.id}">Сравнить</button>
        `;
        
        container.appendChild(friendEl);
        
        // Обработчик сравнения
        friendEl.querySelector('.compare-btn').addEventListener('click', (e) => {
          const friendId = e.target.dataset.friendId;
          compareWithFriend(friendId);
        });
      } catch (error) {
        console.error('Ошибка загрузки друга:', error);
      }
    });
  }

  // Принять заявку в друзья
  async function acceptFriendRequest(requestId) {
    try {
      const response = await fetch('/friends/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: currentUser.id, 
          requestId: requestId 
        })
      });
      
      const result = await response.json();
      if (result.success) {
        // Обновляем данные пользователя
        const userResponse = await fetch(`/user/${userId}`);
        currentUser = await userResponse.json();
        renderFriendRequests();
        renderFriendsList();
      }
    } catch (error) {
      console.error('Ошибка принятия заявки:', error);
    }
  }

  // Отклонить заявку в друзья
  async function rejectFriendRequest(requestId) {
    // Аналогично acceptFriendRequest, но с другим эндпоинтом
    // Реализация зависит от вашего бэкенда
  }

  // Отправить заявку в друзья
  document.getElementById('addFriendForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const friendEmail = document.getElementById('friendEmail').value;
    
    try {
      const response = await fetch('/friends/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          fromUserId: currentUser.id, 
          toEmail: friendEmail 
        })
      });
      
      const result = await response.json();
      if (result.success) {
        alert('Заявка отправлена!');
        document.getElementById('friendEmail').value = '';
      } else {
        alert(result.error || 'Ошибка отправки заявки');
      }
    } catch (error) {
      console.error('Ошибка отправки заявки:', error);
    }
  });

  // Сравнение с другом
  function compareWithFriend(friendId) {
    // Здесь можно реализовать сравнение стоимостей
    alert(`Функция сравнения с другом ${friendId} будет реализована позже`);
  }

  // Инициализация страницы
  renderFriendRequests();
  renderFriendsList();
  
  // Кнопка выхода
  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('userId');
    location.href = 'login.html';
  });
});