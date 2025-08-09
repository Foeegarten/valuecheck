document.addEventListener('DOMContentLoaded', async () => {
  const userId = localStorage.getItem('userId');
  if (!userId) {
    location.href = 'login.html';
    return;
  }

  try {
    // Загрузка данных пользователя
    const response = await fetch(`/user/${userId}`);
    const user = await response.json();
    const profile = user.profile;
    
    // Обновление интерфейса
    document.getElementById('userName').textContent = profile.name || 'Не указано';
    document.getElementById('userAge').textContent = profile.age || 'Не указано';
    document.getElementById('userProfession').textContent = profile.profession || 'Не указано';
    document.getElementById('userExperience').textContent = profile.experience ? `${profile.experience} лет` : 'Не указано';
    document.getElementById('userValue').textContent = profile.value || 0;
    
    // Отображение увлечений
    const hobbiesList = document.getElementById('hobbiesList');
    hobbiesList.innerHTML = '';
    
    if (profile.hobbies && profile.hobbies.length > 0) {
      profile.hobbies.forEach(hobby => {
        const hobbyEl = document.createElement('span');
        hobbyEl.className = 'hobby-tag';
        hobbyEl.textContent = hobby;
        hobbiesList.appendChild(hobbyEl);
      });
    } else {
      hobbiesList.innerHTML = '<p>Увлечения не указаны</p>';
    }
    
    // Последние активности
    const activitiesList = document.getElementById('activitiesList');
    activitiesList.innerHTML = '';
    
    if (user.activities && user.activities.length > 0) {
      const recentActivities = user.activities.slice(-3); // Последние 3 активности
      
      recentActivities.forEach(activity => {
        const li = document.createElement('li');
        li.textContent = `${activity.text} (${activity.valueChange > 0 ? '+' : ''}${activity.valueChange} ₽)`;
        activitiesList.appendChild(li);
      });
    } else {
      activitiesList.innerHTML = '<li>Активности отсутствуют</li>';
    }
    
  } catch (error) {
    console.error('Ошибка загрузки данных:', error);
    alert('Не удалось загрузить данные профиля');
  }
  
  // Кнопка выхода
  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('userId');
    location.href = 'login.html';
  });
});