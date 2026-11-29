const KEY = Date.now() + process.pid + Math.floor(Math.random() * 10000);
const hasOwnProperty = Object.prototype.hasOwnProperty;

type MapHandler = (item: any, key: any) => any;

export class DateKey {
	key: number | string;

	constructor(key: number | string) {
		this.key = key;
	}

	get BUFFER(): string {
		return `${this.key}_buf`;
	}

	get ERROR(): string {
		return `${this.key}_err`;
	}

	get DATE(): string {
		return `${this.key}_date`;
	}
}

const KEYS = new DateKey(KEY);

export function stringify(data: any): any {
	if (!data || typeof data != 'object') return data;

	return originalMap(data, function(item) {
		if (Buffer.isBuffer(item)) {
			return { type: KEYS.BUFFER, data: item.toString('base64') };
		} else if (item instanceof Error) {
			return {
				type: KEYS.ERROR,
				data: originalMap(item, stringify, {
					message: item.message
				})
			};
		} else if (item instanceof Date) {
			return {
				type: KEYS.DATE,
				data: item.toJSON()
			};
		} else if (typeof item == 'object') {
			return stringify(item);
		} else {
			return item;
		}
	});
}

export function parse(data: any, KEY?: number | string): any {
	if (!data || typeof data != 'object' || !KEY) return data;
	const KEYS = new DateKey(KEY);

	return originalMap(data, function(item) {
		if (item && typeof item == 'object') {
			if (item.type) {
				if (item.type == KEYS.BUFFER) {
					return Buffer.from(item.data || '', 'base64');
				} else if (item.type == KEYS.ERROR) {
					return originalMap(
						item.data,
						parse,
						new Error(item.data.message)
					);
				} else if (item.type == KEYS.DATE) {
					return new Date(item.data);
				}
			}

			return parse(item, KEY);
		} else {
			return item;
		}
	});
}

function originalMap(list: any, handler: MapHandler, tmpData?: any): any {
	if (Array.isArray(list)) {
		return list.map(handler);
	} else {
		if (!tmpData) tmpData = {};

		for (const i in list) {
			if (hasOwnProperty.call(list, i)) {
				tmpData[i] = handler(list[i], i);
			}
		}

		return tmpData;
	}
}

export { KEY as CONST_KEY };
