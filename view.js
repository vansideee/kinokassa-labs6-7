// ЛР6б: представление создаёт и изменяет элементы HTML через DOM.
class View {
	constructor(fields) {
		this.fields = fields;
		this.names = ['ID', 'Описание', 'Создан', 'Автор', 'Фото', 'Фильм', 'Кинотеатр', 'Зал', 'Начало', 'Длительность', 'Цена', 'Акция'];
		for (const id of ['field', 'sortBy']) {
			fields.forEach((field, i) => document.getElementById(id).add(new Option(this.names[i], field)));
		}
	}
	show(id) {
		document.querySelectorAll('main section').forEach(section => section.hidden = section.id !== id);
	}
	message(text) {
		document.getElementById('message').textContent = text;
	}
	_text(parent, tag, text) {
		const element = document.createElement(tag);
		element.textContent = text;
		parent.append(element);
		return element;
	}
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
