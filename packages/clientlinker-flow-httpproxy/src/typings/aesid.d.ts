declare module 'aesid' {
	interface AesObj {
		encrypt(content: string): string;
		decrypt(content: string): string;
	}

	function aesid(key: string | Array<{ version: number; aes: string }>, options?: { userid?: boolean | 'auto' }): AesObj;

	export = aesid;
}
