import { Suite } from 'benchmark';
import type { Deferred, Event as BenchmarkEvent } from 'benchmark';
import { linker } from '../lib/linker';

function methodHandler(): Promise<void> {
	return Promise.resolve();
}

const onlyClientlinker = process.argv.indexOf('--only-clientlinker') !== -1;

const suite = new Suite();
suite.on('cycle', function(event: BenchmarkEvent) {
	console.log(String(event.target));
});

if (!onlyClientlinker) {
	suite.on('complete', function(this: Suite) {
		console.log('Fastest is ' + this.filter('fastest').map('name'));
	});
}


if (!onlyClientlinker) {
	suite
		.add('#native promise', (deferred: Deferred) => {
			methodHandler()
				.then(() => deferred.resolve());
		}, { defer: true })
		.add('#native async', async (deferred: Deferred) => {
			await methodHandler();
			deferred.resolve();
		}, { defer: true });
}

suite.add('#clientlinker', (deferred: Deferred) => {
	linker.run('client.method')
		.then(() => deferred.resolve());
}, { defer: true });


if (!onlyClientlinker) {
	suite
		.add('#native promise2', (deferred: Deferred) => {
			methodHandler()
				.then(methodHandler)
				.then(() => deferred.resolve());
		}, { defer: true })
		.add('#native async2', async (deferred: Deferred) => {
			await methodHandler();
			await methodHandler();
			deferred.resolve();
		}, { defer: true });
}

suite.add('#clientlinker2', (deferred: Deferred) => {
	linker.run('client2.method')
		.then(() => deferred.resolve());
}, { defer: true });


if (!onlyClientlinker) {
	suite
		.add('#native promise3', (deferred: Deferred) => {
			Promise.all([
				methodHandler(),
				methodHandler()
			])
				.then(() => deferred.resolve());
		}, { defer: true })
		.add('#native async3', async (deferred: Deferred) => {
			await Promise.all([
				methodHandler(),
				methodHandler()
			]);
			deferred.resolve();
		}, { defer: true });
}

suite.add('#clientlinker3', (deferred: Deferred) => {
	Promise.all([
		linker.run('client.method'),
		linker.run('client.method')
	])
		.then(() => deferred.resolve());
}, { defer: true });


suite.run({ async: true });
