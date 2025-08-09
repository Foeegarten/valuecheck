document.addEventListener('DOMContentLoaded', async () => {
  const userId = localStorage.getItem('userId');
  if (!userId) {
    location.href = 'login.html';
    return;
  }

  // Генерация чекбоксов для хобби
  const hobbies = [
    'Программирование', 'Спорт', 'Музыка', 'Книги', 'Путешествия',
    'Фотография', 'Готовка', 'Садоводство', 'Игры', 'Рисование',
    'Танцы', 'Рыбалка', 'Йога', 'Волонтерство', 'Трейдинг'
  ];

  const hobbiesContainer = document.getElementById('hobbiesContainer');
  hobbies.forEach(hobby => {
    const div = document.createElement('div');
    div.className = 'hobby-item';
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `hobby-${hobby}`;
    checkbox.value = hobby;
    
    const label = document.createElement('label');
    label.htmlFor = `hobby-${hobby}`;
    label.textContent = hobby;
    
    div.appendChild(checkbox);
    div.appendChild(label);
    hobbiesContainer.appendChild(div);
  });

  // Отправка профиля
  document.getElementById('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const profileData = {
      name: document.getElementById('name').value,
      age: parseInt(document.getElementById('age').value),
      profession: document.getElementById('profession').value,
      experience: parseInt(document.getElementById('experience').value),
      education: document.getElementById('education').value,
      sociability: parseInt(document.getElementById('sociability').value),
      hobbies: Array.from(document.querySelectorAll('#hobbiesContainer input:checked'))
        .map(checkbox => checkbox.value)
    };

    try {
      const response = await fetch(`/profile/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData)
      });
      
      const data = await response.json();
      if (data.success) {
        location.href = 'dashboard.html';
      } else {
        alert('Ошибка сохранения профиля');
      }
    } catch (error) {
      console.error('Ошибка:', error);
    }
  });
});