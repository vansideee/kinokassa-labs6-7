// ЛР6а: начальные 20 киносеансов.
const ObjInf = [];
for (let i = 1; i <= 20; i++) {
	ObjInf.push({
		id: String(i),
		description: 'Киносеанс ' + i,
		createdAt: new Date(2026, 10, i),
		author: 'Кассир',
		photoLink: '',
		film: 'Фильм ' + i,
		cinema: i % 2 === 0 ? 'Мир' : 'Центральный',
		hall: 1,
		startTime: new Date(2027, 0, i, 19),
		duration: 120,
		price: 10 + i,
		promotional: i % 2 === 0
	});
}
