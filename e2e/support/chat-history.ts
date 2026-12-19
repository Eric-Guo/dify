import * as z from 'zod'
import { dockerDir, middlewareComposeFile, runCommandOrThrow } from '../scripts/common.ts'

/** Age only the live conversation in this scenario's disposable app. Deletion still goes through the visitor API. */
export async function preparePreviousDayConversation(appId: string, conversationId: string) {
  const app = z.uuid().parse(appId)
  const conversation = z.uuid().parse(conversationId)
  const result = await runCommandOrThrow({
    command: 'docker',
    cwd: dockerDir,
    stdio: 'pipe',
    args: [
      'compose',
      '-f',
      middlewareComposeFile,
      '--profile',
      'postgresql',
      'exec',
      '-T',
      'db_postgres',
      'psql',
      '-XAtq',
      '-U',
      'postgres',
      '-d',
      'dify',
      '-c',
      `UPDATE conversations SET created_at = created_at - INTERVAL '1 day'
       WHERE id = '${conversation}' AND app_id = '${app}' AND NOT is_deleted
       RETURNING id`,
    ],
  })
  if (result.stdout.trim() !== conversation)
    throw new Error(
      'Expected one live conversation in the scenario app on the E2E PostgreSQL service.',
    )
}
