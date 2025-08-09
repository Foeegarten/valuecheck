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

  // Отображение активностей
  function renderActivities() {
    const container = document.getElementById('activitiesList');
    container.innerHTML = '';
    
    if (currentUser.activities.length === 0) {
      container.innerHTML = '<p>Вы пока не добавили активностей</p>';
      return;
    }
    
    currentUser.activities.forEach(activity => {
      const activityEl = document.createElement('div');
      activityEl.className = 'activity-item';
      activityEl.innerHTML = `
        <div class="activity-header">
          <span class="category ${activity.category}">${getCategoryName(activity.category)}</span>
          <span class="date">${formatDate(activity.date)}</span>
        </div>
        <p>${activity.text}</p>
        <div class="activity-value">${activity.valueChange > 0 ? '+' : ''}${activity.valueChange} ₽</div>
      `;
      container.appendChild(activityEl);
    });
  }

  // Добавление новой активности
  document.getElementById('addActivityForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const activity = {
      category: document.getElementById('activityCategory').value,
      text: document.getElementById('activityText').value,
      valueChange: parseInt(document.getElementById('activityValue').value)
    };
    
    try {
      const response = await fetch(`/activity/${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(activity)
      });
      
      const result = await response.json();
      if (result.success) {
        // Обновляем данные пользователя
        const userResponse = await fetch(`/user/${userId}`);
        currentUser = await userResponse.json();
        
        // Очищаем форму
        document.getElementById('activityText').value = '';
        document.getElementById('activityValue').value = '';
        
        // Обновляем список
        renderActivities();
      }
    } catch (error) {
      console.error('Ошибка добавления активности:', error);
    }
  });

  // Вспомогательные функции
  function getCategoryName(categoryId) {
    const categories = {
      'realestate': 'Недвижимость',
      'education': 'Образование',
      'health': 'Здоровье',
      'skills': 'Навыки',
      'investments': 'Инвестиции'
    };
    return categories[categoryId] || categoryId;
  }
  
  function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU');
  }

  // Инициализация страницы
  renderActivities();
  
  // Кнопка выхода
  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('userId');
    location.href = 'login.html';
  });
});