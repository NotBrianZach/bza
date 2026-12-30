/**
 * Is this file in the caller's own part of the documents bucket?
 *
 * The PDF routes read and delete with the service key, which row security does
 * not stop, so a path from the request has to be checked here.
 */
export function ownUpload(path: unknown, userId: string): path is string {
  return typeof path === 'string' && path.startsWith(`users/${userId}/`) && !path.split('/').includes('..')
}
