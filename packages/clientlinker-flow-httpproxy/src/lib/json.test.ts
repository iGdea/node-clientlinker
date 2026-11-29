import { describe, it, expect } from '@jest/globals';
import { CONST_KEY, DateKey, jsonParse, jsonStringify } from './json';

describe('#json', () => {
	it('#stringify', () => {
		const err = Object.assign(new Error('err message2'), { errCode: -1 });
		const now = new Date();
		const data = {
			result: new Error('err message'),
			result2: err,
			result3: now,
			data: {
				string: 'string',
				number: 123,
				buffer: Buffer.from('buffer')
			}
		};

		const KEYS = new DateKey(CONST_KEY);
		const newData = jsonStringify(data);
		expect(newData.result).not.toBeInstanceOf(Error);
		expect(newData.result.type).toBe(KEYS.ERROR);
		expect(newData.result.data.message).toBe('err message');

		expect(newData.result2.type).toBe(KEYS.ERROR);
		expect(newData.result2.data.message).toBe('err message2');
		expect(newData.result2.data.errCode).toBe(-1);

		expect(newData.result3.type).toBe(KEYS.DATE);
		expect(newData.result3.data).toBe(now.toJSON());

		expect(newData.data.buffer).not.toBeInstanceOf(Buffer);
		expect(newData.data.buffer.type).toBe(KEYS.BUFFER);
		expect(typeof newData.data.buffer.data).toBe('string');

		expect(newData.data.string).toBe('string');
		expect(newData.data.number).toBe(123);
	});

	it('#parse', () => {
		const now = new Date();
		const data = {
			result: {
				type: '1454824224156_err',
				data: { message: 'err message' }
			},
			result2: {
				type: '1454824224156_err',
				data: { message: 'err message2', errCode: -1 }
			},
			result3: {
				type: '1454824224156_date',
				data: now.toJSON()
			},
			data: {
				string: 'string',
				number: 123,
				buffer: {
					type: '1454824224156_buf',
					data: [98, 117, 102, 102, 101, 114]
				},
				buffer2: {
					type: '2222222222222_buf',
					data: [98, 117, 102, 102, 101, 114]
				}
			}
		};
		const KEY = 1454824224156;

		const newData = jsonParse(data, KEY);
		expect(newData.data).toBeInstanceOf(Object);
		expect(newData.result).toBeInstanceOf(Error);
		expect(newData.result.message).toBe('err message');

		expect(newData.result2).toBeInstanceOf(Error);
		expect(newData.result2.message).toBe('err message2');
		expect(newData.result2.errCode).toBe(-1);

		expect(newData.result3).toBeInstanceOf(Date);
		expect(+newData.result3).toBe(+now);

		expect(newData.data.buffer).toBeInstanceOf(Buffer);
		expect(newData.data.buffer.toString()).toBe('buffer');
		expect(newData.data.buffer.toString('base64')).toBe('YnVmZmVy');
		expect(newData.data.buffer2).not.toBeInstanceOf(Buffer);

		expect(newData.data.string).toBe('string');
		expect(newData.data.number).toBe(123);
	});

	it('#array like', () => {
		const data = { length: 5 };
		expect(jsonStringify(data)).toEqual(data);
		expect(jsonParse(data, {} as any)).toEqual(data);
	});
});
