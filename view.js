// ЛР6б: представление создаёт и изменяет элементы HTML через DOM.
class View {
	// Подготавливает списки полей для поиска и сортировки.
	/* Пример: new View(model.fields)
	   В списках появится: <option value="price">Цена</option> и остальные поля. */
	constructor(fields) {
		this.fields = fields;
		this.names = ['ID', 'Описание', 'Создан', 'Автор', 'Фото', 'Фильм', 'Кинотеатр', 'Зал', 'Начало', 'Длительность', 'Цена', 'Акция'];
		for (const id of ['field', 'sortBy']) {
			fields.forEach((field, i) => document.getElementById(id).add(new Option(this.names[i], field)));
		}
	}
	// Показывает нужный экран, скрывая остальные.
	/* Пример: view.show('edit-screen'); — на сайте видна форма добавления/изменения. */
	show(id) {
		document.querySelectorAll('main section').forEach(section => section.hidden = section.id !== id);
	}
	// Выводит сообщение на странице.
	/* Пример: view.message('Сохранено'); — в блоке message появится текст «Сохранено». */
	message(text) {
		document.getElementById('message').textContent = text;
	}
	// Создаёт элемент с текстом внутри родителя.
	/* Пример: this._text(card, 'h3', 'Грани орбиты');
	   Внутри card появится: <h3>Грани орбиты</h3> */
	_text(parent, tag, text) {
		const element = document.createElement(tag);
		element.textContent = text;
		parent.append(element);
		return element;
	}
	// Показывает карточки, счётчик и кнопки пользователя.
	/* Пример: view.list(model.getObjs(), 20, 'Иван');
	   На сайте: имя «Иван», первые 10 карточек, «Показано 10 из 20» и кнопки изменения. */
	list(objects, total, user) {
		document.getElementById('user').textContent = user || 'Гость';
		document.getElementById('login-button').hidden = !!user;
		document.getElementById('logout-button').hidden = !user;
		document.getElementById('add-button').hidden = !user;
		const list = document.getElementById('sessions');
		list.textContent = '';
		if (objects.length === 0) this._text(list, 'p', 'Сеансы не найдены.');
		for (const object of objects) {
			const card = document.createElement('article');
			this._text(card, 'h3', object.film);
			this._text(card, 'p', object.cinema + ', зал ' + object.hall + '. ' + object.startTime.toLocaleString('ru-RU') + '. ' + object.price + ' BYN');
			for (const [action, title] of [['view', 'Просмотр'], ['edit', 'Изменить'], ['delete', 'Удалить']]) {
				if (action !== 'view' && !user) continue;
				const button = this._text(card, 'button', title);
				button.dataset.action = action;
				button.dataset.id = object.id;
			}
			list.append(card);
		}
		document.getElementById('count').textContent = 'Показано ' + objects.length + ' из ' + total;
		document.getElementById('more-button').hidden = objects.length >= total;
	}
	// Показывает все поля одного сеанса.
	/* Пример: view.details(model.getObj('1'));
	   Откроется просмотр сеанса №1: «ID: 1», «Фильм: Фильм 1» и остальные данные. */
	details(object) {
		const block = document.getElementById('details');
		block.textContent = '';
		this.fields.forEach((field, i) => {
			let value = object[field];
			if (value instanceof Date) value = value.toLocaleString('ru-RU');
			this._text(block, 'p', this.names[i] + ': ' + (value ?? ''));
		});
		this.show('view-screen');
	}
	// Открывает форму: с данными для изменения или начальную для добавления.
	/* Пример: view.edit(model.getObj('1')); — форма заполнена данными сеанса №1.
	   Пример: view.edit(); — форма добавления со значениями по умолчанию. */
	edit(object) {
		const form = document.getElementById('edit-form');
		form.reset();
		document.getElementById('edit-title').textContent = object ? 'Изменить сеанс' : 'Добавить сеанс';
		if (object) {
			for (const field of this.fields) {
				const input = form.elements[field];
				if (!input) continue;
				if (input.type === 'checkbox') input.checked = object[field];
				else if (object[field] instanceof Date) {
					const local = new Date(object[field].getTime() - object[field].getTimezoneOffset() * 60000);
					input.value = local.toISOString().slice(0, 16);
				} else input.value = object[field] || '';
			}
		}
		this.show('edit-screen');
	}
}
