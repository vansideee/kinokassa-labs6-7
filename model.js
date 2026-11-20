// ЛР6а: модель хранит сеансы и работает с ними. ЛР7: save и restore.
class Model {
	constructor(objects = []) {
		this._objects = [];
		this.fields = ['id', 'description', 'createdAt', 'author', 'photoLink', 'film', 'cinema', 'hall', 'startTime', 'duration', 'price', 'promotional'];
		this.addAll(objects);
	}
	validateObj(object) {
		if (!object || typeof object !== 'object') return false;
		for (const field of ['id', 'description', 'author', 'film', 'cinema']) {
			if (typeof object[field] !== 'string' || object[field].trim() === '') return false;
		}
		return object.description.length < 200
			&& object.createdAt instanceof Date && !isNaN(object.createdAt.getTime())
			&& object.startTime instanceof Date && !isNaN(object.startTime.getTime())
			&& Number.isInteger(object.hall) && object.hall > 0
			&& Number.isInteger(object.duration) && object.duration > 0
			&& Number.isFinite(object.price) && object.price > 0
			&& typeof object.promotional === 'boolean'
			&& (object.photoLink === undefined || typeof object.photoLink === 'string');
	}
	_conflict(object) {
		return this._objects.some(other => other.id !== object.id
			&& other.cinema === object.cinema && other.hall === object.hall
			&& object.startTime < new Date(other.startTime.getTime() + other.duration * 60000)
			&& other.startTime < new Date(object.startTime.getTime() + object.duration * 60000));
	}
	getObj(id) {
		return this._objects.find(object => object.id === id);
	}
	getObjs(skip = 0, top = 10, filter = {}) {
		if (!Number.isInteger(skip) || skip < 0 || !Number.isInteger(top) || top < 0) return [];
		const result = this._objects.filter(object => {
			for (const field of this.fields) {
				if (filter[field] === undefined || filter[field] === '') continue;
				const value = object[field];
				if (value instanceof Date) {
					if (value.getTime() !== new Date(filter[field]).getTime()) return false;
				} else if (typeof value === 'number') {
					if (value !== Number(filter[field])) return false;
				} else if (typeof value !== 'string' || field === 'id') {
					if (String(value) !== String(filter[field])) return false;
				} else if (!value.toLowerCase().includes(String(filter[field]).toLowerCase())) return false;
			}
			if (filter.from && object.startTime < filter.from) return false;
			if (filter.to && object.startTime > filter.to) return false;
			return true;
		});
		const field = filter.sortBy || 'id';
		result.sort((a, b) => {
			const left = a[field] ?? '', right = b[field] ?? '';
			if (typeof left === 'string') return left.localeCompare(String(right), 'ru', { numeric: true });
			return left - right;
		});
		if (filter.order === 'desc') result.reverse();
		return result.slice(skip, skip + top);
	}
	addObj(object) {
		if (!this.validateObj(object) || this.getObj(object.id) || this._conflict(object)) return false;
		this._objects.push(object);
		return true;
	}
	editObj(id, changes) {
		const old = this.getObj(id);
		if (!old || !changes || typeof changes !== 'object') return false;
		if ('id' in changes || 'author' in changes || 'createdAt' in changes) return false;
		const updated = { ...old, ...changes };
		if (!this.validateObj(updated) || this._conflict(updated)) return false;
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
		const objects = JSON.parse(text);
		for (const object of objects) {
			object.createdAt = new Date(object.createdAt);
			object.startTime = new Date(object.startTime);
		}
		if (!objects.every(object => this.validateObj(object))) throw new Error('Некорректные данные в хранилище.');
		this._objects = objects;
		return true;
	}
}
