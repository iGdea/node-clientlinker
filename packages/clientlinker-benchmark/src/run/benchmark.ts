import Benchmark from 'benchmark';
import linker = require('../lib/linker');

function methodHandler(): Promise<void> {
	return Promise.resolve();
}

const onlyClientlinker = process.argv.indexOf('--only-clientlinker') !== -1;

const suite = new Benchmark.Suite();
suite.on('cycle', function(event: Benchmark.Event) {
	console.log(String(event.target));
});

if (!onlyClientlinker) {
	suite.on('complete', function(this: Benchmark.Suite) {
		console.log('Fastest is ' + this.filter('fastest').map('name'));
	});
}


if (!onlyClientlinker) {
	suite
		.add('#native promise', (deferred: Benchmark.Deferred) => {
			methodHandler()
				.then(() => deferred.resolve());
		}, { defer: true })
		.add('#native async', async (deferred: Benchmark.Deferred) => {
			await methodHandler();
			deferred.resolve();
		}, { defer: true });
}

suite.add('#clientlinker', (deferred: Benchmark.Deferred) => {
	linker.run('client.method')
		.then(() => deferred.resolve());
}, { defer: true });


if (!onlyClientlinker) {
	suite
		.add('#native promise2', (deferred: Benchmark.Deferred) => {
			methodHandler()
				.then(methodHandler)
				.then(() => deferred.resolve());
		}, { defer: true })
		.add('#native async2', async (deferred: Benchmark.Deferred) => {
			await methodHandler();
			await methodHandler();
			deferred.resolve();
		}, { defer: true });
}

suite.add('#clientlinker2', (deferred: Benchmark.Deferred) => {
	linker.run('client2.method')
		.then(() => deferred.resolve());
}, { defer: true });


if (!onlyClientlinker) {
	suite
		.add('#native promise3', (deferred: Benchmark.Deferred) => {
			Promise.all([
				methodHandler(),
				methodHandler()
			])
				.then(() => deferred.resolve());
		}, { defer: true })
		.add('#native async3', async (deferred: Benchmark.Deferred) => {
			await Promise.all([
				methodHandler(),
				methodHandler()
			]);
			deferred.resolve();
		}, { defer: true });
}

suite.add('#clientlinker3', (deferred: Benchmark.Deferred) => {
	Promise.all([
		linker.run('client.method'),
		linker.run('client.method')
	])
		.then(() => deferred.resolve());
}, { defer: true });


suite.run({ async: true });
