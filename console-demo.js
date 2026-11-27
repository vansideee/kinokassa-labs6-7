// Не подключён к странице: копируйте команды в консоль браузера по одной.
// ЛР6а: отдельная коллекция для проверки методов без изменения сайта.
const test = new Model(ObjInf);
test.getObjs();                         // Первые 10.
test.getObjs(10, 10);                   // Следующие 10.
test.getObjs(0, 10, { cinema: 'Мир', sortBy: 'price', order: 'desc' });
test.getObj('1');                       // Существующий ID.
test.getObj('нет');                     // undefined.
test.validateObj(test.getObj('1'));     // true.
test.validateObj({ id: '21' });         // false: нет обязательных полей.
const newSession = {
	id: '21', description: 'Дополнительный сеанс', createdAt: new Date(),
	author: 'Иван', film: 'Новый фильм', cinema: 'Мир', hall: 2,
	startTime: new Date(2027, 1, 1, 19), duration: 120, price: 20, promotional: false
};
test.addObj(newSession);                // true.
test.addObj(newSession);                // false: повторный ID.
test.editObj('21', { price: 25 });      // true.
test.editObj('21', { price: -1 });      // false.
test.editObj('21', { author: 'Пётр' }); // false: нельзя менять автора.
test.removeObj('21');                   // true.
test.removeObj('нет');                  // false.
test.addAll([newSession, {}]);          // Добавлен сеанс; возвращён массив с {}.
test.getObjs(-1);                       // []: неверная позиция.

// ЛР6б: команды меняют модель и страницу, изменения сохраняются (ЛР7).
Kino.setUser('Иван');
Kino.addObj({ ...newSession, id: crypto.randomUUID() });
Kino.editObj('1', { price: 25 });
Kino.filter({ cinema: 'Мир' });
Kino.showObj('1');
Kino.filter({});
// Kino.removeObj('1');                 // Удаление реальной записи сайта.
Kino.setUser(null);                     // Выход, кнопки изменения скрыты.
