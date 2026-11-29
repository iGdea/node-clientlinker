import path from 'path';
import { spawnSync } from 'child_process';
import glob from 'glob';

const VERSIONS_DIR = path.join(__dirname, '../versions');

const versions = glob.sync('*', { cwd: VERSIONS_DIR })
	.map(v => +v)
	.sort((a, b) => a > b ? -1 : 1);
const taskFiles = glob.sync('*.js', { cwd: path.join(__dirname, 'run'), absolute: true });

taskFiles.forEach(taskfile => {
	versions.forEach(version => {
		console.log();
		console.log(` >>> run clientlinker, task: ${path.basename(taskfile)} pkg ver: ${version}`);
		spawnSync(process.execPath,
			[
				`--require=${VERSIONS_DIR}/${version}`,
				taskfile,
				version === 9999 ? '--all' : '--only-clientlinker'
			],
			{ stdio: [ null, process.stdout, process.stderr ] });
	});
});
