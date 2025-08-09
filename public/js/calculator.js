// Заглушка для формулы оценки
export function calculateUserValue(profile) {
  // Базовая формула (замените на свою)
  let value = 0;
  
  value += profile.age * 10;
  value += profile.experience * 200;
  value += profile.hobbies.length * 100;
  value += profile.sociability * 50;
  
  // Бонус за образование
  const educationBonus = {
    'school': 0,
    'bachelor': 200,
    'master': 300,
    'phd': 500
  };
  
  value += educationBonus[profile.education] || 0;
  
  return value;
}