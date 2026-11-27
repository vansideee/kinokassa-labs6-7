// ЛР6б и ЛР7: контроллер связывает модель, представление и события.
const Kino = (() => {
	let user = localStorage.getItem('kino-min-user');
	let filter = {};
	let limit = 10;
	let editId = null;
	const model = new Model();
	const view = new View(model.fields);
	try {
		if (!model.restore()) { model.addAll(ObjInf); model.save(); }
	} catch (error) { view.message('Ошибка хранилища: ' + error.message); }
	function render() {
		const all = model.getObjs(0, 100000, filter);
		view.list(all.slice(0, limit), all.length, user);
	}
	function finish(ok) {
		if (!ok) { view.message('Проверьте поля, ID и пересечение сеансов.'); return false; }
		try { model.save(); view.message('Сохранено.'); }
		catch (error) { view.message('Изменения есть в памяти, но сохранить их не удалось.'); }
		render();
		view.show('list-screen');
		return true;
	}
	function setUser(name) {
		user = name ? name.trim() : null;
		if (user) localStorage.setItem('kino-min-user', user);
		else localStorage.removeItem('kino-min-user');
		view.message('');
		render();
		view.show('list-screen');
	}
	function addObj(object) {
		if (!user) return false;
		return finish(model.addObj(object));
	}
	function editObj(id, changes) {
		if (!user) return false;
		return finish(model.editObj(id, changes));
	}
	function removeObj(id) {
		if (!user) return false;
		return finish(model.removeObj(id));
	}
	function filterObjs(config) {
		filter = config;
		limit = 10;
		render();
		view.show('list-screen');
	}
	document.getElementById('home-button').onclick = () => view.show('list-screen');
	document.getElementById('login-button').onclick = () => view.show('login-screen');
	document.getElementById('logout-button').onclick = () => setUser(null);
	document.getElementById('add-button').onclick = () => { editId = null; view.edit(null); };
	document.getElementById('more-button').onclick = () => { limit += 10; render(); };
	document.getElementById('login-form').onsubmit = event => {
		event.preventDefault();
		const fields = event.target.elements;
		if (fields.username.value !== 'kassir@kino.test' || fields.password.value !== '1234') {
			view.message('Неверные email или пароль.'); return;
		}
		setUser('Кассир');
		event.target.reset();
	};
	document.getElementById('filter-form').onsubmit = event => {
		event.preventDefault();
		const fields = event.target.elements;
		const next = { sortBy: fields.sortBy.value, order: fields.order.value };
		for (const field of ['film', 'cinema']) if (fields[field].value) next[field] = fields[field].value.trim();
		if (fields.from.value) next.from = new Date(fields.from.value + 'T00:00:00');
		if (fields.to.value) next.to = new Date(fields.to.value + 'T23:59:59.999');
		if (next.from && next.to && next.from > next.to) { view.message('Неверный диапазон дат.'); return; }
		if (fields.value.value.trim()) next[fields.field.value] = fields.value.value.trim();
		filterObjs(next);
	};
	document.getElementById('reset-button').onclick = () => {
		document.getElementById('filter-form').reset();
		filterObjs({});
	};
	// Делегирование: один обработчик для всех создаваемых карточек.
	document.getElementById('sessions').onclick = event => {
		const button = event.target.closest('button');
		if (!button) return;
		const object = model.getObj(button.dataset.id);
		if (button.dataset.action === 'view') view.details(object);
		if (!user) return;
		if (button.dataset.action === 'edit') { editId = object.id; view.edit(object); }
		if (button.dataset.action === 'delete' && confirm('Удалить ' + object.film + '?')) removeObj(object.id);
	};
	document.getElementById('edit-form').onsubmit = event => {
		event.preventDefault();
		const fields = event.target.elements;
		const object = {};
		for (const field of ['description', 'film', 'cinema', 'photoLink']) object[field] = fields[field].value.trim();
		for (const field of ['hall', 'duration', 'price']) object[field] = Number(fields[field].value);
		object.startTime = new Date(fields.startTime.value);
		object.promotional = fields.promotional.checked;
		if (editId) editObj(editId, object);
		else {
			object.id = crypto.randomUUID();
			object.author = user;
			object.createdAt = new Date();
			addObj(object);
		}
	};
	render();
	// Команды для консоли по ЛР6б.
	return {
		getObjs: (...args) => model.getObjs(...args),
		getObj: id => model.getObj(id),
		validateObj: object => model.validateObj(object),
		addObj, editObj, removeObj, setUser,
		filter: filterObjs,
		showObj: id => view.details(model.getObj(id))
	};
})();
