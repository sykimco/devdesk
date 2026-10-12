import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { stat } from 'node:fs/promises';
import type { GitInfo } from '../../renderer/shared/types/git'

const execFileAsync = promisify(execFile);

async function runGit(
    folderPath: string,
    args: string[]
): Promise<string|null>{
    try {
        const {stdout} = await execFileAsync('git', args,{
            cwd: folderPath,
            windowsHide: true,
            timeout: 5000,
        });

        return stdout.trim();
    } catch (error) {
        if((error as NodeJS.ErrnoException).code === 'ENOENT'){
            throw new Error('Git 실행 파일을 찾을 수 없습니다.');
        }

        return null;
    }
}

export async function inspectGit(
  folderPath: string
): Promise<GitInfo> {
    if (typeof folderPath !== 'string' || !folderPath.trim()) {
        throw new Error('유효한 폴더 경로가 필요합니다.');
    }

    const folder = await stat(folderPath);

    if (!folder.isDirectory()) {
        throw new Error('폴더가 아닙니다.');
    }

    const root = await runGit(folderPath, [
        'rev-parse',
        '--show-toplevel',
    ]);

    if (!root) {
        return {
        isRepo: false,
        root: null,
        branch: null,
        remoteUrl: null,
        };
    }

    const branch = await runGit(folderPath, [
        'branch',
        '--show-current',
    ]);

    const remoteUrl = await runGit(folderPath, [
        'remote',
        'get-url',
        'origin',
    ]);

    return {
        isRepo: true,
        root,
        branch: branch || null,
        remoteUrl,
    };
}

