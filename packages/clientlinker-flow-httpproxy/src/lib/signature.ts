import crypto from 'crypto';

export function sha_content(content: string, random: string | number, key?: string): string {
	const newkey = sha256(random + ',' + key);

	return crypto
		.createHmac('sha256', newkey)
		.update(content)
		.digest('hex');
}

export function get_sha_content(content: string): string {
	return [sha256(content), md5(content), content.slice(1, 20)].join(',');
}

export function sha256(str: string): string {
	const hash = crypto.createHash('sha256');
	hash.update(str);
	return hash.digest('hex');
}

export function md5(str: string): string {
	const hash = crypto.createHash('md5');
	hash.update(str);
	return hash.digest('hex');
}
