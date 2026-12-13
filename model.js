// ЛР6а: модель хранит сеансы и работает с ними. ЛР7: save и restore.
class Model {
	constructor(objects = []) {
		this._objects = [];
		this.fields = ['id', 'description', 'createdAt', 'author', 'photoLink', 'film', 'cinema', 'hall', 'startTime', 'duration', 'price', 'promotional'];
		this.addAll(objects);
	}
	getObj(id) {
		return this._objects.find(object => object.id === id);
	}
	getObjs(skip = 0, top = 10, filter = {}) {
		const result = this._objects.filter(object => {
			for (const field of this.fields) {
				if (filter[field] === undefined || filter[field] === '') continue;
				const value = object[field], expected = filter[field];
				if (value instanceof Date) {
					if (+value !== +new Date(expected)) return false;
				} else if (typeof value === 'number') {
					if (value !== Number(expected)) return false;
				} else if (typeof value !== 'string' || field === 'id') {
					if (String(value) !== String(expected)) return false;
				} else if (!value.toLowerCase().includes(String(expected).toLowerCase())) return false;
			}
			if (filter.from && object.startTime < filter.from) return false;
			if (filter.to && object.startTime > filter.to) return false;
			return true;
		});
		const field = filter.sortBy || 'id';
		result.sort((a, b) => {
			if (typeof a[field] === 'string') return a[field].localeCompare(b[field], 'ru', { numeric: true });
			return a[field] - b[field];
		});
		if (filter.order === 'desc') result.reverse();
		return result.slice(skip, skip + top);
	}
	addObj(object) {
		if (this.getObj(object.id)) return false;
		this._objects.push(object);
		return true;
	}
	editObj(id, changes) {
		const old = this.getObj(id);
		if (!old) return false;
		if ('id' in changes || 'author' in changes || 'createdAt' in changes) return false;
		const updated = { ...old, ...changes };
		this._objects[this._objects.indexOf(old)] = updated;
		return true;
	}
	removeObj(id) {
		const index = this._objects.findIndex(object => object.id === id);
		if (index === -1) return false;
		this._objects.splice(index, 1);
		return true;
	}
	addAll(objects) {
		return objects.filter(object => !this.addObj(object));
	}
	save() {
		localStorage.setItem('kino-min-sessions', JSON.stringify(this._objects));
	}
	restore() {
		const text = localStorage.getItem('kino-min-sessions');
		if (text === null) return false;
		this._objects = JSON.parse(text);
		for (const object of this._objects) {
			object.createdAt = new Date(object.createdAt);
			object.startTime = new Date(object.startTime);
		}
		return true;
	}
}
