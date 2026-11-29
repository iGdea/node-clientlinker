import { build } from 'hdr-histogram-js';
import { linker } from '../lib/linker';

(async () => {
	const h = build();
	let lastTime = process.hrtime.bigint();

	for (let i = 1000; i--;) {
		await linker.run('client.method');

		const now = process.hrtime.bigint();
		h.recordValue(Number(now - lastTime));
		lastTime = now;
	}

	console.log(h.getValueAtPercentile(90) + 'ns');
})();
