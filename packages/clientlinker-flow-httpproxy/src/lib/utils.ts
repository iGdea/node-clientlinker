export function formatLogTime(date: Date): string {
	return (
		date.getHours() +
		':' +
		date.getMinutes() +
		':' +
		date.getSeconds() +
		'.' +
		date.getMilliseconds()
	);
}
