import { basename, join } from 'path';
import { spawnSync } from 'child_process';
import { sync as globbySync } from 'globby';

const VERSIONS_DIR = join(__dirname, '../versions');

const versions = globbySync('*', { cwd: VERSIONS_DIR, onlyDirectories: true })
	.map(v => +v)
	.sort((a, b) => a > b ? -1 : 1);
const taskFiles = globbySync('*.js', { cwd: join(__dirname, 'run'), absolute: true });

taskFiles.forEach(taskfile => {
	versions.forEach(version => {
		console.log();
		console.log(` >>> run clientlinker, task: ${basename(taskfile)} pkg ver: ${version}`);
		spawnSync(process.execPath,
			[
				`--require=${VERSIONS_DIR}/${version}`,
				taskfile,
				version === 9999 ? '--all' : '--only-clientlinker'
			],
			{ stdio: [ null, process.stdout, process.stderr ] });
	});
});
